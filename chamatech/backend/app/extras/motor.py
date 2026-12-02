# Motor do Chama.AI: modo demo (regras em português) ou Claude (tool use), com as mesmas ferramentas.
import json
import re
from datetime import datetime, timedelta, timezone
from . import artigos, claude, regras
from .prompts import PERSONA
from .regras import STATUS_LABEL, codigo, normalizar

SUGESTOES_PADRAO = ["Organiza minha fila", "Me lembra às 15h de ligar pro cliente", "Meus lembretes", "Como redefinir minha senha?"]


# ---------- formatação das ações (o front transforma em cartões) ----------

def _iso(d):
    return (d if d.tzinfo else d.replace(tzinfo=timezone.utc)).isoformat() if d else None


def _acao_lembrete(lem):
    return {"tipo": "lembrete", "id": lem.id, "texto": lem.texto, "quando": _iso(lem.quando), "importante": lem.importante}


def _acao_chamado(c):
    return {"tipo": "chamado", "id": c.id, "codigo": codigo(c), "titulo": c.titulo, "status": c.status, "prioridade": c.prioridade}


def _acao_fila(itens):
    return {"tipo": "fila", "itens": [{**_acao_chamado(c), "horas_sla": round(h, 1)} for c, h in itens]}


def _fmt_horas(h):
    if h < 0:
        return f"estourado há {abs(h):.0f}h" if abs(h) >= 1 else "estourado agora"
    return f"vence em {h:.0f}h" if h >= 1 else f"vence em {h * 60:.0f} min"


# ---------- execução das ferramentas ----------

def executar(nome, args, ctx):
    db, usuario, acoes = ctx["db"], ctx["usuario"], ctx["acoes"]
    if nome == "criar_lembrete":
        quando = datetime.fromisoformat(args["quando"]) if args.get("quando") else None
        if quando and not quando.tzinfo:
            quando = quando.replace(tzinfo=ctx["tz"])
        lem = regras.criar_lembrete(db, usuario, args["texto"], quando, args.get("importante", False), args.get("chamado_id"))
        acoes.append(_acao_lembrete(lem))
        return {"ok": True, "id": lem.id}
    if nome == "listar_lembretes":
        lista = regras.listar_lembretes(db, usuario)
        acoes.extend(_acao_lembrete(l) for l in lista[:8])
        return [{"texto": l.texto, "quando": _iso(l.quando)} for l in lista]
    if nome == "abrir_chamado":
        c = regras.criar_chamado(db, usuario, args["titulo"], args.get("descricao") or args["titulo"], args.get("prioridade", "media"))
        acoes.append(_acao_chamado(c))
        return {"ok": True, "codigo": codigo(c)}
    if nome == "organizar_fila":
        itens, total = regras.fila_organizada(db, usuario)
        acoes.append(_acao_fila(itens))
        return {"pendentes": total, "ordem": [{"codigo": codigo(c), "titulo": c.titulo, "prioridade": c.prioridade, "sla": _fmt_horas(h)} for c, h in itens]}
    if nome == "consultar_chamado":
        c = regras.chamados_visiveis(db, usuario).filter_by(id=int(args["id"])).first()
        if not c:
            return {"erro": "Chamado não encontrado."}
        acoes.append(_acao_chamado(c))
        _, h = regras.situacao_sla(c)
        return {"codigo": codigo(c), "titulo": c.titulo, "status": c.status, "prioridade": c.prioridade, "sla": _fmt_horas(h), "solicitante": c.autor.nome if c.autor else ""}
    if nome == "mudar_status":
        c = regras.mudar_status(db, usuario, int(args["id"]), args["status"])
        acoes.append(_acao_chamado(c))
        return {"ok": True, "codigo": codigo(c), "status": c.status}
    if nome == "buscar_base":
        achados = regras.buscar_base(db, args["pergunta"])
        for a, _ in achados[:1]:
            acoes.append({"tipo": "artigo", "id": a.id, "pergunta": a.pergunta, "resposta": a.resposta, "categoria": a.categoria})
        return [{"pergunta": a.pergunta, "resposta": a.resposta} for a, _ in achados]
    if nome == "sugerir_artigo":
        s = artigos.gerar_rascunho(db, usuario, args["pergunta"])
        acoes.append({"tipo": "sugestao", "id": s.id, "pergunta": s.pergunta, "origem": s.origem})
        return {"ok": True, "rascunho_id": s.id}
    raise ValueError(f"Ferramenta desconhecida: {nome}")


FERRAMENTAS = [
    {"name": "criar_lembrete", "description": "Cria um lembrete. Sem 'quando' vira uma anotação importante.", "input_schema": {"type": "object", "properties": {"texto": {"type": "string"}, "quando": {"type": "string", "description": "ISO 8601 no fuso do usuário"}, "importante": {"type": "boolean"}, "chamado_id": {"type": "integer"}}, "required": ["texto"]}},
    {"name": "listar_lembretes", "description": "Lista lembretes e anotações pendentes do usuário.", "input_schema": {"type": "object", "properties": {}}},
    {"name": "abrir_chamado", "description": "Abre um chamado em nome do usuário.", "input_schema": {"type": "object", "properties": {"titulo": {"type": "string"}, "descricao": {"type": "string"}, "prioridade": {"type": "string", "enum": ["baixa", "media", "alta"]}}, "required": ["titulo"]}},
    {"name": "organizar_fila", "description": "Retorna os chamados pendentes na ordem sugerida de atendimento (SLA e prioridade).", "input_schema": {"type": "object", "properties": {}}},
    {"name": "consultar_chamado", "description": "Detalhes de um chamado pelo número (CH-0003 = 3).", "input_schema": {"type": "object", "properties": {"id": {"type": "integer"}}, "required": ["id"]}},
    {"name": "mudar_status", "description": "Muda o status de um chamado (só atendentes).", "input_schema": {"type": "object", "properties": {"id": {"type": "integer"}, "status": {"type": "string", "enum": ["aberto", "em_andamento", "resolvido"]}}, "required": ["id", "status"]}},
    {"name": "buscar_base", "description": "Busca artigos na base de conhecimento.", "input_schema": {"type": "object", "properties": {"pergunta": {"type": "string"}}, "required": ["pergunta"]}},
    {"name": "sugerir_artigo", "description": "Gera rascunho de artigo (com pesquisa) quando a base não tem a resposta.", "input_schema": {"type": "object", "properties": {"pergunta": {"type": "string"}}, "required": ["pergunta"]}},
]


# ---------- modo demo: interpreta o texto com regras ----------

def _extrair_quando(n, tz):
    agora = datetime.now(tz)
    m = re.search(r"(?:em|daqui a?)\s+(\d+)\s*(min|minutos?|h|horas?|dias?)\b", n)
    if m:
        v, u = int(m.group(1)), m.group(2)
        delta = timedelta(minutes=v) if u.startswith("min") else timedelta(days=v) if u.startswith("dia") else timedelta(hours=v)
        return agora + delta
    base = agora + timedelta(days=1) if "amanha" in n else agora
    m = re.search(r"(?:as|a)\s+(\d{1,2})(?:[:h](\d{2}))?\s*h?\b|\b(\d{1,2})h(\d{2})?\b|\b(\d{1,2}):(\d{2})\b", n)
    if m:
        g = [x for x in m.groups()]
        hora = int(g[0] or g[2] or g[4])
        minuto = int(g[1] or g[3] or g[5] or 0)
        if hora < 24:
            alvo = base.replace(hour=hora, minute=minuto, second=0, microsecond=0)
            if alvo <= agora and "amanha" not in n:
                alvo += timedelta(days=1)
            return alvo
    if "amanha" in n:
        return base.replace(hour=9, minute=0, second=0, microsecond=0)
    return None


def _limpar_texto_lembrete(txt):
    t = re.sub(r"(?i)^\s*(chama\.?ai,?\s*)?(me\s+)?(lembr\w*|anot\w*|nao\s+(me\s+)?deixa\s+esquecer|não\s+(me\s+)?deixa\s+esquecer)\s*(de|que|:)?\s*", "", txt)
    t = re.sub(r"(?i)\b(amanh[ãa]|hoje)\b|\b(em|daqui a?)\s+\d+\s*\w+|\b(às|as|a)\s+\d{1,2}([:h]\d{2})?\s*h?\b|\b\d{1,2}h(\d{2})?\b", "", t)
    t = re.sub(r"\s{2,}", " ", t).strip(" ,.-")
    t = re.sub(r"(?i)^(de|que|para|pra)\s+", "", t)
    return (t[:1].upper() + t[1:]) if t else txt.strip()


def _demo(ctx, msg):
    n = normalizar(msg)
    usuario = ctx["usuario"]
    num = re.search(r"\bch-?\s?0*(\d+)\b|\bchamado\s+(?:n[ºo°]?\s*)?0*(\d+)\b", n)
    chamado_id = int(num.group(1) or num.group(2)) if num else None

    if re.search(r"^(oi|ola|bom dia|boa tarde|boa noite|e ai|hey)\b", n) or "o que voce faz" in n or n.strip() in {"ajuda", "help"}:
        return (f"Oi, {usuario.nome.split()[0]}! Eu sou o Chama.AI 🔥 Posso criar lembretes, anotar coisas importantes, abrir e consultar chamados, "
                "organizar a fila por SLA e responder dúvidas pela base de conhecimento. Quando a base não tiver a resposta, eu crio um rascunho de artigo para a equipe revisar.")

    if re.search(r"\b(meus lembretes|lembretes|o que (eu )?tenho|minhas anotac)", n) and not re.search(r"\bme lembr|\blembre-?me\b", n):
        lista = executar("listar_lembretes", {}, ctx)
        if not lista:
            return "Você não tem lembretes pendentes. Quer que eu crie um? Ex.: \"me lembra às 15h de ligar pro cliente\"."
        return f"Você tem {len(lista)} lembrete(s) pendente(s):"

    if re.search(r"\b(me lembr\w*|lembre-?me|lembrete|lembrar|anota\w*|nao (me )?deixa esquecer|importante)\b", n):
        quando = _extrair_quando(n, ctx["tz"])
        texto = _limpar_texto_lembrete(msg)
        executar("criar_lembrete", {"texto": texto, "quando": quando.isoformat() if quando else None, "importante": quando is None, "chamado_id": chamado_id}, ctx)
        if quando:
            return f"Fechado! Vou te lembrar {quando.strftime('%d/%m às %H:%M')}: “{texto}”. Fique com o ChamaTech aberto em qualquer aba que eu aviso."
        return f"Anotado como importante 📌: “{texto}”. Fica fixado nos seus lembretes até você concluir."

    if re.search(r"\b(organiz\w*|prioriz\w*|fila|o que (eu )?atendo|por onde comec\w*|proximo chamado)\b", n):
        r = executar("organizar_fila", {}, ctx)
        if not r["pendentes"]:
            return "Fila zerada! Nenhum chamado pendente. 🎉"
        top = r["ordem"][0]
        return (f"Tem {r['pendentes']} chamado(s) pendente(s). Sugiro começar pelo {top['codigo']} ({top['titulo']}, prioridade {top['prioridade']}, {top['sla']}). "
                "Ordenei por SLA estourado/mais próximo de vencer e, no empate, pela prioridade:")

    m = re.search(r"\b(move|mova|mover|marca|marque|marcar|coloca|coloque|passa|passe)\b.*\b(andamento|resolvid\w*|aberto)\b", n)
    if m and chamado_id:
        status = "em_andamento" if "andamento" in n else "resolvido" if "resolvid" in n else "aberto"
        try:
            executar("mudar_status", {"id": chamado_id, "status": status}, ctx)
            return f"Pronto: CH-{chamado_id:04d} agora está como {STATUS_LABEL[status]}."
        except (PermissionError, LookupError) as e:
            return str(e)

    pergunta = n.rstrip().endswith("?") or re.match(r"(como|qual|quais|onde|quando|o que|por que|porque|posso|da pra|e possivel)\b", n)
    if not pergunta and re.search(r"\b(abr\w* (um )?chamado|cri\w* (um )?chamado|novo chamado|registr\w* (um )?chamado)\b", n):
        titulo = re.split(r"(?i)chamado\s*(?:sobre|para|de|:)?\s*", msg, maxsplit=1)[-1]
        titulo = re.sub(r"(?i)\b(urgente|urgência|sem pressa|prioridade \w+)\b[:,]?", "", titulo).strip(" :.-,") or "Solicitação via Chama.AI"
        prioridade = "alta" if re.search(r"urgent|parad|alta|critic", n) else "baixa" if re.search(r"\bbaixa\b|sem pressa", n) else "media"
        r = executar("abrir_chamado", {"titulo": titulo[:1].upper() + titulo[1:], "descricao": f"Aberto pelo Chama.AI a partir da mensagem: {msg}", "prioridade": prioridade}, ctx)
        return f"Chamado {r['codigo']} aberto com prioridade {prioridade}. Dá para completar a descrição na página do chamado."

    if chamado_id:
        r = executar("consultar_chamado", {"id": chamado_id}, ctx)
        if "erro" in r:
            return r["erro"]
        return f"{r['codigo']} — {r['titulo']}: está {STATUS_LABEL.get(r['status'], r['status'])}, prioridade {r['prioridade']}, SLA {r['sla']}."

    # Dúvida: tenta a base; se não achar, gera rascunho de artigo
    achados = executar("buscar_base", {"pergunta": msg}, ctx)
    if achados:
        return f"Encontrei isto na base de conhecimento:\n\n**{achados[0]['pergunta']}**\n{achados[0]['resposta']}"
    executar("sugerir_artigo", {"pergunta": msg}, ctx)
    return ("Não encontrei isso na base de conhecimento. Criei um rascunho de artigo com o prompt padrão e mandei para a equipe revisar — "
            "quando for publicado, a resposta passa a aparecer para todo mundo. Se for urgente, posso abrir um chamado: é só pedir.")


# ---------- modo Claude: tool use ----------

def _claude(ctx, msg, historico):
    agora = datetime.now(ctx["tz"]).isoformat(timespec="minutes")
    system = f"{PERSONA}\nUsuário: {ctx['usuario'].nome} (perfil {ctx['usuario'].perfil}). Agora: {agora}."
    mensagens = [{"role": h["papel"] if h["papel"] == "user" else "assistant", "content": h["texto"]} for h in historico[-8:] if h.get("texto")]
    mensagens.append({"role": "user", "content": msg})
    for _ in range(5):
        resp = claude.chamar(mensagens, system=system, tools=FERRAMENTAS, max_tokens=700)
        usos = [b for b in resp["content"] if b.get("type") == "tool_use"]
        if not usos:
            return claude.texto_de(resp)
        mensagens.append({"role": "assistant", "content": resp["content"]})
        resultados = []
        for u in usos:
            try:
                saida = executar(u["name"], u["input"], ctx)
            except Exception as e:
                saida = {"erro": str(e)}
            resultados.append({"type": "tool_result", "tool_use_id": u["id"], "content": json.dumps(saida, ensure_ascii=False, default=str)})
        mensagens.append({"role": "user", "content": resultados})
    return "Fiz o que consegui — veja os cartões abaixo."


def responder(db, usuario, mensagem, historico=None, tz_offset_min=180):
    tz = timezone(timedelta(minutes=-int(tz_offset_min)))  # getTimezoneOffset() do navegador (Brasília = 180)
    ctx = {"db": db, "usuario": usuario, "acoes": [], "tz": tz}
    modo = "demo"
    if claude.ativo():
        try:
            texto = _claude(ctx, mensagem, historico or [])
            modo = "claude"
        except Exception as e:
            print("Chama.AI: Claude indisponível, usando modo demo:", e)
            ctx["acoes"].clear()
            texto = _demo(ctx, mensagem)
    else:
        texto = _demo(ctx, mensagem)
    return {"resposta": texto, "acoes": ctx["acoes"], "modo": modo, "sugestoes": SUGESTOES_PADRAO}
