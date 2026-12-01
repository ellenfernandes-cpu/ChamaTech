from datetime import datetime
from typing import Literal, Optional
from pydantic import BaseModel, EmailStr, Field


# --- Autenticação e Usuários ---
class UsuarioCreate(BaseModel):
    nome: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    senha: str = Field(..., min_length=6)


class LoginRequest(BaseModel):
    email: EmailStr
    senha: str


class UsuarioOut(BaseModel):
    id: int
    nome: str
    email: str
    perfil: str
    telefone: Optional[str] = None
    cargo: Optional[str] = None
    setor: Optional[str] = None
    matricula: Optional[str] = None

    class Config:
        from_attributes = True


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    usuario: UsuarioOut


# --- Chamados ---
class ChamadoCreate(BaseModel):
    titulo: str = Field(..., min_length=3, max_length=200)
    descricao: str = Field(..., min_length=5)
    prioridade: Literal["baixa", "media", "alta"] = "media"


class ChamadoStatusUpdate(BaseModel):
    status: Literal["aberto", "em_andamento", "resolvido"]


class ChamadoOut(BaseModel):
    id: int
    titulo: str
    descricao: str
    prioridade: str
    status: str
    autor_nome: str
    criado_em: datetime
    atualizado_em: Optional[datetime] = None


# --- Comentários ---
class ComentarioCreate(BaseModel):
    texto: str = Field(..., min_length=1, max_length=2000)


class ComentarioOut(BaseModel):
    id: int
    texto: str
    autor_nome: str
    autor_perfil: str
    criado_em: datetime
# --- FAQ ---
class ArtigoFAQOut(BaseModel):
    id: int
    pergunta: str
    resposta: str
    categoria: str

    class Config:
        from_attributes = True
