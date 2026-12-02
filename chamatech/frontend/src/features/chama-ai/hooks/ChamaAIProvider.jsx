import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { USAR_MOCK } from "@/config";
import { useAuth } from "@/features/auth/context/useAuth";
import { useChamados } from "@/features/chamados/hooks/useChamados";
import { chamaAiApi } from "../api/chamaAi";
import { ChamaAIContext } from "./ChamaAIContext";

const CHAVE_CONVERSA = "chamaai_conversa";
const INTERVALO_LEMBRETES = 30_000;

function saudacaoInicial(nome) {
  return {
    id: "boas-vindas",
    papel: "assistant",
    texto: `Ei, ${nome?.split(" ")[0] ?? ""}! Eu sou o Chama.AI 🔥 Posso criar lembretes, abrir e organizar chamados e tirar dúvidas pela base de conhecimento. Como te ajudo?`,
    acoes: [],
  };
}

// Estado do Chama.AI para o app todo: conversa, lembretes e avisos de lembretes vencidos.
export function ChamaAIProvider({ children }) {
  const { usuario } = useAuth();
  const { recarregar: recarregarChamados } = useChamados();
  const [mensagens, setMensagens] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem(CHAVE_CONVERSA)) || [saudacaoInicial(usuario?.nome)];
    } catch {
      return [saudacaoInicial(usuario?.nome)];
    }
  });
  const [pensando, setPensando] = useState(false);
  const [aberto, setAberto] = useState(false);
  const [lembretes, setLembretes] = useState([]);
  const [aviso, setAviso] = useState(null); // balão do pet (lembrete vencido)
  const [modo, setModo] = useState("demo");
  const mensagensRef = useRef(mensagens);
  mensagensRef.current = mensagens;

  useEffect(() => {
    sessionStorage.setItem(CHAVE_CONVERSA, JSON.stringify(mensagens.slice(-40)));
  }, [mensagens]);

  const carregarLembretes = useCallback(async () => {
    if (USAR_MOCK) return;
    try {
      setLembretes(await chamaAiApi.lembretes());
    } catch {
      /* sem backend */
    }
  }, []);

  useEffect(() => {
    if (USAR_MOCK) return;
    carregarLembretes();
    chamaAiApi.status().then((s) => setModo(s.modo)).catch(() => {});

    async function verificar() {
      try {
        const vencidos = await chamaAiApi.lembretesVencidos();
        for (const l of vencidos) {
          toast(`⏰ Lembrete: ${l.texto}`, { duration: 15000 });
          setAviso(l.texto);
          if ("Notification" in window && Notification.permission === "granted") {
            new Notification("Chama.AI te lembrando", { body: l.texto, icon: "/brand/chamaai-pet.png" });
          }
        }
        if (vencidos.length) carregarLembretes();
      } catch {
        /* ignore */
      }
    }
    verificar();
    const id = setInterval(verificar, INTERVALO_LEMBRETES);
    return () => clearInterval(id);
  }, [carregarLembretes]);

  const enviar = useCallback(
    async (texto) => {
      const limpo = texto.trim();
      if (!limpo) return;
      const historico = mensagensRef.current.filter((m) => m.id !== "boas-vindas").map(({ papel, texto: t }) => ({ papel, texto: t }));
      setMensagens((m) => [...m, { id: crypto.randomUUID(), papel: "user", texto: limpo, acoes: [] }]);
      setPensando(true);
      try {
        const r = await chamaAiApi.conversar(limpo, historico);
        setModo(r.modo);
        setMensagens((m) => [...m, { id: crypto.randomUUID(), papel: "assistant", texto: r.resposta, acoes: r.acoes ?? [] }]);
        const tipos = new Set((r.acoes ?? []).map((a) => a.tipo));
        if (tipos.has("lembrete")) {
          carregarLembretes();
          if ("Notification" in window && Notification.permission === "default") Notification.requestPermission();
        }
        if (tipos.has("chamado")) recarregarChamados();
      } catch (e) {
        setMensagens((m) => [...m, { id: crypto.randomUUID(), papel: "assistant", texto: `Ops! ${e.message}`, acoes: [], erro: true }]);
      } finally {
        setPensando(false);
      }
    },
    [carregarLembretes, recarregarChamados]
  );

  const limparConversa = useCallback(() => setMensagens([saudacaoInicial(usuario?.nome)]), [usuario?.nome]);

  const valor = useMemo(
    () => ({ mensagens, pensando, enviar, limparConversa, aberto, setAberto, lembretes, carregarLembretes, aviso, setAviso, modo }),
    [mensagens, pensando, enviar, limparConversa, aberto, lembretes, carregarLembretes, aviso, modo]
  );
  return <ChamaAIContext.Provider value={valor}>{children}</ChamaAIContext.Provider>;
}
