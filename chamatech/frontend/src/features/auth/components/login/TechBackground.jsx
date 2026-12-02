// Fundo da página de login: preto profundo, iluminação avermelhada e ondas de energia
// (canto superior, lateral esquerda, centro inferior e extremidade direita), com brasas.
const BRASAS = [
  [21, 22, 9, 0], [27, 40, 11, 2], [44, 18, 10, 4], [47, 46, 12, 1], [17, 63, 9, 3],
  [38, 70, 13, 5], [50, 30, 10, 6], [12, 30, 12, 2.5], [56, 58, 11, 1.5], [33, 12, 9, 7],
];

function Glow({ id, desvio }) {
  return (
    <filter id={id} x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation={desvio} />
    </filter>
  );
}

export function TechBackground({ brasas = true }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <svg className="absolute inset-0 size-full" viewBox="0 0 1672 941" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id="ctb-luz-esq" cx="0" cy="0.45" r="0.5">
            <stop offset="0%" stopColor="#E60023" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#650907" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="ctb-luz-centro" cx="0.33" cy="0.5" r="0.32">
            <stop offset="0%" stopColor="#650907" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#130708" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="ctb-luz-dir" cx="1" cy="0.8" r="0.35">
            <stop offset="0%" stopColor="#E60023" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#650907" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="ctb-faixa" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#E60023" />
            <stop offset="45%" stopColor="#FF5500" />
            <stop offset="100%" stopColor="#FF9500" />
          </linearGradient>
          <linearGradient id="ctb-faixa-inv" x1="1" y1="0" x2="0" y2="0">
            <stop offset="0%" stopColor="#E60023" />
            <stop offset="55%" stopColor="#FF5500" />
            <stop offset="100%" stopColor="#FF9500" stopOpacity="0.2" />
          </linearGradient>
          <linearGradient id="ctb-sombra" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1c1012" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#0b0607" stopOpacity="0.2" />
          </linearGradient>
          <Glow id="ctb-blur-g" desvio="26" />
          <Glow id="ctb-blur-m" desvio="9" />
          <Glow id="ctb-blur-p" desvio="2.5" />
        </defs>

        <rect width="1672" height="941" fill="#080506" />
        <rect width="1672" height="941" fill="url(#ctb-luz-centro)" />
        <rect width="1672" height="941" fill="url(#ctb-luz-esq)" className="ctl-pulso" />
        <rect width="1672" height="941" fill="url(#ctb-luz-dir)" />

        {/* volume escuro (onda grande atrás da chama e do card) */}
        <g className="ctl-onda2">
          <path d="M560 941 C 640 760 700 560 760 360 C 810 190 880 80 1000 0 L 1672 0 L 1672 941 Z" fill="#0f0809" opacity="0.85" />
          <path d="M640 0 C 720 120 760 220 900 250 C 760 300 700 200 640 0 Z" fill="url(#ctb-sombra)" opacity="0.5" />
        </g>

        {/* lateral esquerda: faixa vermelha subindo até o topo */}
        <g className="ctl-onda">
          <path d="M0 230 C 160 260 300 230 420 150 C 500 95 560 40 610 0 L 0 0 Z" fill="#120809" opacity="0.95" />
          <path d="M0 330 C 160 300 330 240 480 140 C 560 88 640 40 710 0 L 760 0 C 640 90 520 190 400 280 C 270 380 140 470 0 560 Z" fill="url(#ctb-faixa)" opacity="0.42" filter="url(#ctb-blur-g)" />
          <path d="M0 360 C 170 322 330 255 470 160 C 560 98 640 44 712 0" fill="none" stroke="url(#ctb-faixa)" strokeWidth="90" opacity="0.55" filter="url(#ctb-blur-g)" />
          <path d="M0 362 C 170 324 331 257 471 162 C 561 100 641 46 713 0" fill="none" stroke="url(#ctb-faixa)" strokeWidth="16" opacity="0.95" filter="url(#ctb-blur-m)" />
          <path d="M0 364 C 171 326 332 259 472 164 C 562 102 642 48 714 0" fill="none" stroke="#FFA24A" strokeWidth="2.2" opacity="0.95" />
          <path d="M0 364 C 171 326 332 259 472 164 C 562 102 642 48 714 0" fill="none" stroke="#FFE3A8" strokeWidth="3.5" strokeLinecap="round" className="ctl-fluxo" style={{ "--f": "14s" }} filter="url(#ctb-blur-p)" />
          <path d="M0 520 C 150 470 280 400 380 320" fill="none" stroke="#E60023" strokeWidth="12" opacity="0.4" filter="url(#ctb-blur-m)" />
        </g>

        {/* canto superior */}
        <g className="ctl-onda2">
          <path d="M660 0 C 740 80 860 90 980 0" fill="none" stroke="url(#ctb-faixa-inv)" strokeWidth="60" opacity="0.55" filter="url(#ctb-blur-g)" />
          <path d="M690 0 C 770 58 870 64 985 0" fill="none" stroke="#FF5500" strokeWidth="6" opacity="0.9" filter="url(#ctb-blur-m)" />
          <path d="M700 0 C 775 52 872 58 988 0" fill="none" stroke="#FF9A3C" strokeWidth="1.6" opacity="0.9" />
          <path d="M700 0 C 775 52 872 58 988 0" fill="none" stroke="#FFE3A8" strokeWidth="3.5" strokeLinecap="round" className="ctl-fluxo" style={{ "--f": "17s" }} filter="url(#ctb-blur-p)" />
          <path d="M690 270 C 780 210 860 120 940 30" fill="none" stroke="#3a2a2c" strokeWidth="1.5" opacity="0.6" />
        </g>

        {/* centro inferior */}
        <g className="ctl-onda">
          <path d="M360 941 C 560 895 770 852 1010 816 C 1110 800 1190 786 1260 748 L 1300 941 Z" fill="url(#ctb-faixa)" opacity="0.28" filter="url(#ctb-blur-g)" />
          <path d="M420 941 C 600 892 790 852 1010 818 C 1110 802 1180 790 1250 755" fill="none" stroke="url(#ctb-faixa)" strokeWidth="70" opacity="0.5" filter="url(#ctb-blur-g)" />
          <path d="M430 941 C 608 893 795 853 1012 819 C 1112 803 1182 790 1252 756" fill="none" stroke="url(#ctb-faixa)" strokeWidth="14" opacity="0.95" filter="url(#ctb-blur-m)" />
          <path d="M432 941 C 610 894 797 854 1014 820 C 1114 804 1184 791 1254 757" fill="none" stroke="#FFC070" strokeWidth="2" opacity="0.95" />
          <path d="M432 941 C 610 894 797 854 1014 820 C 1114 804 1184 791 1254 757" fill="none" stroke="#FFE3A8" strokeWidth="3.5" strokeLinecap="round" className="ctl-fluxo" style={{ "--f": "20s" }} filter="url(#ctb-blur-p)" />
        </g>

        {/* extremidade direita */}
        <g className="ctl-onda2">
          <path d="M1672 300 C 1590 440 1570 620 1640 780 L 1672 820 Z" fill="#E60023" opacity="0.5" filter="url(#ctb-blur-g)" />
          <path d="M1672 380 C 1630 520 1575 690 1450 770 C 1350 830 1250 870 1120 941" fill="none" stroke="url(#ctb-faixa-inv)" strokeWidth="70" opacity="0.5" filter="url(#ctb-blur-g)" />
          <path d="M1672 385 C 1632 525 1578 694 1452 774 C 1352 834 1252 874 1124 941" fill="none" stroke="#FF5500" strokeWidth="10" opacity="0.85" filter="url(#ctb-blur-m)" />
          <path d="M1672 387 C 1633 527 1579 696 1453 776 C 1353 836 1253 876 1125 941" fill="none" stroke="#FFA24A" strokeWidth="1.8" opacity="0.9" />
          <path d="M1672 387 C 1633 527 1579 696 1453 776 C 1353 836 1253 876 1125 941" fill="none" stroke="#FFE3A8" strokeWidth="3.5" strokeLinecap="round" className="ctl-fluxo" style={{ "--f": "23s" }} filter="url(#ctb-blur-p)" />
          <path d="M1672 600 C 1640 680 1600 760 1540 941 L 1672 941 Z" fill="#650907" opacity="0.7" />
        </g>
      </svg>

      {brasas &&
        BRASAS.map(([x, y, d, a], i) => (
          <span
            key={i}
            className="ctl-brasa absolute size-[3px] rounded-full bg-[#FF9500]"
            style={{ left: `${x}%`, top: `${y}%`, "--d": `${d}s`, "--a": `${a}s`, boxShadow: "0 0 8px 1px #FF5500" }}
          />
        ))}
    </div>
  );
}
