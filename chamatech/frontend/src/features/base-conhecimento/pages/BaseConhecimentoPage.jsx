import { BookOpen, ChevronDown, MessageSquarePlus, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { PageHeader } from "@/components/layout/PageHeader";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/features/auth/context/useAuth";
import { cn } from "@/lib/utils";
import { faqApi } from "../api/faq";
import { SugestoesIA } from "../components/SugestoesIA";

function Conteudo() {
  const { usuario } = useAuth();
  const [artigos, setArtigos] = useState([]);
  const [busca, setBusca] = useState("");
  const [categoria, setCategoria] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    faqApi
      .listar()
      .then(setArtigos)
      .catch((e) => setErro(e.message || "Não foi possível carregar os artigos."))
      .finally(() => setCarregando(false));
  }, []);

  const categorias = useMemo(() => [...new Set(artigos.map((a) => a.categoria))].sort(), [artigos]);

  const filtrados = useMemo(() => {
    const t = busca.trim().toLowerCase();
    return artigos.filter(
      (a) =>
        (!t || a.pergunta.toLowerCase().includes(t) || a.resposta.toLowerCase().includes(t)) &&
        (!categoria || a.categoria === categoria)
    );
  }, [artigos, busca, categoria]);

  return (
    <>
      <div className="relative mb-4 max-w-xl">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Busque por uma dúvida (ex.: senha, chamado, prazo)" className="h-11 pl-9" />
      </div>
      <div className="mb-6 flex flex-wrap gap-2">
        {["", ...categorias].map((c) => (
          <button
            key={c || "todas"}
            onClick={() => setCategoria(c)}
            className={cn(
              "cursor-pointer rounded-full border px-3 py-1 text-sm transition-colors hover:bg-accent",
              categoria === c && "border-primary bg-primary text-primary-foreground hover:bg-primary-dark"
            )}
          >
            {c || "Todas"}
          </button>
        ))}
      </div>

      {erro && <Alert variant="destructive" className="mb-4"><AlertDescription>{erro}</AlertDescription></Alert>}

      {carregando ? (
        <div className="space-y-3">{[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-16 rounded-xl" />)}</div>
      ) : filtrados.length === 0 ? (
        <Card><CardContent className="py-12 text-center text-muted-foreground">
          <BookOpen className="mx-auto mb-2 size-6 opacity-50" />
          Nenhum artigo encontrado. Tente outra palavra ou outra categoria.
        </CardContent></Card>
      ) : (
        <div className="space-y-3">
          {filtrados.map((a) => (
            <details key={a.id} className="group vidro rounded-2xl border border-white/60 dark:border-white/10 open:shadow-md">
              <summary className="flex cursor-pointer list-none items-center gap-3 p-4 [&::-webkit-details-marker]:hidden">
                <span className="rounded-md bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground">{a.categoria}</span>
                <span className="flex-1 font-medium">{a.pergunta}</span>
                <ChevronDown className="size-4 text-muted-foreground transition-transform group-open:rotate-180" />
              </summary>
              <p className="border-t px-4 py-4 text-sm leading-relaxed text-muted-foreground">{a.resposta}</p>
            </details>
          ))}
        </div>
      )}

      <Card className="mt-8 border-primary/30 bg-secondary/30">
        <CardContent className="flex flex-col items-start gap-4 py-5 sm:flex-row sm:items-center">
          <MessageSquarePlus className="size-8 text-primary" />
          <div className="flex-1">
            <p className="font-semibold">Não encontrou o que procurava?</p>
            <p className="text-sm text-muted-foreground">Abra um chamado e a equipe de suporte responde por lá.</p>
          </div>
          <Button asChild><Link to={usuario ? "/novo-chamado" : "/"}>{usuario ? "Abrir chamado" : "Entrar para abrir chamado"}</Link></Button>
        </CardContent>
      </Card>
    </>
  );
}

function BaseInterna() {
  const { usuario } = useAuth();
  const [params, setParams] = useSearchParams();
  const [versao, setVersao] = useState(0);
  const aba = params.get("aba") || "artigos";
  const cabecalho = <PageHeader titulo="Base de conhecimento" descricao="Respostas para as dúvidas mais comuns. O Chama.AI sugere artigos novos quando falta resposta." />;
  if (usuario?.perfil !== "atendente") return <>{cabecalho}<Conteudo /></>;
  return (
    <>
      {cabecalho}
      <Tabs value={aba} onValueChange={(v) => setParams(v === "artigos" ? {} : { aba: v }, { replace: true })}>
        <TabsList className="mb-2">
          <TabsTrigger value="artigos">Artigos</TabsTrigger>
          <TabsTrigger value="sugestoes">Sugestões do Chama.AI</TabsTrigger>
        </TabsList>
        <TabsContent value="artigos"><Conteudo key={versao} /></TabsContent>
        <TabsContent value="sugestoes"><SugestoesIA aoPublicado={() => setVersao((v) => v + 1)} /></TabsContent>
      </Tabs>
    </>
  );
}

// Dentro do app (logado) usa o layout padrão; fora dele, uma página pública simples.
export default function BaseConhecimentoPage({ publica = false }) {
  if (!publica) return <BaseInterna />;
  return (
    <div className="min-h-full">
      <header className="vidro border-b border-white/60">
        <div className="mx-auto flex h-16 max-w-4xl items-center gap-3 px-4">
          <Link to="/"><img src="/brand/chamatech-logo.png" alt="ChamaTech" className="h-9" /></Link>
          <div className="ml-auto flex gap-2">
            <Button asChild variant="ghost" size="sm"><Link to="/">Entrar</Link></Button>
            <Button asChild size="sm"><Link to="/cadastro">Criar conta</Link></Button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-4 py-10">
        <PageHeader titulo="Central de ajuda" descricao="Respostas para as dúvidas mais comuns sobre o ChamaTech." />
        <Conteudo />
      </main>
    </div>
  );
}
