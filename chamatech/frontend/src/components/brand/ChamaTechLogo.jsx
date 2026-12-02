import { cn } from "@/lib/utils";

/**
 * Logo oficial: ícone (chama + balão) + "Chama" + "Tech" em laranja.
 * tema="escuro" deixa o "Chama" branco (fundos escuros); "auto" segue o tema do app.
 */
export function ChamaTechLogo({ tamanho = "md", tema = "auto", slogan = false, somenteIcone = false, className }) {
  const t = { sm: { icone: "h-8", texto: "text-xl" }, md: { icone: "h-10", texto: "text-2xl" }, lg: { icone: "h-14", texto: "text-[2.1rem]" } }[tamanho];
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <img src="/brand/chamatech-icone.png" alt="" className={cn(t.icone, "w-auto shrink-0 object-contain")} />
      {!somenteIcone && (
        <div className="leading-none">
          <span
            className={cn(
              t.texto,
              "font-extrabold tracking-[-0.03em] whitespace-nowrap",
              tema === "escuro" ? "text-white" : "text-foreground"
            )}
          >
            Chama<span className="bg-gradient-to-r from-[#ff7a1a] to-[#ff5500] bg-clip-text text-transparent">Tech</span>
          </span>
          {slogan && (
            <span className={cn("mt-1.5 flex items-center gap-2 text-[0.6rem] font-semibold tracking-[0.28em] uppercase", tema === "escuro" ? "text-white/70" : "text-muted-foreground")}>
              <span className="h-px w-4 bg-[#ff5500]" /> Plataforma de chamados <span className="h-px w-4 bg-[#ff5500]" />
            </span>
          )}
        </div>
      )}
      <span className="sr-only">ChamaTech</span>
    </div>
  );
}
