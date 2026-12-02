import { BellRing, Sparkles } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { USAR_MOCK } from "@/config";
import { PRECISA_BACKEND } from "@/lib/api";
import { Conversa } from "../components/Conversa";
import { LembretesPainel } from "../components/LembretesPainel";

export default function AssistentePage() {
  const notificacoes = typeof Notification !== "undefined" ? Notification.permission : "unsupported";
  return (
    <>
      <PageHeader
        titulo={<span className="flex items-center gap-3"><img src="/brand/chamaai-pet.png" alt="" className="size-12 animate-flutuar object-contain" /> Chama<span className="-ml-3 text-primary">.ai</span></span>}
        descricao="Lembretes, chamados, fila organizada e respostas da base de conhecimento — é só pedir."
        acoes={
          notificacoes === "default" && (
            <Button variant="outline" onClick={() => Notification.requestPermission()}><BellRing /> Ativar avisos do navegador</Button>
          )
        }
      />
      {USAR_MOCK && <Alert variant="info" className="mb-4"><Sparkles /><AlertDescription>{PRECISA_BACKEND}</AlertDescription></Alert>}
      <div className="grid items-start gap-4 lg:grid-cols-3">
        <Card className="flex h-[calc(100vh-14rem)] min-h-[480px] flex-col overflow-hidden lg:col-span-2">
          <Conversa className="flex-1" />
        </Card>
        <LembretesPainel />
      </div>
    </>
  );
}
