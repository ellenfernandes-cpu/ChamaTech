# Geração de rascunhos de artigo para a base de conhecimento.
import json
import os
from . import claude
from . import models as xm
from .prompts import PROMPT_ARTIGO
from .regras import normalizar

CATEGORIAS_DEMO = {
    "senha": "Conta e Acesso", "login": "Conta e Acesso", "acesso": "Conta e Acesso",
    "vpn": "Rede e Internet", "wifi": "Rede e Internet", "internet": "Rede e Internet", "rede": "Rede e Internet",
    "email": "E-mail", "outlook": "E-mail", "impressora": "Impressoras", "imprimir": "Impressoras",
    "virus": "Segurança", "phishing": "Segurança", "sistema": "Sistemas", "erro": "Sistemas",
}


def _demo(pergunta: str) -> dict:
    n = normalizar(pergunta)
    categoria = next((c for k, c in CATEGORIAS_DEMO.items() if k in n), "Geral")
    resposta = (
        f"[Rascunho gerado em modo demo — revise antes de publicar]\n\n"
        f"Resposta direta: descreva aqui a solução para \"{pergunta.strip().rstrip('?')}\".\n\n"
        "1. Verifique se o problema acontece em mais de um dispositivo.\n"
        "2. Reinicie o aplicativo ou o equipamento envolvido.\n"
        "3. Se continuar, abra um chamado informando o que já tentou e, se possível, um print do erro."
    )
    return {"pergunta": pergunta.strip()[:255], "resposta": resposta, "categoria": categoria, "fontes": []}


def gerar_rascunho(db, usuario, pergunta: str) -> xm.SugestaoArtigo:
    origem = "demo"
    dados = None
    if claude.ativo():
        try:
            texto = claude.completar(PROMPT_ARTIGO.format(pergunta=pergunta), pesquisar_web=True, max_tokens=900)
            ini, fim = texto.find("{"), texto.rfind("}")
            dados = json.loads(texto[ini : fim + 1])
            origem = "claude"
        except Exception as e:  # sem chave válida, sem rede etc. -> cai para o demo
            print("Chama.AI: falha ao gerar artigo com Claude:", e)
    dados = dados or _demo(pergunta)
    sug = xm.SugestaoArtigo(
        pergunta=str(dados.get("pergunta") or pergunta)[:255],
        resposta=str(dados.get("resposta", "")),
        categoria=str(dados.get("categoria") or "Geral")[:80],
        fontes="\n".join(dados.get("fontes") or []),
        origem=origem,
        solicitado_por=usuario.id if usuario else None,
    )
    db.add(sug)
    db.commit()
    db.refresh(sug)
    return sug


def modo() -> str:
    return "claude" if claude.ativo() else "demo"


MODELO = os.getenv("CHAMAAI_MODEL", "")
