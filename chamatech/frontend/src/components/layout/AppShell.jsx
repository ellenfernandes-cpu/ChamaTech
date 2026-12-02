import { Suspense, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ChamaAIWidget } from "@/features/chama-ai/components/ChamaAIWidget";
import { ChamaAIProvider } from "@/features/chama-ai/hooks/ChamaAIProvider";
import { ChamadosProvider } from "@/features/chamados/hooks/ChamadosProvider";
import { cn } from "@/lib/utils";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";

const CHAVE_RECOLHIDA = "chamatech_sidebar_recolhida";

// Estrutura das telas logadas: sidebar recolhível + header + conteúdo.
export function AppShell({ children }) {
  const [recolhida, setRecolhida] = useState(() => localStorage.getItem(CHAVE_RECOLHIDA) === "1");
  const [abertaMobile, setAbertaMobile] = useState(false);

  function alternar() {
    setRecolhida((r) => {
      localStorage.setItem(CHAVE_RECOLHIDA, r ? "0" : "1");
      return !r;
    });
  }

  return (
    <ChamadosProvider>
      <ChamaAIProvider>
      <TooltipProvider>
        <div className="min-h-full">
          <Sidebar
            recolhida={recolhida}
            aoAlternar={alternar}
            aberta={abertaMobile}
            aoFechar={() => setAbertaMobile(false)}
          />
          <div className={cn("flex min-h-full flex-col transition-[padding] duration-200", recolhida ? "lg:pl-16" : "lg:pl-64", "print:pl-0")}>
            <Header aoAbrirMenu={() => setAbertaMobile(true)} />
            <main className="mx-auto w-full max-w-[1400px] flex-1 p-4 lg:p-6">
              <Suspense fallback={<Skeleton className="h-64 w-full rounded-xl" />}>{children}</Suspense>
            </main>
          </div>
        </div>
        <ChamaAIWidget />
      </TooltipProvider>
      </ChamaAIProvider>
    </ChamadosProvider>
  );
}
