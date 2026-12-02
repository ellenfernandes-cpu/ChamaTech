import { useContext } from "react";
import { ChamadosContext } from "./ChamadosContext";

export function useChamados() {
  const ctx = useContext(ChamadosContext);
  if (!ctx) throw new Error("useChamados precisa estar dentro de <ChamadosProvider>");
  return ctx;
}
