import { PlugZap } from "lucide-react";
import { cn } from "@/lib/utils";

// Marca um recurso cuja interface está pronta, mas que depende de um endpoint
// que a API ainda não tem. Nada é salvo fora da API.
export function RequerApi({ recurso, endpoint, className, compacto = false }) {
  return (
    <div
      className={cn(
        "flex items-start gap-3 rounded-lg border border-dashed bg-muted/40 p-4 text-sm text-muted-foreground",
        compacto && "p-3 text-xs",
        className
      )}
    >
      <PlugZap className="mt-0.5 size-4 shrink-0 text-primary" />
      <div>
        <p className="font-medium text-foreground">{recurso} — requer API</p>
        <p>
          A tela está pronta, mas a API ainda não oferece esse dado
          {endpoint && (
            <>
              {" "}(sugestão: <code className="rounded bg-muted px-1 py-0.5 text-[11px]">{endpoint}</code>)
            </>
          )}
          .
        </p>
      </div>
    </div>
  );
}
