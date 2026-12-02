import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ORDEM_STATUS, PRIORIDADE, STATUS } from "../types";

const TODOS = "todos";

function Filtro({ valor, aoMudar, placeholder, opcoes, className = "w-full sm:w-44" }) {
  return (
    <Select value={valor || TODOS} onValueChange={(v) => aoMudar(v === TODOS ? "" : v)}>
      <SelectTrigger className={className} aria-label={placeholder}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={TODOS}>{placeholder}</SelectItem>
        {opcoes.map((o) => (
          <SelectItem key={o.valor} value={o.valor}>{o.rotulo}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function FiltrosChamados({ filtros, aoMudar, clientes, mostrarCliente }) {
  const ativos = Object.entries(filtros).some(([k, v]) => k !== "visao" && v);
  const set = (campo) => (valor) => aoMudar({ [campo]: valor });

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
      <div className="relative w-full sm:w-72">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={filtros.busca}
          onChange={(e) => aoMudar({ busca: e.target.value })}
          placeholder="Código, título ou solicitante"
          className="pl-9"
          aria-label="Filtrar por texto"
        />
      </div>
      <Filtro
        valor={filtros.status}
        aoMudar={set("status")}
        placeholder="Todos os status"
        opcoes={ORDEM_STATUS.map((s) => ({ valor: s, rotulo: STATUS[s].label }))}
      />
      <Filtro
        valor={filtros.prioridade}
        aoMudar={set("prioridade")}
        placeholder="Todas as prioridades"
        opcoes={Object.entries(PRIORIDADE).map(([v, p]) => ({ valor: v, rotulo: p.label }))}
      />
      <Filtro
        valor={filtros.sla}
        aoMudar={set("sla")}
        placeholder="Qualquer SLA"
        opcoes={[
          { valor: "estourado", rotulo: "SLA estourado" },
          { valor: "em_risco", rotulo: "SLA em risco" },
          { valor: "no_prazo", rotulo: "No prazo" },
        ]}
      />
      {mostrarCliente && (
        <Filtro
          valor={filtros.cliente}
          aoMudar={set("cliente")}
          placeholder="Todos os clientes"
          opcoes={clientes.map((c) => ({ valor: c, rotulo: c }))}
        />
      )}
      {ativos && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => aoMudar({ busca: "", status: "", prioridade: "", sla: "", cliente: "" })}
        >
          <X /> Limpar
        </Button>
      )}
    </div>
  );
}
