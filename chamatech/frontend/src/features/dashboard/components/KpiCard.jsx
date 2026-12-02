import { Link } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export function KpiCard({ titulo, valor, detalhe, icone: Icone, cor = "var(--primary)", para, carregando }) {
  const conteudo = (
    <Card className={cn("h-full p-5 transition-shadow", para && "hover:shadow-md hover:border-primary/40")}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-muted-foreground">{titulo}</p>
          {carregando ? (
            <Skeleton className="mt-2 h-8 w-16" />
          ) : (
            <p className="mt-1.5 text-3xl font-bold tracking-tight">{valor}</p>
          )}
        </div>
        {Icone && (
          <div
            className="flex size-10 shrink-0 items-center justify-center rounded-lg"
            style={{ background: `color-mix(in srgb, ${cor} 12%, transparent)`, color: cor }}
          >
            <Icone className="size-5" />
          </div>
        )}
      </div>
      {detalhe && <p className="mt-3 text-xs text-muted-foreground">{detalhe}</p>}
    </Card>
  );
  return para ? (
    <Link to={para} className="block rounded-xl outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40">
      {conteudo}
    </Link>
  ) : (
    conteudo
  );
}
