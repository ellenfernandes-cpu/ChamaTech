import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { Skeleton } from "@/components/ui/skeleton";
import { Toaster } from "@/components/ui/sonner";
import { useAuth } from "@/features/auth/context/useAuth";

// Cada tela vira um arquivo separado no build (carrega sob demanda).
const CadastroPage = lazy(() => import("@/features/auth/pages/CadastroPage"));
const LoginPage = lazy(() => import("@/features/auth/pages/LoginPage"));
const BaseConhecimentoPage = lazy(() => import("@/features/base-conhecimento/pages/BaseConhecimentoPage"));
const DetalheChamadoPage = lazy(() => import("@/features/chamados/pages/DetalheChamadoPage"));
const FilaChamadosPage = lazy(() => import("@/features/chamados/pages/FilaChamadosPage"));
const NovoChamadoPage = lazy(() => import("@/features/chamados/pages/NovoChamadoPage"));
const ClienteFichaPage = lazy(() => import("@/features/clientes/pages/ClienteFichaPage"));
const ClientesPage = lazy(() => import("@/features/clientes/pages/ClientesPage"));
const DashboardPage = lazy(() => import("@/features/dashboard/pages/DashboardPage"));
const AssistentePage = lazy(() => import("@/features/chama-ai/pages/AssistentePage"));
const RelatoriosPage = lazy(() => import("@/features/relatorios/pages/RelatoriosPage"));
const AgendaPage = lazy(() => import("@/features/agenda/pages/AgendaPage"));
const ImplantacoesPage = lazy(() => import("@/features/implantacoes/pages/ImplantacoesPage"));
const TreinamentosPage = lazy(() => import("@/features/treinamentos/pages/TreinamentosPage"));
const AcessoPage = lazy(() => import("@/features/acesso/pages/AcessoPage"));
const MetricasPage = lazy(() => import("@/features/metricas/pages/MetricasPage"));
const PerfilPage = lazy(() => import("@/features/perfil/pages/PerfilPage"));

// Rotas logadas compartilham o AppShell (sidebar + header).
function RotaProtegida({ children, perfis }) {
  const { usuario } = useAuth();
  if (!usuario) return <Navigate to="/" replace />;
  if (perfis && !perfis.includes(usuario.perfil)) return <Navigate to="/dashboard" replace />;
  return <AppShell>{children}</AppShell>;
}

function Ajuda() {
  const { usuario } = useAuth();
  return usuario ? (
    <AppShell><BaseConhecimentoPage /></AppShell>
  ) : (
    <BaseConhecimentoPage publica />
  );
}

export default function App() {
  const { usuario } = useAuth();
  const ATENDENTE = ["atendente"];

  return (
    <>
      <Suspense fallback={<div className="p-6"><Skeleton className="h-64 w-full rounded-xl" /></div>}>
      <Routes>
        {/* Rotas existentes (mesmos caminhos de antes) */}
        <Route path="/" element={usuario ? <Navigate to="/dashboard" replace /> : <LoginPage />} />
        <Route path="/cadastro" element={usuario ? <Navigate to="/dashboard" replace /> : <CadastroPage />} />
        <Route path="/ajuda" element={<Ajuda />} />
        <Route path="/dashboard" element={<RotaProtegida><DashboardPage /></RotaProtegida>} />
        <Route path="/chamados" element={<RotaProtegida><FilaChamadosPage /></RotaProtegida>} />
        <Route path="/novo-chamado" element={<RotaProtegida><NovoChamadoPage /></RotaProtegida>} />
        <Route path="/chamado/:id" element={<RotaProtegida><DetalheChamadoPage /></RotaProtegida>} />
        <Route path="/perfil" element={<RotaProtegida><PerfilPage /></RotaProtegida>} />

        {/* Novas telas da fase 1 */}
        <Route path="/clientes" element={<RotaProtegida perfis={ATENDENTE}><ClientesPage /></RotaProtegida>} />
        <Route path="/clientes/:nome" element={<RotaProtegida perfis={ATENDENTE}><ClienteFichaPage /></RotaProtegida>} />
        <Route path="/base-conhecimento" element={<Navigate to="/ajuda" replace />} />

        {/* Fase 2: Chama.AI e módulos de gestão */}
        <Route path="/assistente-ia" element={<RotaProtegida><AssistentePage /></RotaProtegida>} />
        <Route path="/relatorios" element={<RotaProtegida perfis={ATENDENTE}><RelatoriosPage /></RotaProtegida>} />
        <Route path="/agenda" element={<RotaProtegida perfis={ATENDENTE}><AgendaPage /></RotaProtegida>} />
        <Route path="/implantacoes" element={<RotaProtegida perfis={ATENDENTE}><ImplantacoesPage /></RotaProtegida>} />
        <Route path="/treinamentos" element={<RotaProtegida perfis={ATENDENTE}><TreinamentosPage /></RotaProtegida>} />
        <Route path="/acesso" element={<RotaProtegida perfis={ATENDENTE}><AcessoPage /></RotaProtegida>} />
        <Route path="/metricas" element={<RotaProtegida perfis={ATENDENTE}><MetricasPage /></RotaProtegida>} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </Suspense>
      <Toaster />
    </>
  );
}
