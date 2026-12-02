import { ChevronDown, FilePenLine, Send, Sparkles, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api";
import { useRecurso } from "@/lib/useRecurso";

function Rascunho({ s, aoPublicar, aoDescartar }) {
  const [d, setD] = useState({ pergunta: s.pergunta, categoria: s.categoria, resposta: s.resposta });
  return (
    <Card>
      <CardContent className="space-y-3 pt-5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary"><Sparkles /> {s.origem === "claude" ? "Gerado com pesquisa (Claude)" : "Modo demo"}</Badge>
          <span className="text-xs text-muted-foreground">Revise antes de publicar</span>
        </div>
        <div className="grid gap-2 sm:grid-cols-[1fr_200px]">
          <Input value={d.pergunta} onChange={(e) => setD({ ...d, pergunta: e.target.value })} aria-label="Pergunta" className="font-medium" />
          <Input value={d.categoria} onChange={(e) => setD({ ...d, categoria: e.target.value })} aria-label="Categoria" />
        </div>
        <Textarea value={d.resposta} onChange={(e) => setD({ ...d, resposta: e.target.value })} rows={7} aria-label="Resposta" />
        {s.fontes && <p className="text-xs break-all text-muted-foreground">Fontes: {s.fontes.split("\n").join(" · ")}</p>}
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={aoDescartar}><Trash2 /> Descartar</Button>
          <Button onClick={() => aoPublicar(d)}><Send /> Publicar na base</Button>
        </div>
      </CardContent>
    </Card>
  );
}

// Rascunhos criados pelo Chama.AI quando a base não tinha a resposta.
export function SugestoesIA({ aoPublicado }) {
  const { itens, recarregar, remover } = useRecurso("/faq/sugestoes");
  const [duvida, setDuvida] = useState("");
  const [gerando, setGerando] = useState(false);
  const [prompt, setPrompt] = useState("");

  useEffect(() => {
    api("/ia/status").then((s) => setPrompt(s.prompt_artigo)).catch(() => {});
  }, []);

  async function gerar(e) {
    e.preventDefault();
    setGerando(true);
    try {
      await api("/faq/sugestoes", { metodo: "POST", corpo: { pergunta: duvida } });
      setDuvida("");
      await recarregar();
      toast.success("Rascunho gerado");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setGerando(false);
    }
  }

  async function publicar(id, dados) {
    try {
      await api(`/faq/sugestoes/${id}/publicar`, { metodo: "POST", corpo: dados });
      toast.success("Artigo publicado na base de conhecimento");
      await recarregar();
      aoPublicado?.();
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><FilePenLine className="size-4" /> Nova dúvida para a base</CardTitle>
          <CardDescription>O Chama.AI usa o prompt padrão para pesquisar e escrever o rascunho. Você só adiciona a dúvida.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <form onSubmit={gerar} className="flex gap-2">
            <Input value={duvida} onChange={(e) => setDuvida(e.target.value)} placeholder="Ex.: Como configurar a VPN no celular?" minLength={5} required />
            <Button type="submit" disabled={gerando}><Sparkles /> {gerando ? "Gerando…" : "Gerar artigo"}</Button>
          </form>
          {prompt && (
            <details className="group rounded-lg border bg-white/40 dark:bg-white/5">
              <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-2 text-sm font-medium [&::-webkit-details-marker]:hidden">
                Ver prompt padrão <ChevronDown className="ml-auto size-4 transition-transform group-open:rotate-180" />
              </summary>
              <pre className="overflow-x-auto border-t px-3 py-2 text-xs whitespace-pre-wrap text-muted-foreground">{prompt}</pre>
            </details>
          )}
        </CardContent>
      </Card>
      {itens.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted-foreground">Nenhum rascunho esperando revisão.</p>
      ) : (
        itens.map((s) => <Rascunho key={s.id} s={s} aoPublicar={(d) => publicar(s.id, d)} aoDescartar={() => remover(s.id, "Rascunho descartado")} />)
      )}
    </div>
  );
}
