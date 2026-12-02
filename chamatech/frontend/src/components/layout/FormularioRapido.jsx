import { Plus, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

/**
 * Formulário simples gerado a partir de uma lista de campos.
 * campos: [{ nome, rotulo, tipo: "text"|"number"|"date"|"datetime-local"|"textarea"|"select", opcoes, obrigatorio, largura }]
 */
export function FormularioRapido({ titulo = "Novo", campos, aoSalvar, rotuloBotao = "Salvar" }) {
  const [aberto, setAberto] = useState(false);
  const [valores, setValores] = useState({});
  const [salvando, setSalvando] = useState(false);

  async function salvar(e) {
    e.preventDefault();
    setSalvando(true);
    try {
      const dados = { ...valores };
      for (const c of campos) {
        if (c.tipo?.startsWith("date") && dados[c.nome]) dados[c.nome] = new Date(dados[c.nome]).toISOString();
        if (c.tipo === "number" && dados[c.nome] !== undefined) dados[c.nome] = Number(dados[c.nome]);
      }
      await aoSalvar(dados);
      setValores({});
      setAberto(false);
    } catch {
      /* toast já mostrado */
    } finally {
      setSalvando(false);
    }
  }

  if (!aberto) {
    return <Button onClick={() => setAberto(true)}><Plus /> {titulo}</Button>;
  }

  return (
    <Card className="animate-surgir mb-4 w-full">
      <CardContent className="pt-5">
        <form onSubmit={salvar} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {campos.map((c) => (
            <div key={c.nome} className={c.largura === "total" ? "space-y-1.5 sm:col-span-2 lg:col-span-4" : "space-y-1.5"}>
              <Label htmlFor={c.nome}>{c.rotulo}{c.obrigatorio && " *"}</Label>
              {c.tipo === "textarea" ? (
                <Textarea id={c.nome} rows={3} value={valores[c.nome] ?? ""} onChange={(e) => setValores({ ...valores, [c.nome]: e.target.value })} required={c.obrigatorio} />
              ) : c.tipo === "select" ? (
                <select id={c.nome} value={valores[c.nome] ?? c.opcoes[0].valor} onChange={(e) => setValores({ ...valores, [c.nome]: e.target.value })} className="h-9 w-full rounded-md border border-input bg-card px-3 text-sm">
                  {c.opcoes.map((o) => <option key={o.valor} value={o.valor}>{o.rotulo}</option>)}
                </select>
              ) : (
                <Input id={c.nome} type={c.tipo ?? "text"} value={valores[c.nome] ?? ""} onChange={(e) => setValores({ ...valores, [c.nome]: e.target.value })} required={c.obrigatorio} />
              )}
            </div>
          ))}
          <div className="flex items-end justify-end gap-2 sm:col-span-2 lg:col-span-4">
            <Button type="button" variant="ghost" onClick={() => setAberto(false)}><X /> Cancelar</Button>
            <Button type="submit" disabled={salvando}>{salvando ? "Salvando…" : rotuloBotao}</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
