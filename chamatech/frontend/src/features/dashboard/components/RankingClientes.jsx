import { Link } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function RankingClientes({ clientes }) {
  const top = clientes.slice(0, 5);
  const maior = Math.max(...top.map((c) => c.total), 1);

  return (
    <Card className="h-full">
      <CardHeader className="flex-row items-start justify-between space-y-0">
        <div>
          <CardTitle>Por cliente</CardTitle>
          <CardDescription>Quem mais abriu chamados</CardDescription>
        </div>
        <Link to="/clientes" className="text-sm font-medium text-primary hover:underline">Ver clientes</Link>
      </CardHeader>
      <CardContent>
        {top.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">Sem chamados ainda.</p>
        ) : (
          <ul className="space-y-3.5">
            {top.map((c) => (
              <li key={c.nome}>
                <Link to={`/clientes/${encodeURIComponent(c.nome)}`} className="group block">
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="truncate font-medium group-hover:text-primary">{c.nome}</span>
                    <span className="text-muted-foreground">
                      <strong className="text-foreground">{c.total}</strong> · {c.pendentes} pendentes
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${(c.total / maior) * 100}%` }} />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
