from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from .database import Base


def agora_utc():
    return datetime.now(timezone.utc)


class Usuario(Base):
    __tablename__ = "usuarios"

    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String(120), nullable=False)
    email = Column(String(150), unique=True, index=True, nullable=False)
    senha_hash = Column(String(255), nullable=False)
    perfil = Column(String(30), default="cliente", nullable=False)  # cliente | atendente
    telefone = Column(String(30), nullable=True)
    cargo = Column(String(100), nullable=True)
    setor = Column(String(100), nullable=True)
    matricula = Column(String(50), nullable=True)
    criado_em = Column(DateTime(timezone=True), default=agora_utc)

    chamados = relationship("Chamado", back_populates="autor")
    comentarios = relationship("Comentario", back_populates="autor")


class Chamado(Base):
    __tablename__ = "chamados"

    id = Column(Integer, primary_key=True, index=True)
    titulo = Column(String(200), nullable=False)
    descricao = Column(Text, nullable=False)
    prioridade = Column(String(20), default="media", nullable=False)  # baixa | media | alta
    status = Column(String(30), default="aberto", nullable=False)     # aberto | em_andamento | resolvido
    usuario_id = Column(Integer, ForeignKey("usuarios.id"), nullable=False)
    criado_em = Column(DateTime(timezone=True), default=agora_utc)
    atualizado_em = Column(DateTime(timezone=True), default=agora_utc, onupdate=agora_utc)

    autor = relationship("Usuario", back_populates="chamados")
    comentarios = relationship("Comentario", back_populates="chamado", cascade="all, delete-orphan")


class Comentario(Base):
    __tablename__ = "comentarios"

    id = Column(Integer, primary_key=True, index=True)
    texto = Column(Text, nullable=False)
    chamado_id = Column(Integer, ForeignKey("chamados.id"), nullable=False)
    usuario_id = Column(Integer, ForeignKey("usuarios.id"), nullable=False)
    criado_em = Column(DateTime(timezone=True), default=agora_utc)

    chamado = relationship("Chamado", back_populates="comentarios")
    autor = relationship("Usuario", back_populates="comentarios")


class ArtigoFAQ(Base):
    __tablename__ = "faq"

    id = Column(Integer, primary_key=True, index=True)
    pergunta = Column(String(255), nullable=False)
    resposta = Column(Text, nullable=False)
    categoria = Column(String(80), default="Geral", nullable=False)