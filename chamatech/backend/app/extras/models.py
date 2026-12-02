# Tabelas NOVAS (fase 2). Nenhuma tabela existente é alterada.
from datetime import datetime, timezone
from sqlalchemy import Boolean, Column, DateTime, ForeignKey, Integer, String, Text
from ..database import Base


def agora_utc():
    return datetime.now(timezone.utc)


class Lembrete(Base):
    __tablename__ = "lembretes"
    id = Column(Integer, primary_key=True, index=True)
    usuario_id = Column(Integer, ForeignKey("usuarios.id"), nullable=False, index=True)
    texto = Column(String(500), nullable=False)
    quando = Column(DateTime(timezone=True), nullable=True)  # vazio = "coisa importante" (sem hora)
    importante = Column(Boolean, default=False, nullable=False)
    chamado_id = Column(Integer, nullable=True)
    concluido = Column(Boolean, default=False, nullable=False)
    notificado = Column(Boolean, default=False, nullable=False)
    criado_em = Column(DateTime(timezone=True), default=agora_utc)


class SugestaoArtigo(Base):
    """Rascunho de artigo gerado pelo Chama.AI. Só vira FAQ depois que um atendente publica."""
    __tablename__ = "faq_sugestoes"
    id = Column(Integer, primary_key=True, index=True)
    pergunta = Column(String(255), nullable=False)
    resposta = Column(Text, nullable=False)
    categoria = Column(String(80), default="Geral", nullable=False)
    fontes = Column(Text, default="", nullable=False)
    origem = Column(String(20), default="demo", nullable=False)  # demo | claude
    solicitado_por = Column(Integer, ForeignKey("usuarios.id"), nullable=True)
    status = Column(String(20), default="rascunho", nullable=False)  # rascunho | publicado
    criado_em = Column(DateTime(timezone=True), default=agora_utc)


class Implantacao(Base):
    __tablename__ = "implantacoes"
    id = Column(Integer, primary_key=True, index=True)
    titulo = Column(String(200), nullable=False)
    cliente = Column(String(150), nullable=False)
    etapa = Column(String(30), default="planejamento", nullable=False)  # planejamento | execucao | validacao | concluido
    responsavel = Column(String(120), default="", nullable=False)
    prazo = Column(DateTime(timezone=True), nullable=True)
    descricao = Column(Text, default="", nullable=False)
    criado_em = Column(DateTime(timezone=True), default=agora_utc)


class Treinamento(Base):
    __tablename__ = "treinamentos"
    id = Column(Integer, primary_key=True, index=True)
    titulo = Column(String(200), nullable=False)
    cliente = Column(String(150), default="", nullable=False)
    instrutor = Column(String(120), default="", nullable=False)
    data = Column(DateTime(timezone=True), nullable=True)
    participantes = Column(Integer, default=0, nullable=False)
    status = Column(String(20), default="agendado", nullable=False)  # agendado | realizado | cancelado
    descricao = Column(Text, default="", nullable=False)
    criado_em = Column(DateTime(timezone=True), default=agora_utc)


class EventoAgenda(Base):
    __tablename__ = "agenda_eventos"
    id = Column(Integer, primary_key=True, index=True)
    titulo = Column(String(200), nullable=False)
    inicio = Column(DateTime(timezone=True), nullable=False)
    fim = Column(DateTime(timezone=True), nullable=True)
    local = Column(String(200), default="", nullable=False)
    chamado_id = Column(Integer, nullable=True)
    criado_por = Column(Integer, ForeignKey("usuarios.id"), nullable=True)
    origem = Column(String(20), default="local", nullable=False)  # local | outlook
    criado_em = Column(DateTime(timezone=True), default=agora_utc)
