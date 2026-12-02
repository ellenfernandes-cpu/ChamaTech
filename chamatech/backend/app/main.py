import os
import time
from typing import List, Optional
from fastapi import FastAPI, Depends, HTTPException, status, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from prometheus_client import Counter, Histogram, generate_latest, CONTENT_TYPE_LATEST
from sqlalchemy.orm import Session

from .database import engine, Base, get_db, SessionLocal
from . import models, schemas, auth

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="ChamaTech API",
    description="API de suporte ao cliente (Help Desk) - Projeto DevOps CEUB",
    version="1.0.0",
)

APP_ENV = os.getenv("APP_ENV", "dev").lower()

if APP_ENV == "production":
    FRONTEND_ORIGINS = [
        origem.strip()
        for origem in os.getenv("FRONTEND_ORIGINS", "").split(",")
        if origem.strip()
    ]
    if not FRONTEND_ORIGINS:
        raise RuntimeError("Configure FRONTEND_ORIGINS em produção.")
else:
    FRONTEND_ORIGINS = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ]

app.add_middleware(
    CORSMiddleware,
    allow_origins=FRONTEND_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

REQUESTS = Counter(
    "http_requests_total",
    "Total de requisições",
    ["method", "path", "status"],
)
LATENCY = Histogram(
    "http_request_duration_seconds",
    "Latência das requisições",
    ["method", "path"],
)


@app.middleware("http")
async def metrics_middleware(request: Request, call_next):
    start = time.perf_counter()
    response = await call_next(request)
    path = request.url.path
    if path != "/metrics":
        LATENCY.labels(request.method, path).observe(time.perf_counter() - start)
        REQUESTS.labels(request.method, path, response.status_code).inc()
    return response


# Cria os usuários padrão da Isa caso o banco esteja vazio
def inicializar_dados_padrao():
    db = SessionLocal()
    try:
        # Contas de teste somente no ambiente de desenvolvimento
        if os.getenv("APP_ENV", "dev").lower() != "production":
            if not db.query(models.Usuario).filter_by(email="cliente@chamatech.com").first():
                db.add(models.Usuario(
                    nome="Cliente Teste",
                    email="cliente@chamatech.com",
                    senha_hash=auth.gerar_hash_senha("123456"),
                    perfil="cliente",
                ))
            if not db.query(models.Usuario).filter_by(email="atendente@chamatech.com").first():
                db.add(models.Usuario(
                    nome="Atendente Teste",
                    email="atendente@chamatech.com",
                    senha_hash=auth.gerar_hash_senha("123456"),
                    perfil="atendente",
                    cargo="Atendente de Suporte",
                    setor="Suporte Técnico",
                    matricula="AT-002",
                ))

        # Cadastra os artigos do FAQ apenas se a tabela estiver vazia
        if db.query(models.ArtigoFAQ).count() == 0:
            db.add_all([
                models.ArtigoFAQ(
                    pergunta="Como fa\u00e7o para acessar minha conta?",
                    resposta="Acesse a p\u00e1gina inicial do ChamaTech, informe seu e-mail e sua senha cadastrados e clique em Entrar. Se ainda n\u00e3o tiver cadastro, utilize a op\u00e7\u00e3o Criar conta.",
                    categoria="Conta e Acesso",
                ),
                models.ArtigoFAQ(
                    pergunta="Esqueci minha senha. O que devo fazer?",
                    resposta="Entre em contato com a equipe de suporte para solicitar orienta\u00e7\u00e3o sobre a recupera\u00e7\u00e3o do acesso \u00e0 sua conta.",
                    categoria="Conta e Acesso",
                ),
                models.ArtigoFAQ(
                    pergunta="Como abrir um novo chamado?",
                    resposta="Ap\u00f3s entrar na plataforma, acesse a op\u00e7\u00e3o Novo Chamado, informe o t\u00edtulo, descreva o problema e selecione a prioridade. Depois, envie o formul\u00e1rio.",
                    categoria="Chamados e Suporte",
                ),
                models.ArtigoFAQ(
                    pergunta="Como acompanhar meu chamado?",
                    resposta="Acesse a \u00e1rea Chamados ou o Dashboard para visualizar suas solicita\u00e7\u00f5es, consultar os detalhes e acompanhar as atualiza\u00e7\u00f5es de status.",
                    categoria="Chamados e Suporte",
                ),
                models.ArtigoFAQ(
                    pergunta="Quais s\u00e3o os status de um chamado?",
                    resposta="Aberto: solicita\u00e7\u00e3o registrada. Em andamento: solicita\u00e7\u00e3o em atendimento. Resolvido: atendimento conclu\u00eddo.",
                    categoria="Chamados e Suporte",
                ),
                models.ArtigoFAQ(
                    pergunta="Qual prioridade devo escolher?",
                    resposta="Baixa: situa\u00e7\u00f5es sem urg\u00eancia. M\u00e9dia: problemas que precisam de aten\u00e7\u00e3o, mas n\u00e3o impedem totalmente as atividades. Alta: problemas urgentes que prejudicam significativamente as atividades.",
                    categoria="Prioridades",
                ),
                models.ArtigoFAQ(
                    pergunta="Posso adicionar informa\u00e7\u00f5es depois de abrir um chamado?",
                    resposta="Sim. Acesse os detalhes do chamado e utilize a \u00e1rea de coment\u00e1rios para complementar as informa\u00e7\u00f5es e interagir com o atendimento.",
                    categoria="Chamados e Suporte",
                ),
                models.ArtigoFAQ(
                    pergunta="Meus chamados s\u00e3o vis\u00edveis para outros clientes?",
                    resposta="N\u00e3o. Cada cliente visualiza apenas seus pr\u00f3prios chamados. Os atendentes t\u00eam acesso aos chamados para realizar o suporte.",
                    categoria="Seguran\u00e7a",
                ),
            ])

        db.commit()
    finally:
        db.close()


inicializar_dados_padrao()


def formatar_chamado(c: models.Chamado) -> schemas.ChamadoOut:
    return schemas.ChamadoOut(
        id=c.id,
        titulo=c.titulo,
        descricao=c.descricao,
        prioridade=c.prioridade,
        status=c.status,
        autor_nome=c.autor.nome if c.autor else "Usuário",
        criado_em=c.criado_em,
        atualizado_em=c.atualizado_em,
    )


def formatar_comentario(com: models.Comentario) -> schemas.ComentarioOut:
    return schemas.ComentarioOut(
        id=com.id,
        texto=com.texto,
        autor_nome=com.autor.nome if com.autor else "Usuário",
        autor_perfil=com.autor.perfil if com.autor else "cliente",
        criado_em=com.criado_em,
    )


# --- Observabilidade ---
@app.get("/health", tags=["Monitoramento"])
def health():
    return {"status": "ok", "service": "chamatech-backend"}


@app.get("/metrics", tags=["Monitoramento"])
def metrics():
    return Response(generate_latest(), media_type=CONTENT_TYPE_LATEST)


# --- Autenticação ---
@app.post("/auth/register", response_model=schemas.UsuarioOut, status_code=status.HTTP_201_CREATED, tags=["Autenticação"])
def registrar(dados: schemas.UsuarioCreate, db: Session = Depends(get_db)):
    email_normalizado = dados.email.strip().lower()
    if db.query(models.Usuario).filter(models.Usuario.email == email_normalizado).first():
        raise HTTPException(status_code=400, detail="Este e-mail já está cadastrado.")

    novo_usuario = models.Usuario(
        nome=dados.nome.strip(),
        email=email_normalizado,
        senha_hash=auth.gerar_hash_senha(dados.senha),
        perfil="cliente",
    )
    db.add(novo_usuario)
    db.commit()
    db.refresh(novo_usuario)
    return novo_usuario


@app.post("/auth/login", response_model=schemas.TokenResponse, tags=["Autenticação"])
def login(dados: schemas.LoginRequest, db: Session = Depends(get_db)):
    email_normalizado = dados.email.strip().lower()
    usuario = db.query(models.Usuario).filter(models.Usuario.email == email_normalizado).first()

    if not usuario or not auth.verificar_senha(dados.senha, usuario.senha_hash):
        raise HTTPException(status_code=401, detail="E-mail ou senha incorretos.")

    token = auth.criar_token_acesso(usuario.id)
    return schemas.TokenResponse(access_token=token, usuario=usuario)


# --- Chamados ---
@app.get("/chamados", response_model=List[schemas.ChamadoOut], tags=["Chamados"])
def listar_chamados(
    status_filtro: Optional[str] = None,
    db: Session = Depends(get_db),
    usuario: models.Usuario = Depends(auth.obter_usuario_atual),
):
    query = db.query(models.Chamado)
    if usuario.perfil != "atendente":
        query = query.filter(models.Chamado.usuario_id == usuario.id)
    if status_filtro:
        query = query.filter(models.Chamado.status == status_filtro)

    chamados = query.order_by(models.Chamado.id.desc()).all()
    return [formatar_chamado(c) for c in chamados]


@app.post("/chamados", response_model=schemas.ChamadoOut, status_code=status.HTTP_201_CREATED, tags=["Chamados"])
def criar_chamado(
    dados: schemas.ChamadoCreate,
    db: Session = Depends(get_db),
    usuario: models.Usuario = Depends(auth.obter_usuario_atual),
):
    novo = models.Chamado(
        titulo=dados.titulo.strip(),
        descricao=dados.descricao.strip(),
        prioridade=dados.prioridade,
        status="aberto",
        usuario_id=usuario.id,
    )
    db.add(novo)
    db.commit()
    db.refresh(novo)
    return formatar_chamado(novo)


def buscar_chamado_autorizado(chamado_id: int, db: Session, usuario: models.Usuario) -> models.Chamado:
    chamado = db.query(models.Chamado).filter(models.Chamado.id == chamado_id).first()
    if not chamado:
        raise HTTPException(status_code=404, detail="Chamado não encontrado.")
    if usuario.perfil != "atendente" and chamado.usuario_id != usuario.id:
        raise HTTPException(status_code=403, detail="Você não tem permissão para acessar este chamado.")
    return chamado


@app.get("/chamados/{chamado_id}", response_model=schemas.ChamadoOut, tags=["Chamados"])
def buscar_chamado(
    chamado_id: int,
    db: Session = Depends(get_db),
    usuario: models.Usuario = Depends(auth.obter_usuario_atual),
):
    chamado = buscar_chamado_autorizado(chamado_id, db, usuario)
    return formatar_chamado(chamado)


@app.patch("/chamados/{chamado_id}", response_model=schemas.ChamadoOut, tags=["Chamados"])
def alterar_status_chamado(
    chamado_id: int,
    dados: schemas.ChamadoStatusUpdate,
    db: Session = Depends(get_db),
    usuario: models.Usuario = Depends(auth.obter_usuario_atual),
):
    if usuario.perfil != "atendente":
        raise HTTPException(status_code=403, detail="Somente atendentes podem alterar o status.")

    chamado = buscar_chamado_autorizado(chamado_id, db, usuario)
    chamado.status = dados.status
    db.commit()
    db.refresh(chamado)
    return formatar_chamado(chamado)


# --- Comentários ---
@app.get("/chamados/{chamado_id}/comentarios", response_model=List[schemas.ComentarioOut], tags=["Comentários"])
def listar_comentarios(
    chamado_id: int,
    db: Session = Depends(get_db),
    usuario: models.Usuario = Depends(auth.obter_usuario_atual),
):
    buscar_chamado_autorizado(chamado_id, db, usuario)
    comentarios = (
        db.query(models.Comentario)
        .filter(models.Comentario.chamado_id == chamado_id)
        .order_by(models.Comentario.criado_em.asc())
        .all()
    )
    return [formatar_comentario(c) for c in comentarios]


@app.post("/chamados/{chamado_id}/comentarios", response_model=schemas.ComentarioOut, status_code=status.HTTP_201_CREATED, tags=["Comentários"])
def adicionar_comentario(
    chamado_id: int,
    dados: schemas.ComentarioCreate,
    db: Session = Depends(get_db),
    usuario: models.Usuario = Depends(auth.obter_usuario_atual),
):
    buscar_chamado_autorizado(chamado_id, db, usuario)
    novo_comentario = models.Comentario(
        texto=dados.texto.strip(),
        chamado_id=chamado_id,
        usuario_id=usuario.id,
    )
    db.add(novo_comentario)
    db.commit()
    db.refresh(novo_comentario)
    return formatar_comentario(novo_comentario)
# --- FAQ ---
@app.get("/faq", response_model=List[schemas.ArtigoFAQOut], tags=["FAQ"])
def listar_artigos_faq(
    busca: Optional[str] = None,
    categoria: Optional[str] = None,
    db: Session = Depends(get_db),
):
    query = db.query(models.ArtigoFAQ)

    if busca:
        termo = f"%{busca.strip()}%"
        query = query.filter(
            (models.ArtigoFAQ.pergunta.ilike(termo)) |
            (models.ArtigoFAQ.resposta.ilike(termo))
        )

    if categoria:
        query = query.filter(
            models.ArtigoFAQ.categoria.ilike(categoria.strip())
        )

    return query.order_by(
        models.ArtigoFAQ.categoria,
        models.ArtigoFAQ.id
    ).all()


# --- Fase 2 (aditivo): Chama.AI, lembretes, base de conhecimento com IA, implantações, treinamentos, agenda ---
from .extras import router as extras_router  # noqa: E402

app.include_router(extras_router)
