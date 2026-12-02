# Gera rotas CRUD simples para as tabelas novas (sem repetir código em cada módulo).
from datetime import datetime, timezone
from typing import Any, Dict
from fastapi import APIRouter, Body, Depends, HTTPException
from sqlalchemy import DateTime
from sqlalchemy.orm import Session
from .. import auth, models
from ..database import get_db


def serializar(obj) -> Dict[str, Any]:
    dados = {}
    for col in obj.__table__.columns:
        v = getattr(obj, col.name)
        if isinstance(v, datetime):
            v = (v if v.tzinfo else v.replace(tzinfo=timezone.utc)).isoformat()  # SQLite perde o fuso: é sempre UTC
        dados[col.name] = v
    return dados


def _converter(Model, dados: dict, campos: set) -> dict:
    limpos = {}
    for k, v in dados.items():
        if k not in campos:
            continue
        col = Model.__table__.columns[k]
        if isinstance(col.type, DateTime) and isinstance(v, str):
            v = datetime.fromisoformat(v.replace("Z", "+00:00")) if v else None
            if v and v.tzinfo:
                v = v.astimezone(timezone.utc)
        limpos[k] = v
    return limpos


def exigir_atendente(usuario: models.Usuario = Depends(auth.obter_usuario_atual)):
    if usuario.perfil != "atendente":
        raise HTTPException(403, "Disponível apenas para a equipe de suporte.")
    return usuario


def criar_crud(prefixo: str, Model, campos: set, obrigatorios: set, tag: str, ordem):
    router = APIRouter(prefix=prefixo, tags=[tag])

    @router.get("")
    def listar(db: Session = Depends(get_db), _u=Depends(exigir_atendente)):
        return [serializar(o) for o in db.query(Model).order_by(ordem).all()]

    @router.post("", status_code=201)
    def criar(dados: dict = Body(...), db: Session = Depends(get_db), _u=Depends(exigir_atendente)):
        faltando = [c for c in obrigatorios if not dados.get(c)]
        if faltando:
            raise HTTPException(422, f"Campos obrigatórios: {', '.join(faltando)}")
        obj = Model(**_converter(Model, dados, campos))
        db.add(obj)
        db.commit()
        db.refresh(obj)
        return serializar(obj)

    @router.patch("/{item_id}")
    def atualizar(item_id: int, dados: dict = Body(...), db: Session = Depends(get_db), _u=Depends(exigir_atendente)):
        obj = db.get(Model, item_id)
        if not obj:
            raise HTTPException(404, "Não encontrado.")
        for k, v in _converter(Model, dados, campos).items():
            setattr(obj, k, v)
        db.commit()
        db.refresh(obj)
        return serializar(obj)

    @router.delete("/{item_id}", status_code=204)
    def remover(item_id: int, db: Session = Depends(get_db), _u=Depends(exigir_atendente)):
        obj = db.get(Model, item_id)
        if obj:
            db.delete(obj)
            db.commit()

    return router
