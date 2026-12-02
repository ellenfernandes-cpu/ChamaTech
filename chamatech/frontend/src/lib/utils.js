import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

// Junta classes do Tailwind resolvendo conflitos (padrão do shadcn/ui).
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function iniciais(nome = "") {
  return (
    nome
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((parte) => parte[0].toUpperCase())
      .join("") || "U"
  );
}
