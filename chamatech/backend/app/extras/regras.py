# Regras compartilhadas pelo motor demo e pelo modo Claude.
import re
import unicodedata
from datetime import datetime, timedelta, timezone
from sqlalchemy.orm import Session
from .. import models
from . import models as xm

PRAZO_SLA_HORAS = {"alta": 8, "media": 24, "baixa": 72}  # mesma regra do front (features/chamados/lib/sla.js)
PESO = {"alta": 3, "media": 2, "baixa": 1}
STATUS_LABEL = {"aberto": "Aberto", "em_andamento": "Em andamento", "resolvido": "Resolvido"}


def normalizar(txt: str) -> str:
    txt = unicodedata.normalize("NFKD", txt.lower())
    return "".join(c for c in txt if not unicodedata.combining(c))


def codigo(c) -> str:
    return f"CH-{c.id:04d}"


def _utc(d):
    return d if d.tzinfo else d.replace(tzinfo=timezone.utc)


def situacao_sla(c, agora=None):
    agora = agora or datetime.now(timezone.utc)
    prazo = _utc(c.criado_em) + timedelta(hours=PRAZO_SLA_HORAS.get(c.prioridade, 24))
    return prazo, (prazo - agora).total_seconds() / 3600


def chamados_visiveis(db: Session, usuario):
    q = db.query(models.Chamado)
    if usuario.perfil != "atendente":
        q = q.filter(models.Chamado.usuario_id == usuario.id)
    return q


# ---------- Ferramentas (usadas pelo demo e pelo Claude) ----------

def criar_lembrete(db, usuario, texto, quando=None, importante=False, chamado_id=None):
    quando = quando.astimezone(timezone.utc) if quando else None
    lem = xm.Lembrete(usuario_id=usuario.id, texto=texto[:500], quando=quando, importante=importante or quando is None, chamado_id=chamado_id)
    db.add(lem)
    db.commit()
    db.refresh(lem)
    return lem


def listar_lembretes(db, usuario):
    return (
        db.query(xm.Lembrete)
        .filter(xm.Lembrete.usuario_id == usuario.id, xm.Lembrete.concluido.is_(False))
        .order_by(xm.Lembrete.quando.is_(None), xm.Lembrete.quando)
        .all()
    )


def criar_chamado(db, usuario, titulo, descricao, prioridade="media"):
    c = models.Chamado(titulo=titulo[:200], descricao=descricao, prioridade=prioridade, status="aberto", usuario_id=usuario.id)
    db.add(c)
    db.commit()
    db.refresh(c)
    return c


def fila_organizada(db, usuario, limite=8):
    pendentes = chamados_visiveis(db, usuario).filter(models.Chamado.status != "resolvido").all()
    agora = datetime.now(timezone.utc)
    itens = []
    for c in pendentes:
        _, horas = situacao_sla(c, agora)
        itens.append((c, horas))
    # estourados primeiro, depois quem vence antes; prioridade desempata
    itens.sort(key=lambda x: (x[1] >= 0, x[1], -PESO.get(x[0].prioridade, 2)))
    return itens[:limite], len(pendentes)


def mudar_status(db, usuario, chamado_id, status):
    if usuario.perfil != "atendente":
        raise PermissionError("Somente atendentes podem alterar o status.")
    c = db.get(models.Chamado, chamado_id)
    if not c:
        raise LookupError("Chamado não encontrado.")
    c.status = status
    db.commit()
    db.refresh(c)
    return c


def buscar_base(db, pergunta, limite=3):
    """Busca simples por palavras-chave na FAQ. Retorna [(artigo, pontuação)]."""
    palavras = {p for p in re.findall(r"\w{4,}", normalizar(pergunta))} - {"como", "para", "qual", "quais", "esta", "isso", "fazer", "minha", "meu", "voce"}
    if not palavras:
        return []
    minimo = max(2, (len(palavras) + 1) // 2)  # pelo menos metade das palavras (mín. 2) precisa bater
    resultado = []
    for a in db.query(models.ArtigoFAQ).all():
        alvo = normalizar(a.pergunta + " " + a.resposta)
        batidas = [p for p in palavras if p in alvo]
        if len(batidas) >= minimo:
            pts = len(batidas) + sum(1 for p in batidas if p in normalizar(a.pergunta))
            resultado.append((a, pts))
    resultado.sort(key=lambda x: -x[1])
    return resultado[:limite]
