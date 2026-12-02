import { useEffect, useRef } from "react";

/*
 * Chama animada da ChamaTech — SVG fornecido (chama-tech.svg), convertido para JSX sem
 * alterar desenho, cores, degradês nem animações. Só os ids ganharam o prefixo "ctf-"
 * para não colidirem com outros SVGs. Com "reduzir movimento" ativo, as animações pausam.
 */
export function AnimatedFlame({ animar = true, className, style }) {
  const ref = useRef(null);
  useEffect(() => {
    const svg = ref.current;
    if (!svg?.pauseAnimations) return;
    if (animar) svg.unpauseAnimations();
    else {
      svg.pauseAnimations();
      svg.setCurrentTime?.(1.2);
    }
  }, [animar]);

  return (
    <svg ref={ref} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 310" role="img" aria-label="ChamaTech, chama animada" className={className} style={style}>
<defs>
<linearGradient id="ctf-outer" x1="0" y1="1" x2=".7" y2="0"><stop stopColor="#ffb000"/><stop offset=".35" stopColor="#ff4600"/><stop offset=".72" stopColor="#df1006"/><stop offset="1" stopColor="#ffae26"/></linearGradient>
<linearGradient id="ctf-inner" x1="0" y1="1" x2=".6" y2="0"><stop stopColor="#fff5ad"/><stop offset=".35" stopColor="#ffb400"/><stop offset="1" stopColor="#ff4800"/></linearGradient>
<radialGradient id="ctf-halo"><stop stopColor="#ff5000" stopOpacity=".28"/><stop offset="1" stopColor="#ff5000" stopOpacity="0"/></radialGradient>
<filter id="ctf-glow"><feGaussianBlur stdDeviation="5"/></filter>
</defs>
<circle cx="200" cy="155" r="150" fill="url(#ctf-halo)"/>
<g fill="none" stroke="#ff6500">
<circle cx="200" cy="149" r="111" opacity=".12"/>
<circle cx="200" cy="149" r="111" strokeWidth="2" strokeDasharray="85 70 30 120" opacity=".7"><animateTransform attributeName="transform" type="rotate" from="0 200 149" to="360 200 149" dur="20s" repeatCount="indefinite"/></circle>
<circle cx="200" cy="149" r="128" strokeDasharray="2 9" opacity=".24"><animateTransform attributeName="transform" type="rotate" from="360 200 149" to="0 200 149" dur="35s" repeatCount="indefinite"/></circle>
<ellipse cx="200" cy="270" rx="118" ry="18" strokeWidth="7" filter="url(#ctf-glow)" opacity=".8"/>
<ellipse cx="200" cy="270" rx="118" ry="18" strokeWidth="2" opacity=".8"/>
<ellipse cx="200" cy="270" rx="91" ry="12" opacity=".5"/>
</g>
<g><animateTransform attributeName="transform" type="translate" values="0 0;0 -6;0 0" dur="4s" repeatCount="indefinite"/>
<path fill="url(#ctf-outer)" stroke="#ff8b18" strokeWidth="1.2" d="M200 260 C110 255 100 185 145 137 C125 185 178 175 184 128 C202 85 219 62 195 18 C280 61 289 127 249 174 C281 160 283 136 280 118 C330 210 264 260 200 260Z"><animate attributeName="d" dur="4s" repeatCount="indefinite" values="M200 260 C110 255 100 185 145 137 C125 185 178 175 184 128 C202 85 219 62 195 18 C280 61 289 127 249 174 C281 160 283 136 280 118 C330 210 264 260 200 260Z;M200 260 C115 250 90 183 151 124 C130 180 177 167 190 120 C210 78 190 53 214 10 C270 70 300 130 251 181 C281 160 292 145 276 111 C327 204 270 260 200 260Z;M200 260 C110 255 100 185 145 137 C125 185 178 175 184 128 C202 85 219 62 195 18 C280 61 289 127 249 174 C281 160 283 136 280 118 C330 210 264 260 200 260Z"/></path>
<path fill="url(#ctf-inner)" d="M200 258 C147 238 143 196 184 159 C220 125 240 96 218 65 C276 116 246 158 220 188 C192 220 220 226 250 203 C242 240 220 258 200 258Z"><animate attributeName="d" dur="3s" repeatCount="indefinite" values="M200 258 C147 238 143 196 184 159 C220 125 240 96 218 65 C276 116 246 158 220 188 C192 220 220 226 250 203 C242 240 220 258 200 258Z;M200 258 C153 239 137 191 180 154 C219 117 224 91 230 57 C278 118 252 155 216 190 C193 220 218 229 247 199 C242 240 220 258 200 258Z;M200 258 C147 238 143 196 184 159 C220 125 240 96 218 65 C276 116 246 158 220 188 C192 220 220 226 250 203 C242 240 220 258 200 258Z"/></path></g>
<g fill="#ffb44b">
<circle cx="65" cy="240" r="0.70"><animate attributeName="cy" values="245;30" dur="4s" begin="0.00s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0.9;0.6;0" dur="4s" begin="0.00s" repeatCount="indefinite"/></circle>
<circle cx="118" cy="240" r="1.15"><animate attributeName="cy" values="236;42" dur="5s" begin="-0.63s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0.9;0.6;0" dur="5s" begin="-0.63s" repeatCount="indefinite"/></circle>
<circle cx="171" cy="240" r="1.60"><animate attributeName="cy" values="227;54" dur="6s" begin="-1.26s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0.9;0.6;0" dur="6s" begin="-1.26s" repeatCount="indefinite"/></circle>
<circle cx="224" cy="240" r="2.05"><animate attributeName="cy" values="218;66" dur="7s" begin="-1.89s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0.9;0.6;0" dur="7s" begin="-1.89s" repeatCount="indefinite"/></circle>
<circle cx="277" cy="240" r="0.70"><animate attributeName="cy" values="209;78" dur="8s" begin="-2.52s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0.9;0.6;0" dur="8s" begin="-2.52s" repeatCount="indefinite"/></circle>
<circle cx="330" cy="240" r="1.15"><animate attributeName="cy" values="245;90" dur="4s" begin="-3.15s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0.9;0.6;0" dur="4s" begin="-3.15s" repeatCount="indefinite"/></circle>
<circle cx="113" cy="240" r="1.60"><animate attributeName="cy" values="236;102" dur="5s" begin="-3.78s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0.9;0.6;0" dur="5s" begin="-3.78s" repeatCount="indefinite"/></circle>
<circle cx="166" cy="240" r="2.05"><animate attributeName="cy" values="227;30" dur="6s" begin="-4.41s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0.9;0.6;0" dur="6s" begin="-4.41s" repeatCount="indefinite"/></circle>
<circle cx="219" cy="240" r="0.70"><animate attributeName="cy" values="218;42" dur="7s" begin="-5.04s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0.9;0.6;0" dur="7s" begin="-5.04s" repeatCount="indefinite"/></circle>
<circle cx="272" cy="240" r="1.15"><animate attributeName="cy" values="209;54" dur="8s" begin="-5.67s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0.9;0.6;0" dur="8s" begin="-5.67s" repeatCount="indefinite"/></circle>
<circle cx="325" cy="240" r="1.60"><animate attributeName="cy" values="245;66" dur="4s" begin="-6.30s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0.9;0.6;0" dur="4s" begin="-6.30s" repeatCount="indefinite"/></circle>
<circle cx="108" cy="240" r="2.05"><animate attributeName="cy" values="236;78" dur="5s" begin="-6.93s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0.9;0.6;0" dur="5s" begin="-6.93s" repeatCount="indefinite"/></circle>
<circle cx="161" cy="240" r="0.70"><animate attributeName="cy" values="227;90" dur="6s" begin="-7.56s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0.9;0.6;0" dur="6s" begin="-7.56s" repeatCount="indefinite"/></circle>
<circle cx="214" cy="240" r="1.15"><animate attributeName="cy" values="218;102" dur="7s" begin="-8.19s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0.9;0.6;0" dur="7s" begin="-8.19s" repeatCount="indefinite"/></circle>
<circle cx="267" cy="240" r="1.60"><animate attributeName="cy" values="209;30" dur="8s" begin="-8.82s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0.9;0.6;0" dur="8s" begin="-8.82s" repeatCount="indefinite"/></circle>
<circle cx="320" cy="240" r="2.05"><animate attributeName="cy" values="245;42" dur="4s" begin="-9.45s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0.9;0.6;0" dur="4s" begin="-9.45s" repeatCount="indefinite"/></circle>
<circle cx="103" cy="240" r="0.70"><animate attributeName="cy" values="236;54" dur="5s" begin="-10.08s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0.9;0.6;0" dur="5s" begin="-10.08s" repeatCount="indefinite"/></circle>
<circle cx="156" cy="240" r="1.15"><animate attributeName="cy" values="227;66" dur="6s" begin="-10.71s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0.9;0.6;0" dur="6s" begin="-10.71s" repeatCount="indefinite"/></circle>
<circle cx="209" cy="240" r="1.60"><animate attributeName="cy" values="218;78" dur="7s" begin="-11.34s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0.9;0.6;0" dur="7s" begin="-11.34s" repeatCount="indefinite"/></circle>
<circle cx="262" cy="240" r="2.05"><animate attributeName="cy" values="209;90" dur="8s" begin="-11.97s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0.9;0.6;0" dur="8s" begin="-11.97s" repeatCount="indefinite"/></circle>
<circle cx="315" cy="240" r="0.70"><animate attributeName="cy" values="245;102" dur="4s" begin="-12.60s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0.9;0.6;0" dur="4s" begin="-12.60s" repeatCount="indefinite"/></circle>
<circle cx="98" cy="240" r="1.15"><animate attributeName="cy" values="236;30" dur="5s" begin="-13.23s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0.9;0.6;0" dur="5s" begin="-13.23s" repeatCount="indefinite"/></circle>
<circle cx="151" cy="240" r="1.60"><animate attributeName="cy" values="227;42" dur="6s" begin="-13.86s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0.9;0.6;0" dur="6s" begin="-13.86s" repeatCount="indefinite"/></circle>
<circle cx="204" cy="240" r="2.05"><animate attributeName="cy" values="218;54" dur="7s" begin="-14.49s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0.9;0.6;0" dur="7s" begin="-14.49s" repeatCount="indefinite"/></circle>
</g>
    </svg>
  );
}
