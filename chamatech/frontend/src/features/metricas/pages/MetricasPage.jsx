import { Activity, ExternalLink, Gauge } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const HOST = window.location.hostname;
const GRAFANA = `http://${HOST}:3000`;
const PROMETHEUS = `http://${HOST}:9090`;

export default function MetricasPage() {
  return (
    <>
      <PageHeader
        titulo="Métricas da plataforma"
        descricao="Observabilidade do ChamaTech (Prometheus + Grafana do docker-compose)."
        acoes={
          <>
            <Button asChild variant="outline"><a href={PROMETHEUS} target="_blank" rel="noreferrer"><Activity /> Prometheus <ExternalLink className="size-3" /></a></Button>
            <Button asChild><a href={GRAFANA} target="_blank" rel="noreferrer"><Gauge /> Abrir Grafana <ExternalLink className="size-3" /></a></Button>
          </>
        }
      />
      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle>Grafana</CardTitle>
          <CardDescription>
            Se o painel não aparecer aqui, o Grafana está bloqueando a exibição em iframe (variável GF_SECURITY_ALLOW_EMBEDDING=true). Use o botão “Abrir Grafana”.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <iframe title="Grafana" src={`${GRAFANA}/dashboards?kiosk`} className="h-[70vh] w-full border-0 bg-white" />
        </CardContent>
      </Card>
    </>
  );
}
