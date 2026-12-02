import "@fontsource-variable/inter";
import { useEffect, useState } from "react";
import { AnimatedFlame } from "../components/login/AnimatedFlame";
import { LoginForm } from "../components/login/LoginForm";
import { TechBackground } from "../components/login/TechBackground";
import { useMovimentoReduzido } from "../components/login/useMovimentoReduzido";
import "../components/login/login.css";

const LARGURA = 1536;
const ALTURA = 864;

// Ícones dos benefícios com degradê laranja → amarelo
function IconeGradiente({ children }) {
  return (
    <svg viewBox="0 0 24 24" className="size-[32px]" aria-hidden="true">
      <defs>
        <linearGradient id="ctl-ic" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#E60023" />
          <stop offset="55%" stopColor="#FF5500" />
          <stop offset="100%" stopColor="#FFD166" />
        </linearGradient>
      </defs>
      {children}
    </svg>
  );
}

const BENEFICIOS = [
  { linhas: ["Chamados", "centralizados"], icone: <path fill="url(#ctl-ic)" d="M13.5 1.5 4 13.6h6.2L9 22.5l10-13h-6.4l.9-8Z" /> },
  {
    linhas: ["SLA e prazos", "em tempo real"],
    icone: (
      <g fill="url(#ctl-ic)">
        <rect x="3" y="13" width="4.5" height="8" rx="1" />
        <rect x="9.75" y="9" width="4.5" height="12" rx="1" />
        <rect x="16.5" y="4" width="4.5" height="17" rx="1" />
      </g>
    ),
  },
  {
    linhas: ["Base de", "conhecimento"],
    icone: (
      <g fill="none" stroke="url(#ctl-ic)" strokeWidth="2.2" strokeLinejoin="round">
        <path d="M12 3 21 7.6 12 12.2 3 7.6Z" />
        <path d="m3 12 9 4.6 9-4.6" />
        <path d="m3 16.4 9 4.6 9-4.6" />
      </g>
    ),
  },
];

function Logo({ className, style }) {
  return (
    <div className={`flex items-center gap-3 ${className ?? ""}`} style={style}>
      <img src="/brand/chamatech-icone.png" alt="" className="h-[76px] w-auto" />
      <span className="text-[52px] leading-none font-extrabold tracking-[-1.6px] text-white">
        Chama<span className="ctl-degrade-texto">Tech</span>
      </span>
    </div>
  );
}

function Beneficio({ b }) {
  return (
    <li className="flex items-center gap-4">
      <span className="ctl-beneficio-icone flex shrink-0 items-center justify-center">
        <IconeGradiente>{b.icone}</IconeGradiente>
      </span>
      <span className="text-[16px] leading-[1.3] font-medium text-[#ece4e1]">
        {b.linhas[0]}
        <br />
        {b.linhas[1]}
      </span>
    </li>
  );
}

function useEscala() {
  const calcular = () => ({
    escala: Math.min(window.innerWidth / LARGURA, window.innerHeight / ALTURA),
    mobile: window.innerWidth < 900 || window.innerWidth / window.innerHeight < 1.15,
  });
  const [estado, setEstado] = useState(calcular);
  useEffect(() => {
    const aoMudar = () => setEstado(calcular());
    window.addEventListener("resize", aoMudar);
    return () => window.removeEventListener("resize", aoMudar);
  }, []);
  return estado;
}

export default function LoginPage() {
  const reduzido = useMovimentoReduzido();
  const { escala, mobile } = useEscala();

  if (mobile) {
    return (
      <div className="ctl-pagina relative min-h-dvh overflow-x-hidden">
        <TechBackground brasas={false} />
        <div className="relative flex flex-col items-center px-5 pt-7 pb-10">
          <Logo className="ctl-entrar origin-center scale-[0.62]" />
          <AnimatedFlame animar={!reduzido} className="ctl-entrar -mt-2 w-[270px] max-w-full" />
          <h2 className="ctl-titulo mt-2 text-center !text-[34px]">
            Acenda uma nova experiência em <span className="ctl-degrade-texto">suporte.</span>
          </h2>
          <p className="ctl-subtitulo mt-3 mb-8 text-center !text-[17px]">Conecte pessoas, simplifique chamados e transforme o atendimento.</p>
          <LoginForm mobile />
        </div>
      </div>
    );
  }

  // Desktop: palco 1536×864 (resolução da referência) escalado para caber na tela.
  return (
    <div className="ctl-pagina relative h-dvh overflow-hidden">
      <TechBackground brasas={!reduzido} />
      <div className="ctl-palco" style={{ transform: `translate(-50%, -50%) scale(${escala})` }}>
        <Logo className="ctl-entrar absolute" style={{ left: 84, top: 30 }} />

        <AnimatedFlame
          animar={!reduzido}
          className="ctl-entrar absolute"
          style={{ left: 232, top: 112, width: 540, filter: "drop-shadow(0 0 32px rgba(255,80,0,0.45))" }}
        />

        <h2 className="ctl-titulo ctl-entrar absolute" style={{ left: 157, top: 523 }}>
          Acenda uma nova
          <br />
          experiência em <span className="ctl-degrade-texto">suporte.</span>
        </h2>
        <p className="ctl-subtitulo ctl-entrar absolute" style={{ left: 157, top: 635 }}>
          Conecte pessoas, simplifique chamados
          <br />e transforme o atendimento.
        </p>

        <ul className="ctl-entrar absolute flex" style={{ left: 135, top: 708, gap: 36 }}>
          {BENEFICIOS.map((b) => <Beneficio key={b.linhas[0]} b={b} />)}
        </ul>

        <div className="absolute" style={{ left: 908, top: 78 }}>
          <LoginForm />
        </div>
      </div>
    </div>
  );
}
