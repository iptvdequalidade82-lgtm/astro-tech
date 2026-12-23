import React from 'react';
import {C} from '../config';

/**
 * Produtos de farmácia em vetor, com o mesmo volume das cápsulas do logo: luz no alto à esquerda, brilho duro,
 * borda escurecida e um rebatido claro na base. Nenhum tem marca nem texto. w = largura em px.
 */
type Obj = {w: number; style?: React.CSSProperties};
const useId = () => React.useId().replace(/:/g, '');
const Stops: React.FC<{s: [number, string, number?][]}> = ({s}) => (
  <>
    {s.map(([o, c, a], i) => (
      <stop key={i} offset={o} stopColor={c} stopOpacity={a ?? 1} />
    ))}
  </>
);
const Svg: React.FC<Obj & {vw: number; vh: number; children: React.ReactNode}> = ({w, vw, vh, style, children}) => (
  <svg width={w} height={(w * vh) / vw} viewBox={`0 0 ${vw} ${vh}`} style={{display: 'block', overflow: 'visible', ...style}}>
    {children}
  </svg>
);
/** Cilindro branco, vermelho, azul e metal: degradês horizontais compartilhados. */
const BRANCO: [number, string][] = [[0, '#B9B8C0'], [0.1, '#E4E4E8'], [0.3, '#FFFFFF'], [0.62, '#F1F1F4'], [0.86, '#BDBBC4'], [1, '#D9D5DA']];
const VERMELHO: [number, string][] = [[0, '#8E0406'], [0.12, '#D3070B'], [0.3, '#FF3A3A'], [0.55, '#E0070C'], [0.86, '#8A0305'], [1, '#B81114']];
const AZUL: [number, string][] = [[0, '#0F5A88'], [0.12, '#1C8ECC'], [0.3, '#4DB6EC'], [0.56, '#1C8ECC'], [0.86, '#0E5681'], [1, '#1F7FB6']];
const METAL: [number, string][] = [[0, '#7D828C'], [0.16, '#F6F8FA'], [0.34, '#B4BAC4'], [0.5, '#FFFFFF'], [0.72, '#9BA1AD'], [0.9, '#5F6570'], [1, '#A9AEB8']];

/** Sombra de contato para pousar um objeto no chão. */
export const SombraChao: React.FC<{w: number; h?: number; cor?: string; opacity?: number; style?: React.CSSProperties}> = ({w, h = w * 0.16, cor = '42,3,6', opacity = 0.45, style}) => (
  <div style={{width: w, height: h, background: `radial-gradient(closest-side, rgba(${cor},${opacity}) 0%, rgba(${cor},${opacity * 0.55}) 45%, rgba(${cor},0) 100%)`, ...style}} />
);

/** Frasco de perfume de vidro com líquido ciano. press 0..1 aperta o spray; nivel inclina o líquido (graus). */
export const Perfume: React.FC<Obj & {press?: number; nivel?: number}> = ({w, style, press = 0, nivel = 0}) => {
  const id = useId();
  const vidro = 'M62 168H278Q318 168 318 208V432Q318 466 284 466H56Q22 466 22 432V208Q22 168 62 168Z';
  const dentro = 'M72 192H268Q292 192 292 216V400Q292 424 268 424H72Q48 424 48 400V216Q48 192 72 192Z';
  return (
    <Svg w={w} vw={340} vh={480} style={style}>
      <defs>
        <linearGradient id={`v${id}`} x1="0" y1="0" x2="1" y2="0"><Stops s={[[0, '#8FD3EC'], [0.07, '#EAFBFF'], [0.16, '#BDEBF9'], [0.5, '#E6FAFF'], [0.86, '#9ADDF2'], [0.95, '#F4FDFF'], [1, '#6FBEDD']]} /></linearGradient>
        <linearGradient id={`q${id}`} x1="0" y1="0" x2="0.35" y2="1"><Stops s={[[0, '#5BEBFF'], [0.4, C.cyan], [0.75, C.capsula], [1, C.capsulaDeep]]} /></linearGradient>
        <linearGradient id={`m${id}`} x1="0" y1="0" x2="1" y2="0"><Stops s={METAL} /></linearGradient>
        <linearGradient id={`r${id}`} x1="0" y1="0" x2="1" y2="0"><Stops s={VERMELHO} /></linearGradient>
        <linearGradient id={`t${id}`} x1="0" y1="0" x2="0" y2="1"><Stops s={[[0, '#FF8E86'], [1, '#E0070C']]} /></linearGradient>
        <linearGradient id={`h${id}`} x1="0" y1="0" x2="0" y2="1"><Stops s={[[0, '#fff', 0.95], [0.6, '#fff', 0.45], [1, '#fff', 0.05]]} /></linearGradient>
        <linearGradient id={`e${id}`} x1="0" y1="0" x2="1" y2="0"><Stops s={[[0, '#06466D', 0.55], [0.18, '#06466D', 0], [0.78, '#06466D', 0], [1, '#06466D', 0.6]]} /></linearGradient>
        <clipPath id={`k${id}`}><path d={dentro} /></clipPath>
      </defs>
      {/* válvula: desce quando aperta */}
      <g transform={`translate(0 ${press * 20})`}>
        <rect x="150" y="96" width="40" height="40" fill={`url(#m${id})`} />
        <path d="M118 34Q118 14 170 14Q222 14 222 34V92Q222 104 170 104Q118 104 118 92Z" fill={`url(#r${id})`} />
        <ellipse cx="170" cy="32" rx="52" ry="16" fill={`url(#t${id})`} />
        <ellipse cx="160" cy="28" rx="28" ry="6" fill="#fff" opacity="0.55" />
        <rect x="131" y="48" width="9" height="42" rx="4.500" fill="#fff" opacity="0.75" />
        <circle cx="122" cy="66" r="7" fill="#5A0203" />
        <circle cx="121" cy="66" r="3" fill="#FFD9D6" />
      </g>
      {/* colar de metal */}
      <path d="M108 128Q170 142 232 128V166Q170 180 108 166Z" fill={`url(#m${id})`} />
      <path d="M108 140Q170 154 232 140" stroke="#5F6570" strokeOpacity="0.5" strokeWidth="3" fill="none" />
      <path d="M108 129Q170 143 232 129" stroke="#fff" strokeWidth="3" fill="none" opacity="0.9" />
      {/* vidro */}
      <path d={vidro} fill={`url(#v${id})`} />
      <path d={vidro} fill="none" stroke="#fff" strokeOpacity="0.9" strokeWidth="3" />
      <g clipPath={`url(#k${id})`}>
        <rect x="40" y="180" width="260" height="260" fill="#DDF7FE" />
        <g transform={`rotate(${nivel} 170 236)`}>
          <rect x="-40" y="236" width="420" height="320" fill={`url(#q${id})`} />
          <ellipse cx="170" cy="236" rx="210" ry="9" fill="#A6F6FF" />
        </g>
        {/* tubo do spray */}
        <path d="M170 160V400" stroke="#fff" strokeOpacity="0.5" strokeWidth="10" />
        <path d="M173 160V400" stroke="#0E5681" strokeOpacity="0.25" strokeWidth="3" />
        <rect x="40" y="180" width="260" height="260" fill={`url(#e${id})`} />
        <path d="M60 430Q170 392 292 430V350Q240 404 60 398Z" fill="#fff" opacity="0.16" />
      </g>
      {/* fundo grosso do vidro */}
      <path d="M40 444Q170 456 300 444" stroke="#fff" strokeOpacity="0.85" strokeWidth="6" fill="none" strokeLinecap="round" />
      <path d="M60 456H280" stroke="#0E7CB0" strokeOpacity="0.35" strokeWidth="5" strokeLinecap="round" />
      {/* reflexos */}
      <path d="M66 208H98L88 396H66Q60 396 60 388V216Q60 208 66 208Z" fill={`url(#h${id})`} />
      <path d="M106 208H116L106 372H97Z" fill="#fff" opacity="0.5" />
      <rect x="270" y="222" width="8" height="150" rx="4" fill="#fff" opacity="0.6" />
      <path d="M52 178H150" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity="0.95" />
    </Svg>
  );
};

/** Frasco de xampu branco, tampa vermelha, rótulo liso com gota. */
export const Xampu: React.FC<Obj> = ({w, style}) => {
  const id = useId();
  const corpo = 'M30 130Q30 92 72 88H168Q210 92 210 130V426Q210 456 180 456H60Q30 456 30 426Z';
  return (
    <Svg w={w} vw={240} vh={470} style={style}>
      <defs>
        <linearGradient id={`b${id}`} x1="0" y1="0" x2="1" y2="0"><Stops s={BRANCO} /></linearGradient>
        <linearGradient id={`r${id}`} x1="0" y1="0" x2="1" y2="0"><Stops s={VERMELHO} /></linearGradient>
        <linearGradient id={`a${id}`} x1="0" y1="0" x2="1" y2="0"><Stops s={AZUL} /></linearGradient>
        <linearGradient id={`g${id}`} x1="0" y1="0" x2="0" y2="1"><Stops s={[[0, '#fff'], [1, '#CFF6FF']]} /></linearGradient>
        <linearGradient id={`o${id}`} x1="0" y1="0" x2="0" y2="1"><Stops s={[[0, '#2A0306', 0], [0.8, '#2A0306', 0], [1, '#2A0306', 0.28]]} /></linearGradient>
        <clipPath id={`k${id}`}><path d={corpo} /></clipPath>
      </defs>
      <path d="M64 26Q64 12 120 12Q176 12 176 26V86Q176 98 120 98Q64 98 64 86Z" fill={`url(#r${id})`} />
      <ellipse cx="120" cy="25" rx="56" ry="13" fill="#FF6C66" />
      <ellipse cx="110" cy="22" rx="30" ry="5" fill="#fff" opacity="0.6" />
      <rect x="78" y="42" width="9" height="42" rx="4.500" fill="#fff" opacity="0.75" />
      <path d={corpo} fill={`url(#b${id})`} />
      <g clipPath={`url(#k${id})`}>
        <path d="M20 196Q120 220 220 196V382Q120 406 20 382Z" fill={`url(#a${id})`} />
        <path d="M20 196Q120 220 220 196" stroke="#A6F6FF" strokeWidth="3" fill="none" opacity="0.8" />
        <rect x="20" y="80" width="200" height="390" fill={`url(#o${id})`} />
        <path d="M30 94Q120 112 210 94" stroke="#8F8C96" strokeOpacity="0.4" strokeWidth="6" fill="none" />
      </g>
      <path d="M120 238C120 238 86 284 86 312a34 34 0 0 0 68 0C154 284 120 238 120 238Z" fill={`url(#g${id})`} />
      <path d="M103 312a18 18 0 0 0 14 18" stroke={C.cyan} strokeWidth="7" strokeLinecap="round" fill="none" />
      <path d="M50 128Q50 112 66 108V430Q50 428 50 412Z" fill="#fff" opacity="0.6" />
      <rect x="193" y="130" width="6" height="290" rx="3" fill="#fff" opacity="0.5" />
    </Svg>
  );
};

/** Pote de creme aberto, com o creme em pico. */
export const Creme: React.FC<Obj> = ({w, style}) => {
  const id = useId();
  return (
    <Svg w={w} vw={300} vh={250} style={style}>
      <defs>
        <linearGradient id={`r${id}`} x1="0" y1="0" x2="1" y2="0"><Stops s={VERMELHO} /></linearGradient>
        <linearGradient id={`b${id}`} x1="0" y1="0" x2="1" y2="0"><Stops s={BRANCO} /></linearGradient>
        <linearGradient id={`c${id}`} x1="0" y1="0" x2="0.8" y2="1"><Stops s={[[0, '#FFFFFF'], [0.55, '#FFF3F0'], [1, '#D9C4C4']]} /></linearGradient>
      </defs>
      <path d="M16 104V204Q16 242 150 242Q284 242 284 204V104Z" fill={`url(#r${id})`} />
      <path d="M22 206Q36 234 150 234Q264 234 278 206" stroke="#FF9A92" strokeOpacity="0.6" strokeWidth="4" fill="none" />
      <path d="M10 90V112Q10 146 150 146Q290 146 290 112V90Z" fill={`url(#b${id})`} />
      <ellipse cx="150" cy="90" rx="140" ry="36" fill="#FFFFFF" />
      <ellipse cx="150" cy="92" rx="124" ry="29" fill="#CDBFC2" />
      <path d="M28 92C40 62 92 66 104 48C116 30 128 14 150 6C160 26 150 38 172 46C214 54 262 62 272 92C260 116 206 121 150 121C94 121 40 116 28 92Z" fill={`url(#c${id})`} />
      <path d="M62 92C92 74 116 82 138 60M108 104C150 98 178 84 176 66M176 106C206 102 226 96 238 84" stroke="#CBB3B4" strokeWidth="5" strokeLinecap="round" fill="none" opacity="0.7" />
      <path d="M66 84C92 68 112 74 130 54" stroke="#fff" strokeWidth="6" strokeLinecap="round" fill="none" />
      <path d="M44 156V206Q52 214 66 218V162Q52 160 44 156Z" fill="#fff" opacity="0.6" />
    </Svg>
  );
};

/** Curativo adesivo. */
export const Curativo: React.FC<Obj> = ({w, style}) => {
  const id = useId();
  return (
    <Svg w={w} vw={320} vh={104} style={style}>
      <defs>
        <linearGradient id={`p${id}`} x1="0" y1="0" x2="0" y2="1"><Stops s={[[0, '#FFDCC2'], [0.35, '#F9C6A2'], [0.8, '#E9A77F'], [1, '#D08C66']]} /></linearGradient>
        <linearGradient id={`g${id}`} x1="0" y1="0" x2="0" y2="1"><Stops s={[[0, '#FFF1E6'], [0.5, '#FBDCC6'], [1, '#E5B596']]} /></linearGradient>
      </defs>
      <rect x="2" y="7" width="316" height="96" rx="48" fill="#A9643F" />
      <rect x="2" y="2" width="316" height="96" rx="48" fill={`url(#p${id})`} />
      <rect x="106" y="2" width="108" height="96" fill={`url(#g${id})`} />
      <path d="M106 2V98M214 2V98" stroke="#C98760" strokeOpacity="0.55" strokeWidth="3" />
      {[128, 149, 171, 192].map((x) => [26, 50, 74].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r="4" fill="#CB8B66" opacity="0.75" />))}
      {[40, 62, 84, 236, 258, 280].map((x) => [36, 64].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r="3.400" fill="#C07C56" opacity="0.6" />))}
      <path d="M34 19Q40 14 52 14H96" stroke="#fff" strokeWidth="7" strokeLinecap="round" opacity="0.75" fill="none" />
      <path d="M224 14H262" stroke="#fff" strokeWidth="7" strokeLinecap="round" opacity="0.6" />
    </Svg>
  );
};

/** Caixa de curativos aberta. sai 0..1 faz os curativos subirem de dentro dela. */
export const CaixaCurativo: React.FC<Obj & {sai?: number}> = ({w, style, sai = 1}) => {
  const id = useId();
  const tira = (x: number, rot: number, alt: number) => (
    <g transform={`translate(${x} ${218 - alt * sai}) rotate(${rot})`}>
      <foreignObject x="-130" y="-42" width="260" height="90" style={{overflow: 'visible'}} transform="rotate(-90)">
        <Curativo w={260} />
      </foreignObject>
    </g>
  );
  return (
    <Svg w={w} vw={440} vh={470} style={style}>
      <defs>
        <linearGradient id={`f${id}`} x1="0" y1="0" x2="0.5" y2="1"><Stops s={[[0, '#FF3B3B'], [0.35, C.red], [1, '#B00406']]} /></linearGradient>
        <linearGradient id={`l${id}`} x1="0" y1="0" x2="1" y2="0.3"><Stops s={[[0, '#8E0406'], [1, '#5E0204']]} /></linearGradient>
        <linearGradient id={`w${id}`} x1="0" y1="0" x2="0.4" y2="1"><Stops s={[[0, '#FFFFFF'], [0.7, '#F3F2F5'], [1, '#D8D4DA']]} /></linearGradient>
        <linearGradient id={`x${id}`} x1="0" y1="0" x2="0" y2="1"><Stops s={[[0, '#37B4EE'], [1, C.capsulaDeep]]} /></linearGradient>
        <linearGradient id={`d${id}`} x1="0" y1="0" x2="0" y2="1"><Stops s={[[0, '#3A0203'], [1, '#7D0506']]} /></linearGradient>
        <linearGradient id={`br${id}`} x1="0" y1="0" x2="1" y2="1"><Stops s={[[0, '#fff', 0.42], [0.5, '#fff', 0.06], [1, '#fff', 0]]} /></linearGradient>
        <clipPath id={`k${id}`}><path d="M-120 -260H560V206L330 214L30 214Z" /></clipPath>
      </defs>
      {/* aba de trás e interior */}
      <path d="M84 166L382 166L392 84Q300 70 92 84Z" fill="#C9C3CA" />
      <path d="M84 166L382 166L388 92Q300 80 96 92Z" fill="#EFEDF1" />
      <path d="M30 206L84 164H384L410 192L330 214Z" fill={`url(#d${id})`} />
      <g clipPath={`url(#k${id})`}>
        {tira(276, 11, 74)}
        {tira(122, -9, 60)}
        {tira(200, 2, 118)}
      </g>
      {/* lateral */}
      <path d="M330 212L410 190V424L330 460Z" fill={`url(#l${id})`} />
      <path d="M330 270L410 244V318L330 350Z" fill="#CFCAD2" />
      {/* frente */}
      <path d="M30 212H330V460H42Q30 460 30 448Z" fill={`url(#f${id})`} />
      <circle cx="180" cy="336" r="92" fill="#7D0506" opacity="0.35" />
      <circle cx="180" cy="330" r="90" fill={`url(#w${id})`} />
      <path d="M160 270h40a6 6 0 0 1 6 6v28h28a6 6 0 0 1 6 6v40a6 6 0 0 1-6 6h-28v28a6 6 0 0 1-6 6h-40a6 6 0 0 1-6-6v-28h-28a6 6 0 0 1-6-6v-40a6 6 0 0 1 6-6h28v-28a6 6 0 0 1 6-6Z" fill={`url(#x${id})`} />
      <path d="M30 212H330V228H30Z" fill="#fff" opacity="0.32" />
      <path d="M30 212H210L96 460H42Q30 460 30 448Z" fill={`url(#br${id})`} />
      <path d="M330 212V460" stroke="#FF8A80" strokeOpacity="0.7" strokeWidth="3" />
    </Svg>
  );
};

/** Termômetro digital, em pé, ponta para cima. O visor acende (on 0..1) com uma coluna subindo, sem número. */
export const Termometro: React.FC<Obj & {on?: number}> = ({w, style, on = 1}) => {
  const id = useId();
  return (
    <Svg w={w} vw={120} vh={520} style={style}>
      <defs>
        <linearGradient id={`b${id}`} x1="0" y1="0" x2="1" y2="0"><Stops s={BRANCO} /></linearGradient>
        <linearGradient id={`m${id}`} x1="0" y1="0" x2="1" y2="0"><Stops s={METAL} /></linearGradient>
        <linearGradient id={`a${id}`} x1="0" y1="0" x2="1" y2="0"><Stops s={AZUL} /></linearGradient>
        <linearGradient id={`v${id}`} x1="0" y1="0" x2="1" y2="1"><Stops s={[[0, '#0B3550'], [1, '#062133']]} /></linearGradient>
      </defs>
      <path d="M50 22Q50 6 60 6Q70 6 70 22V72H50Z" fill={`url(#m${id})`} />
      <path d="M44 66H76L82 150H38Z" fill={`url(#a${id})`} />
      <path d="M38 146H82Q104 176 104 214V470Q104 512 60 512Q16 512 16 470V214Q16 176 38 146Z" fill={`url(#b${id})`} />
      <path d="M16 420H104V470Q104 512 60 512Q16 512 16 470Z" fill={`url(#a${id})`} />
      <rect x="30" y="214" width="60" height="136" rx="14" fill="#8F8C96" />
      <rect x="32" y="217" width="56" height="131" rx="12" fill={`url(#v${id})`} />
      {Array.from({length: 7}).map((_, i) => (
        <rect key={i} x="44" y={328 - i * 16} width="32" height="9" rx="4" fill={i > 4 ? '#FF4A46' : C.cyanHi} opacity={0.14 + 0.86 * Math.min(1, Math.max(0, on * 7 - i))} />
      ))}
      <path d="M36 224L70 221L40 300Q36 300 36 292Z" fill="#fff" opacity="0.18" />
      <circle cx="60" cy="386" r="15" fill="#B4B3BA" />
      <circle cx="60" cy="384" r="14" fill="#E0070C" />
      <ellipse cx="56" cy="378" rx="6" ry="3.500" fill="#fff" opacity="0.7" />
      <rect x="25" y="200" width="6" height="210" rx="3" fill="#fff" opacity="0.9" />
      <rect x="26" y="430" width="6" height="42" rx="3" fill="#fff" opacity="0.6" />
      <rect x="48" y="80" width="5" height="56" rx="2.500" fill="#fff" opacity="0.6" />
    </Svg>
  );
};

/** Cartela de comprimidos (2 x 4), alumínio com bolhas. */
export const Cartela: React.FC<Obj> = ({w, style}) => {
  const id = useId();
  return (
    <Svg w={w} vw={240} vh={420} style={style}>
      <defs>
        <linearGradient id={`f${id}`} x1="0" y1="0" x2="1" y2="1"><Stops s={[[0, '#FFFFFF'], [0.25, '#C6CCD6'], [0.45, '#F2F5F8'], [0.7, '#AEB4C0'], [1, '#DDE1E8']]} /></linearGradient>
        <radialGradient id={`c${id}`} cx="0.36" cy="0.3" r="0.8"><Stops s={[[0, '#7FD0F6'], [0.45, C.capsula], [1, '#0E5681']]} /></radialGradient>
        <radialGradient id={`h${id}`}><Stops s={[[0, '#2A3440', 0.55], [0.75, '#2A3440', 0.3], [1, '#2A3440', 0]]} /></radialGradient>
      </defs>
      <rect x="6" y="10" width="232" height="408" rx="26" fill="#6E7582" />
      <rect x="4" y="4" width="232" height="408" rx="26" fill={`url(#f${id})`} />
      <rect x="9" y="9" width="222" height="398" rx="22" fill="none" stroke="#fff" strokeWidth="3" opacity="0.9" />
      {[0, 1, 2, 3].map((r) =>
        [0, 1].map((c) => {
          const x = 68 + c * 104;
          const y = 62 + r * 95;
          return (
            <g key={`${r}${c}`}>
              <ellipse cx={x + 5} cy={y + 9} rx="46" ry="44" fill={`url(#h${id})`} />
              <circle cx={x} cy={y} r="37" fill="#fff" opacity="0.75" />
              <circle cx={x} cy={y} r="33" fill={`url(#c${id})`} />
              <path d={`M${x - 20} ${y - 12}Q${x - 14} ${y - 25} ${x + 2} ${y - 25}`} stroke="#fff" strokeWidth="7" strokeLinecap="round" fill="none" opacity="0.9" />
              <path d={`M${x + 24} ${y + 10}Q${x + 18} ${y + 23} ${x + 4} ${y + 26}`} stroke="#9FE8FF" strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.7" />
            </g>
          );
        }),
      )}
      <path d="M120 24V396M24 110H216M24 205H216M24 300H216" stroke="#7D8492" strokeOpacity="0.4" strokeWidth="2.500" strokeDasharray="7 8" />
    </Svg>
  );
};
