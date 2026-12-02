# Adaptador mínimo para a Claude API (sem dependências extras: usa urllib).
# Só é usado se ANTHROPIC_API_KEY estiver definida no ambiente do backend.
import json
import os
import urllib.request

API_URL = "https://api.anthropic.com/v1/messages"
MODELO = os.getenv("CHAMAAI_MODEL", "claude-haiku-5-5")
FERRAMENTA_BUSCA = os.getenv("CHAMAAI_WEB_SEARCH_TOOL", "web_search_20250305")


def ativo() -> bool:
    return bool(os.getenv("ANTHROPIC_API_KEY"))


def chamar(mensagens, system=None, tools=None, max_tokens=800):
    corpo = {"model": MODELO, "max_tokens": max_tokens, "messages": mensagens}
    if system:
        corpo["system"] = system
    if tools:
        corpo["tools"] = tools
    req = urllib.request.Request(
        API_URL,
        data=json.dumps(corpo).encode(),
        headers={
            "content-type": "application/json",
            "x-api-key": os.getenv("ANTHROPIC_API_KEY", ""),
            "anthropic-version": "2023-06-01",
        },
    )
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.loads(r.read())


def texto_de(resp) -> str:
    return "".join(b.get("text", "") for b in resp.get("content", []) if b.get("type") == "text")


def completar(prompt, pesquisar_web=False, max_tokens=800) -> str:
    tools = [{"type": FERRAMENTA_BUSCA, "name": "web_search", "max_uses": 3}] if pesquisar_web else None
    return texto_de(chamar([{"role": "user", "content": prompt}], tools=tools, max_tokens=max_tokens))
