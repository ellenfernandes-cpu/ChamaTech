import { useState } from "react";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

function Dica({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-md border bg-popover px-3 py-2 text-xs shadow-md">
      <p className="mb-1 font-medium">{label}</p>
      {payload.map((p) => (
        <p key={p.dataKey} className="flex items-center gap-2">
          <span className="size-2 rounded-full" style={{ background: p.color }} />
          {p.name}: <strong>{p.value}</strong>
        </p>
      ))}
    </div>
  );
}

export function GraficoSemanal({ dias, semanas }) {
  const [visao, setVisao] = useState("dias");
  const dados = visao === "dias" ? dias : semanas;

  return (
    <Card className="h-full">
      <CardHeader className="flex-row items-start justify-between gap-4 space-y-0">
        <div>
          <CardTitle>Volume de chamados</CardTitle>
          <CardDescription>Abertos x resolvidos {visao === "dias" ? "nos últimos 7 dias" : "nas últimas 8 semanas"}</CardDescription>
        </div>
        <Tabs value={visao} onValueChange={setVisao}>
          <TabsList className="h-8">
            <TabsTrigger value="dias" className="px-2.5 text-xs">7 dias</TabsTrigger>
            <TabsTrigger value="semanas" className="px-2.5 text-xs">8 semanas</TabsTrigger>
          </TabsList>
        </Tabs>
      </CardHeader>
      <CardContent className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={dados} barGap={4} margin={{ left: -20, right: 8, top: 8 }}>
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis dataKey="rotulo" tickLine={false} axisLine={false} fontSize={12} stroke="var(--muted-foreground)" />
            <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={12} stroke="var(--muted-foreground)" />
            <Tooltip content={<Dica />} cursor={{ fill: "var(--muted)", opacity: 0.6 }} />
            <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
            <Bar dataKey="abertos" name="Abertos" fill="var(--status-aberto)" radius={[4, 4, 0, 0]} maxBarSize={28} />
            <Bar dataKey="resolvidos" name="Resolvidos" fill="var(--status-resolvido)" radius={[4, 4, 0, 0]} maxBarSize={28} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
