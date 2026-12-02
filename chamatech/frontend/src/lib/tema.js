import { useCallback, useState } from "react";

const CHAVE = "chamatech_tema";

export function aplicarTemaSalvo() {
  try {
    const salvo = localStorage.getItem(CHAVE);
    document.documentElement.classList.toggle("dark", salvo === "escuro");
  } catch {
    /* localStorage indisponível */
  }
}

export function useTema() {
  const [escuro, setEscuro] = useState(() => document.documentElement.classList.contains("dark"));

  const alternar = useCallback(() => {
    setEscuro((atual) => {
      const novo = !atual;
      document.documentElement.classList.toggle("dark", novo);
      try {
        localStorage.setItem(CHAVE, novo ? "escuro" : "claro");
      } catch {
        /* ignore */
      }
      return novo;
    });
  }, []);

  return { escuro, alternar };
}
