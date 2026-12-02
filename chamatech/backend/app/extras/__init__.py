# Módulos da fase 2 (Chama.AI, lembretes, implantações, treinamentos, agenda, acesso).
# Tudo aqui é ADITIVO: tabelas e rotas novas; nada do que já existia foi alterado.
from datetime import datetime, timezone
from typing import List
from fastapi import APIRouter, Body, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from .. import auth
from .. import models as core
from ..database import Base, engine, get_db
from . import artigos, motor
from . import models as xm
from .crud import criar_crud, exigir_atendente, serializar
from .prompts import PROMPT_ARTIGO

Base.metadata.create_all(bind=engine)  # cria só as tabelas novas que ainda não existem

router = APIRouter()
Usuario = Depends(auth.obter_usuario_atual)


# ---------- Chama.AI ----------
class ChatIn(BaseModel):
    mensagem: str = Field(..., min_length=1, max_length=2000)
    historico: List[dict] = []
    tz_offset_min: int = 180


@router.post("/ia/chat", tags=["Chama.AI"])
def chat(dados: ChatIn, db: Session = Depends(get_db), usuario: core.Usuario = Usuario):
    return motor.responder(db, usuario, dados.mensagem, dados.historico, dados.tz_offset_min)


@router.get("/ia/status", tags=["Chama.AI"])
def status_ia(_u=Usuario):
    return {"modo": artigos.modo(), "prompt_artigo": PROMPT_ARTIGO}


# ---------- Lembretes ----------
@router.get("/lembretes", tags=["Lembretes"])
def listar_lembretes(db: Session = Depends(get_db), usuario: core.Usuario = Usuario):
    q = db.query(xm.Lembrete).filter(xm.Lembrete.usuario_id == usuario.id)
    return [serializar(l) for l in q.order_by(xm.Lembrete.concluido, xm.Lembrete.quando.is_(None), xm.Lembrete.quando).all()]


@router.post("/lembretes", status_code=201, tags=["Lembretes"])
def criar_lembrete(dados: dict = Body(...), db: Session = Depends(get_db), usuario: core.Usuario = Usuario):
    if not (dados.get("texto") or "").strip():
        raise HTTPException(422, "Informe o texto do lembrete.")
    quando = datetime.fromisoformat(dados["quando"].replace("Z", "+00:00")) if dados.get("quando") else None
    if quando:
        quando = (quando if quando.tzinfo else quando.replace(tzinfo=timezone.utc)).astimezone(timezone.utc)
    lem = xm.Lembrete(usuario_id=usuario.id, texto=dados["texto"].strip()[:500], quando=quando,
                      importante=bool(dados.get("importante")) or quando is None, chamado_id=dados.get("chamado_id"))
    db.add(lem)
    db.commit()
    db.refresh(lem)
    return serializar(lem)


def _meu_lembrete(db, usuario, lid):
    lem = db.get(xm.Lembrete, lid)
    if not lem or lem.usuario_id != usuario.id:
        raise HTTPException(404, "Lembrete não encontrado.")
    return lem


@router.patch("/lembretes/{lid}", tags=["Lembretes"])
def atualizar_lembrete(lid: int, dados: dict = Body(...), db: Session = Depends(get_db), usuario: core.Usuario = Usuario):
    lem = _meu_lembrete(db, usuario, lid)
    for campo in ("texto", "concluido", "importante"):
        if campo in dados:
            setattr(lem, campo, dados[campo])
    db.commit()
    db.refresh(lem)
    return serializar(lem)


@router.delete("/lembretes/{lid}", status_code=204, tags=["Lembretes"])
def remover_lembrete(lid: int, db: Session = Depends(get_db), usuario: core.Usuario = Usuario):
    db.delete(_meu_lembrete(db, usuario, lid))
    db.commit()


@router.get("/lembretes/vencidos", tags=["Lembretes"])
def lembretes_vencidos(db: Session = Depends(get_db), usuario: core.Usuario = Usuario):
    """Lembretes que já venceram e ainda não foram avisados (o front consulta a cada 30s)."""
    agora = datetime.now(timezone.utc)
    vencidos = (
        db.query(xm.Lembrete)
        .filter(xm.Lembrete.usuario_id == usuario.id, xm.Lembrete.concluido.is_(False),
                xm.Lembrete.notificado.is_(False), xm.Lembrete.quando.isnot(None), xm.Lembrete.quando <= agora)
        .all()
    )
    for l in vencidos:
        l.notificado = True
    db.commit()
    return [serializar(l) for l in vencidos]


# ---------- Sugestões de artigo (base de conhecimento) ----------
@router.get("/faq/sugestoes", tags=["FAQ"])
def listar_sugestoes(db: Session = Depends(get_db), _u=Depends(exigir_atendente)):
    q = db.query(xm.SugestaoArtigo).filter(xm.SugestaoArtigo.status == "rascunho")
    return [serializar(s) for s in q.order_by(xm.SugestaoArtigo.id.desc()).all()]


@router.post("/faq/sugestoes", status_code=201, tags=["FAQ"])
def gerar_sugestao(dados: dict = Body(...), db: Session = Depends(get_db), usuario: core.Usuario = Usuario):
    pergunta = (dados.get("pergunta") or "").strip()
    if len(pergunta) < 5:
        raise HTTPException(422, "Escreva a dúvida com pelo menos 5 caracteres.")
    return serializar(artigos.gerar_rascunho(db, usuario, pergunta))


@router.post("/faq/sugestoes/{sid}/publicar", tags=["FAQ"])
def publicar_sugestao(sid: int, dados: dict = Body(default={}), db: Session = Depends(get_db), _u=Depends(exigir_atendente)):
    s = db.get(xm.SugestaoArtigo, sid)
    if not s or s.status != "rascunho":
        raise HTTPException(404, "Rascunho não encontrado.")
    artigo = core.ArtigoFAQ(
        pergunta=(dados.get("pergunta") or s.pergunta)[:255],
        resposta=dados.get("resposta") or s.resposta,
        categoria=(dados.get("categoria") or s.categoria)[:80],
    )
    db.add(artigo)  # adiciona um artigo novo; os existentes não são tocados
    s.status = "publicado"
    db.commit()
    db.refresh(artigo)
    return {"id": artigo.id, "pergunta": artigo.pergunta, "resposta": artigo.resposta, "categoria": artigo.categoria}


@router.delete("/faq/sugestoes/{sid}", status_code=204, tags=["FAQ"])
def descartar_sugestao(sid: int, db: Session = Depends(get_db), _u=Depends(exigir_atendente)):
    s = db.get(xm.SugestaoArtigo, sid)
    if s and s.status == "rascunho":
        db.delete(s)
        db.commit()


# ---------- Usuários (somente leitura) ----------
@router.get("/usuarios", tags=["Acesso"])
def listar_usuarios(db: Session = Depends(get_db), _u=Depends(exigir_atendente)):
    return [
        {"id": u.id, "nome": u.nome, "email": u.email, "perfil": u.perfil, "setor": u.setor, "criado_em": u.criado_em.isoformat() if u.criado_em else None}
        for u in db.query(core.Usuario).order_by(core.Usuario.nome).all()
    ]


# ---------- CRUDs simples ----------
router.include_router(criar_crud("/implantacoes", xm.Implantacao, {"titulo", "cliente", "etapa", "responsavel", "prazo", "descricao"}, {"titulo", "cliente"}, "Implantações", xm.Implantacao.id.desc()))
router.include_router(criar_crud("/treinamentos", xm.Treinamento, {"titulo", "cliente", "instrutor", "data", "participantes", "status", "descricao"}, {"titulo"}, "Treinamentos", xm.Treinamento.data))
router.include_router(criar_crud("/agenda", xm.EventoAgenda, {"titulo", "inicio", "fim", "local", "chamado_id"}, {"titulo", "inicio"}, "Agenda", xm.EventoAgenda.inicio))
