import { Cell, Pie, PieChart } from "recharts";
import { Link } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ORDEM_STATUS, STATUS } from "@/features/chamados/types";

export function DistribuicaoStatus({ porStatus, total }) {
  const dados = ORDEM_STATUS.map((s) => ({ status: s, nome: STATUS[s].label, valor: porStatus[s] ?? 0, cor: STATUS[s].cor }));
  const vazio = total === 0;

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Por status</CardTitle>
        <CardDescription>{total} chamados no total</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="relative mx-auto h-44 w-44">
          <PieChart width={176} height={176}>
              <Pie
                data={vazio ? [{ valor: 1 }] : dados}
                dataKey="valor"
                innerRadius={52}
                outerRadius={76}
                paddingAngle={vazio ? 0 : 2}
                strokeWidth={0}
                isAnimationActive={false}
              >
                {vazio ? <Cell fill="var(--muted)" /> : dados.map((d) => <Cell key={d.status} fill={d.cor} />)}
              </Pie>
            </PieChart>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-bold">{total}</span>
            <span className="text-xs text-muted-foreground">chamados</span>
          </div>
        </div>
        <ul className="mt-4 space-y-2">
          {dados.map((d) => (
            <li key={d.status}>
              <Link to={`/chamados?status=${d.status}`} className="flex items-center gap-2 rounded px-1 text-sm hover:bg-muted">
                <span className="size-2.5 rounded-full" style={{ background: d.cor }} />
                <span className="flex-1">{d.nome}</span>
                <span className="font-semibold">{d.valor}</span>
              </Link>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
