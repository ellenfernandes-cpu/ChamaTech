import { useEffect, useState } from "react";

// Respeita "reduzir movimento" do sistema operacional.
export function useMovimentoReduzido() {
  const [reduzido, setReduzido] = useState(() => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false);
  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!mq) return;
    const aoMudar = (e) => setReduzido(e.matches);
    mq.addEventListener("change", aoMudar);
    return () => mq.removeEventListener("change", aoMudar);
  }, []);
  return reduzido;
}

export function useTelaPequena(limite = 768) {
  const [pequena, setPequena] = useState(() => window.innerWidth < limite);
  useEffect(() => {
    const aoMudar = () => setPequena(window.innerWidth < limite);
    window.addEventListener("resize", aoMudar);
    return () => window.removeEventListener("resize", aoMudar);
  }, [limite]);
  return pequena;
}
