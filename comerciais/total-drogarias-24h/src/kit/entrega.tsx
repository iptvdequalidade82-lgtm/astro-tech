import React from 'react';
import {staticFile} from 'remotion';
import {C} from '../config';

/**
 * Entrega da Total em vetor com volume: moto azul e branca (as cores da cápsula do logo), baú vermelho com as cápsulas,
 * casa com porta que abre e sacola. Luz sempre do alto, contraluz ciano à direita (farol/giroflex).
 */
const AZ = {hi: '#57BDF2', md: C.capsula, lo: C.capsulaDeep, dk: '#0A3E60'};
const VM = {hi: '#FF5A54', md: C.red, lo: '#A30306', dk: '#5E0305'};
const BR = {hi: '#FFFFFF', md: '#EEF0F3', lo: '#B9BDC8', dk: '#7C8190'};
const PR = {hi: '#5B5663', md: '#2C2832', lo: '#17131A', dk: '#0B090D'};

const Grad: React.FC<{id: string; c: {hi: string; md: string; lo: string}; deitado?: boolean}> = ({id, c, deitado}) => (
  <linearGradient id={id} x1="0" y1="0" x2={deitado ? '1' : '0'} y2={deitado ? '0' : '1'}>
    <stop offset="0" stopColor={c.hi} />
    <stop offset="0.35" stopColor={c.md} />
    <stop offset="1" stopColor={c.lo} />
  </linearGradient>
);

/** Membro/tubo com volume: contorno escuro embaixo, corpo, luz em cima. */
const Tubo: React.FC<{d: string; w: number; c: {hi: string; md: string; lo: string}; luz?: number}> = ({d, w, c, luz = 0.9}) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} stroke={c.lo} strokeWidth={w} />
    <path d={d} stroke={c.md} strokeWidth={w * 0.74} transform={`translate(${-w * 0.04} ${-w * 0.1})`} />
    <path d={d} stroke={c.hi} strokeWidth={w * 0.2} opacity={luz} transform={`translate(${-w * 0.1} ${-w * 0.26})`} />
  </g>
);

const Roda: React.FC<{cx: number; cy: number; giro: number; id: string}> = ({cx, cy, giro, id}) => (
  <g>
    <circle cx={cx} cy={cy} r={57} fill={PR.lo} />
    <circle cx={cx} cy={cy} r={51} fill="none" stroke={PR.hi} strokeWidth={4} opacity={0.55} />
    <circle cx={cx} cy={cy} r={37} fill={`url(#${id}br)`} />
    <circle cx={cx} cy={cy} r={29} fill={PR.md} />
    <g transform={`rotate(${giro} ${cx} ${cy})`}>
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <path key={a} d={`M${cx - 6} ${cy - 8}L${cx - 4} ${cy - 33}H${cx + 4}L${cx + 6} ${cy - 8}Z`} fill={BR.md} transform={`rotate(${a} ${cx} ${cy})`} />
      ))}
    </g>
    <circle cx={cx} cy={cy} r={13} fill={`url(#${id}az)`} stroke={BR.hi} strokeWidth={3} />
    <path d={`M${cx - 38} ${cy - 38}A54 54 0 0 1 ${cx + 20} ${cy - 50}`} stroke="#fff" strokeOpacity={0.35} strokeWidth={5} fill="none" strokeLinecap="round" />
  </g>
);

/** viewBox 640x520, chão em y=500, indo para a direita. giro = ângulo das rodas; tampa 0..1 abre o baú. */
export const MotoTotal: React.FC<{f: number; width: number; giro: number; vel?: number; freio?: number; tampa?: number; style?: React.CSSProperties}> = ({f, width, giro, vel = 1, freio = 0, tampa = 0, style}) => {
  const id = React.useId().replace(/:/g, '');
  const u = (n: string) => `url(#${id}${n})`;
  const bob = Math.sin(f * 0.62) * 3 * vel + Math.sin(f * 1.3) * 0.5;
  const cab = Math.sin(f * 0.31 + 1) * 1.6 * vel + freio * 5;
  return (
    <svg width={width} height={(width * 520) / 640} viewBox="0 0 640 520" style={{overflow: 'visible', display: 'block', ...style}}>
      <defs>
        <Grad id={`${id}az`} c={AZ} />
        <Grad id={`${id}vm`} c={VM} />
        <Grad id={`${id}br`} c={BR} />
        <Grad id={`${id}pr`} c={PR} />
        <Grad id={`${id}azh`} c={{hi: AZ.lo, md: AZ.md, lo: AZ.hi}} deitado />
        <radialGradient id={`${id}cap`} cx="0.36" cy="0.26" r="0.85">
          <stop offset="0" stopColor="#fff" />
          <stop offset="0.45" stopColor="#F1F2F5" />
          <stop offset="1" stopColor="#A9ADBA" />
        </radialGradient>
        <linearGradient id={`${id}vis`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0C5273" />
          <stop offset="0.45" stopColor="#0B1A28" />
          <stop offset="1" stopColor="#06090F" />
        </linearGradient>
        <radialGradient id={`${id}som`}>
          <stop offset="0" stopColor="#0B0001" stopOpacity="0.75" />
          <stop offset="0.65" stopColor="#0B0001" stopOpacity="0.4" />
          <stop offset="1" stopColor="#0B0001" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}far`}>
          <stop offset="0" stopColor="#fff" />
          <stop offset="0.3" stopColor="#fff" stopOpacity="0.6" />
          <stop offset="1" stopColor="#CFF7FF" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${id}bau`}>
          <rect x={26} y={152} width={186} height={150} rx={20} />
        </clipPath>
      </defs>
      <ellipse cx={326} cy={500} rx={300} ry={22} fill={u('som')} />
      <path d="M84 372C96 346 120 338 152 338C206 338 246 372 252 424L200 440H120Z" fill={PR.lo} />
      <Roda cx={148} cy={444} giro={giro} id={id} />
      <Roda cx={516} cy={444} giro={giro} id={id} />
      <g transform={`translate(0 ${bob}) rotate(${freio * 2.6} 516 444)`}>
        {/* garfo e escape */}
        <Tubo d="M474 300L514 442" w={17} c={BR} />
        <Tubo d="M176 456H268L300 428" w={18} c={{hi: '#fff', md: '#B5B9C4', lo: '#6D7280'}} />
        <ellipse cx={170} cy={456} rx={6} ry={9} fill={PR.dk} />
        {/* traseira */}
        <path d="M70 372C72 322 112 300 172 298L338 294C360 294 366 308 360 326L340 398C336 412 326 420 310 420L246 420C240 376 204 350 152 350C112 350 86 362 70 372Z" fill={u('az')} />
        <path d="M92 344C104 320 134 312 176 311L334 307" stroke="#fff" strokeOpacity={0.75} strokeWidth={6} fill="none" strokeLinecap="round" />
        <path d="M246 420C243 394 230 374 210 362L344 350L330 410C326 417 320 420 310 420Z" fill={BR.md} />
        <path d="M210 362L344 350L341 361L223 372Z" fill="#fff" />
        <path d="M70 372C71 354 78 338 88 327L104 330C96 340 92 350 92 361C84 364 76 368 70 372Z" fill={VM.md} />
        <path d="M76 356C78 346 82 338 88 333" stroke="#FFB3AE" strokeWidth={4} fill="none" strokeLinecap="round" />
        {/* assoalho */}
        <path d="M300 400H416C434 400 444 390 452 376L470 392C462 418 444 432 418 432H300Z" fill={u('pr')} />
        <path d="M304 402H416C430 402 440 396 448 386" stroke={PR.hi} strokeWidth={4} fill="none" />
        {/* paralama */}
        <path d="M446 424C450 382 482 366 516 367C552 368 580 392 584 424C562 402 540 396 514 396C486 396 464 406 446 424Z" fill={u('az')} />
        <path d="M466 394C480 380 498 375 516 375C538 376 556 384 566 396" stroke="#fff" strokeOpacity={0.75} strokeWidth={5} fill="none" strokeLinecap="round" />
        {/* escudo */}
        <path d="M416 420C456 386 466 306 454 216C453 202 464 194 478 196C494 198 502 210 505 228C516 306 500 392 452 432Z" fill={u('azh')} />
        <path d="M470 212C486 290 478 366 444 412L452 432C500 392 516 306 505 228C502 210 494 198 478 196C472 200 469 205 470 212Z" fill={BR.md} />
        <path d="M494 216C506 290 496 356 466 402" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" />
        {/* farol */}
        <path d="M484 218C506 214 524 224 526 244C527 262 512 272 492 270Z" fill={u('br')} />
        <ellipse cx={519} cy={244} rx={10} ry={21} fill="#fff" />
        <circle cx={524} cy={244} r={90} fill={u('far')} opacity={0.75} />
        {/* guidão e retrovisor */}
        <Tubo d="M476 202L440 184" w={13} c={PR} />
        <Tubo d="M462 194L476 146" w={6} c={PR} />
        <ellipse cx={478} cy={138} rx={13} ry={17} fill={u('pr')} stroke={PR.hi} strokeWidth={2} transform="rotate(14 478 138)" />
        {/* banco */}
        <path d="M138 300C136 280 152 272 180 272L330 270C354 270 362 284 354 300C300 306 200 308 138 300Z" fill={u('pr')} />
        <path d="M156 281C166 277 178 277 192 277L324 275" stroke={PR.hi} strokeWidth={5} fill="none" strokeLinecap="round" />
        {/* baú */}
        <rect x={60} y={298} width={120} height={14} rx={6} fill={PR.md} />
        <g clipPath={u('bau')}>
          <rect x={26} y={152} width={186} height={150} fill={u('vm')} />
          <path d="M184 152H212V302H184Z" fill={VM.dk} opacity={0.45} />
          <rect x={26} y={286} width={186} height={16} fill={VM.dk} opacity={0.55} />
          <path d="M26 152H98L48 302H26Z" fill="#fff" opacity={0.12} />
        </g>
        <rect x={42} y={186} width={132} height={102} rx={16} fill="#8D0204" opacity={0.5} />
        <rect x={42} y={182} width={132} height={102} rx={16} fill="#fff" />
        <image href={staticFile('img/capsulas-4x.png')} x={56} y={193} width={106} height={76} preserveAspectRatio="xMidYMid meet" />
        <g transform={`rotate(${-62 * tampa} 34 168)`}>
          <path d="M20 170V154C20 138 32 130 48 130H190C206 130 218 138 218 154V170Z" fill={u('vm')} />
          <path d="M20 164H218V174H20Z" fill={VM.dk} />
          <path d="M36 144C40 139 46 138 54 138H176" stroke="#fff" strokeOpacity={0.8} strokeWidth={6} fill="none" strokeLinecap="round" />
        </g>
        {/* entregador */}
        <Tubo d="M268 262L378 282L394 392" w={50} c={{hi: '#2F7FAE', md: AZ.dk, lo: '#072B44'}} luz={0.6} />
        <path d="M368 402C368 384 382 376 402 378L426 384C442 388 450 396 448 406H368Z" fill={u('br')} />
        <rect x={366} y={400} width={84} height={9} rx={4} fill={VM.md} />
        <path d="M230 274C222 214 238 158 284 138C304 130 330 136 338 154C346 196 326 252 302 282C276 290 246 286 230 274Z" fill={u('br')} />
        <path d="M232 250C254 262 290 262 316 250L306 274C282 284 252 284 231 274Z" fill={VM.md} />
        <path d="M246 206C252 178 266 160 288 151" stroke="#fff" strokeWidth={9} fill="none" strokeLinecap="round" />
        <Tubo d="M306 172L358 228L436 190" w={37} c={BR} />
        <path d="M337 197L352 222" stroke={C.cyan} strokeWidth={9} strokeLinecap="round" />
        <circle cx={440} cy={188} r={18} fill={u('pr')} />
        <path d="M430 180A14 14 0 0 1 448 177" stroke={PR.hi} strokeWidth={4} fill="none" strokeLinecap="round" />
        <g transform={`rotate(${cab} 312 130)`}>
          <path d="M288 118H336V148C320 158 300 156 288 146Z" fill={AZ.dk} />
          <path d="M258 88C256 40 290 12 332 14C376 16 398 48 396 92C396 112 390 124 376 130C350 140 296 140 274 130C262 124 258 108 258 88Z" fill={u('cap')} />
          <path d="M280 32C304 12 346 8 372 30L362 40C340 24 312 26 294 42Z" fill={VM.md} />
          <path d="M340 58C370 54 392 62 397 80C399 96 396 106 390 112C368 116 348 112 338 102C330 88 332 66 340 58Z" fill={u('vis')} />
          <path d="M352 68C366 65 380 69 387 78" stroke="#7FEBFF" strokeWidth={6} fill="none" strokeLinecap="round" />
          <circle cx={318} cy={88} r={9} fill={VM.md} />
          <ellipse cx={292} cy={58} rx={11} ry={17} fill="#fff" transform="rotate(34 292 58)" />
        </g>
      </g>
    </svg>
  );
};

/** Sacola de papel da Total. viewBox 150x190. */
export const Sacola: React.FC<{width: number; style?: React.CSSProperties}> = ({width, style}) => {
  const id = React.useId().replace(/:/g, '');
  return (
    <svg width={width} height={(width * 190) / 150} viewBox="0 0 150 190" style={{overflow: 'visible', display: 'block', ...style}}>
      <defs>
        <linearGradient id={`${id}f`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" />
          <stop offset="1" stopColor="#DAD6DB" />
        </linearGradient>
      </defs>
      <path d="M46 56V34C46 8 92 8 92 34V56" stroke={VM.lo} strokeWidth={7} fill="none" />
      <path d="M118 50L146 62V178L118 188Z" fill={VM.lo} />
      <path d="M118 50L146 62L132 116L146 178L118 188Z" fill={VM.dk} opacity={0.5} />
      <path d="M8 50H118V188H12C9 188 8 186 8 184Z" fill={`url(#${id}f)`} />
      <path d="M8 158H118V188H12C9 188 8 186 8 184Z" fill={VM.md} />
      <path d="M8 50H118V58H8Z" fill="#fff" />
      <image href={staticFile('img/capsulas-4x.png')} x={20} y={74} width={88} height={63} />
      <path d="M36 58V36C36 6 84 6 84 36V58" stroke={VM.md} strokeWidth={8} fill="none" strokeLinecap="round" />
    </svg>
  );
};

const LUZ = '#FFE9DF';
/** Casa: viewBox 580x620, chão em y=600. Porta à esquerda (x 62-214). aberta 0..1, acesa 0..1. */
export const CasaTotal: React.FC<{width: number; aberta?: number; acesa?: number; style?: React.CSSProperties}> = ({width, aberta = 0, acesa = 1, style}) => {
  const id = React.useId().replace(/:/g, '');
  const u = (n: string) => `url(#${id}${n})`;
  const sx = 1 - aberta * 0.78;
  return (
    <svg width={width} height={(width * 620) / 580} viewBox="0 0 580 620" style={{overflow: 'visible', display: 'block', ...style}}>
      <defs>
        <Grad id={`${id}az`} c={AZ} />
        <linearGradient id={`${id}par`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFF6F4" />
          <stop offset="0.55" stopColor="#F2D3CE" />
          <stop offset="1" stopColor="#C98E89" />
        </linearGradient>
        <linearGradient id={`${id}tel`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FF4A45" />
          <stop offset="0.5" stopColor={C.red} />
          <stop offset="1" stopColor="#980306" />
        </linearGradient>
        <linearGradient id={`${id}jan`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" />
          <stop offset="1" stopColor="#FFC9B5" />
        </linearGradient>
        <radialGradient id={`${id}halo`}>
          <stop offset="0" stopColor={LUZ} stopOpacity="0.75" />
          <stop offset="0.5" stopColor="#FFC6B4" stopOpacity="0.25" />
          <stop offset="1" stopColor="#FFC6B4" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}bs`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5E0305" stopOpacity="0.6" />
          <stop offset="1" stopColor="#5E0305" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}ch`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={LUZ} stopOpacity="0.85" />
          <stop offset="1" stopColor={LUZ} stopOpacity="0" />
        </linearGradient>
      </defs>
      <ellipse cx={300} cy={602} rx={310} ry={16} fill="#0B0001" opacity={0.5} />
      {/* chaminé */}
      <rect x={410} y={34} width={62} height={130} fill="#B23A38" />
      <rect x={452} y={34} width={20} height={130} fill="#6E0B0D" opacity={0.6} />
      <rect x={400} y={22} width={82} height={24} rx={6} fill="#FBE4E0" />
      {/* parede */}
      <path d="M44 226L290 60L536 226V600H44Z" fill={u('par')} />
      <path d="M44 226H536V292H44Z" fill={u('bs')} />
      <rect x={44} y={566} width={492} height={34} fill="#8E2A2A" />
      <rect x={44} y={566} width={492} height={6} fill="#D77A74" />
      {/* telhado */}
      <path d="M290 22C298 22 304 25 311 30L566 206C582 218 576 244 554 244C546 244 540 242 534 238L290 72L46 238C40 242 34 244 26 244C4 244 -2 218 14 206L269 30C276 25 282 22 290 22Z" fill={u('tel')} />
      <path d="M22 214L280 36C287 32 293 32 300 36L430 126" stroke="#FFB7B1" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.85} />
      {/* óculo no frontão */}
      <circle cx={290} cy={158} r={37} fill="#fff" />
      <circle cx={290} cy={158} r={27} fill={u('jan')} />
      <path d="M290 131V185M263 158H317" stroke="#fff" strokeWidth={7} />
      {/* janela */}
      <circle cx={392} cy={394} r={190} fill={u('halo')} opacity={0.9 * acesa} />
      <rect x={284} y={306} width={212} height={176} rx={16} fill="#fff" />
      <rect x={300} y={322} width={180} height={144} rx={6} fill={u('jan')} />
      <path d="M300 322H350C350 380 330 420 300 440Z" fill="#F08B82" opacity={0.75} />
      <path d="M480 322H430C430 380 450 420 480 440Z" fill="#F08B82" opacity={0.75} />
      <path d="M390 322V466M300 392H480" stroke="#fff" strokeWidth={10} />
      <rect x={272} y={478} width={236} height={18} rx={8} fill="#fff" />
      <rect x={272} y={490} width={236} height={7} rx={3} fill="#C98E89" />
      <path d="M292 500H488L478 534H302Z" fill={C.red} />
      <path d="M292 500H488L486 508H294Z" fill="#FF6A64" />
      {/* porta */}
      <rect x={48} y={292} width={180} height={300} rx={18} fill="#fff" />
      <rect x={62} y={308} width={152} height={284} rx={6} fill={u('jan')} />
      {aberta > 0 && <path d="M112 592V470C112 452 130 440 150 440H214V592Z" fill="#F6AFA2" opacity={0.55 * aberta} />}
      <g transform={`translate(214 0) scale(${sx} 1) translate(-214 0)`}>
        <rect x={62} y={308} width={152} height={284} rx={6} fill={u('az')} />
        <rect x={80} y={326} width={116} height={104} rx={8} fill={AZ.lo} />
        <rect x={86} y={333} width={104} height={92} rx={5} fill={u('jan')} />
        <path d="M138 333V425" stroke={AZ.md} strokeWidth={7} />
        <rect x={80} y={452} width={116} height={112} rx={8} fill={AZ.lo} />
        <rect x={80} y={458} width={116} height={106} rx={8} fill={AZ.md} />
        <circle cx={82} cy={442} r={9} fill="#fff" />
      </g>
      {/* marquise e luz da porta */}
      <path d="M30 288C30 274 40 268 52 268H224C236 268 246 274 246 288V300H30Z" fill={u('tel')} />
      <path d="M46 276H228" stroke="#FFB7B1" strokeWidth={5} strokeLinecap="round" />
      <circle cx={138} cy={400} r={210} fill={u('halo')} opacity={0.25 * acesa + 0.6 * aberta} />
      {aberta > 0 && <path d="M62 600H214L262 690H-20Z" fill={u('ch')} opacity={aberta} />}
      <rect x={34} y={588} width={208} height={18} rx={6} fill="#FBE4E0" />
      <rect x={34} y={598} width={208} height={8} rx={4} fill="#B77571" />
      {/* arbusto */}
      <g>
        <ellipse cx={478} cy={578} rx={62} ry={40} fill="#5E0A10" />
        <ellipse cx={530} cy={586} rx={44} ry={30} fill="#450509" />
        <path d="M430 562C440 544 466 536 488 542" stroke="#C93A3A" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.7} />
      </g>
    </svg>
  );
};
