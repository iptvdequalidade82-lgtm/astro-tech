import React from 'react';
import {AbsoluteFill, Audio, Img, random, staticFile, useCurrentFrame} from 'remotion';
import {C, DURATION, OAR, q, VOZ_FILE} from './config';
import {Blur, Vinheta} from './lib/fx';
import {EASE, clamp01, lerp, pop, prog} from './lib/motion';
import {Bokeh, Brilho, Explosao, Fundo, Obj, Paleta, Raios} from './objetos';
import {Poeira, Porta, Tinta, posPorta} from './porta';
import {Gig, Linha, Tag, cabe, css} from './texto';

/* ============================================================ utilidades */
const tremor = (f: number, ats: number[], amp = 14) => {
  let x = 0;
  let y = 0;
  for (const a of ats) {
    const k = f - a;
    if (k >= 0 && k < 16) {
      const m = amp * (1 - k / 16);
      x += Math.sin(k * 2.7) * m * 0.6;
      y += Math.cos(k * 3.3) * m;
    }
  }
  return {x, y};
};

/** Cena com câmera viva. `whip` = chicote lateral; `corte` = já está lá (a porta é que revela). */
const Cena: React.FC<{de: number; ate: number; pal: Paleta; entrada?: 'whip' | 'corte'; sai?: boolean; dir?: 1 | -1; batidas?: number[]; children: React.ReactNode}> = ({de, ate, pal, entrada = 'whip', sai = true, dir = 1, batidas = [], children}) => {
  const f = useCurrentFrame();
  if (f < de || f >= ate + (sai ? 12 : 0)) return null;
  const ein = entrada === 'whip' ? prog(f, de, de + 14, EASE.troca) : 1;
  const eout = sai ? prog(f, ate, ate + 12, EASE.in) : 0;
  const push = 1 + 0.055 * EASE.soft(clamp01((f - de) / Math.max(1, ate - de)));
  const tr = tremor(f, batidas);
  const x = (1 - ein) * 1080 * dir - eout * 700 * dir;
  return (
    <AbsoluteFill style={{transform: `translateX(${x}px)`}}>
      <Blur bx={(1 - ein) * 40 + eout * 30} style={{position: 'absolute', inset: 0}}>
        <Fundo pal={pal} />
        <Bokeh n={12} cor={pal === 'amarelo' ? '255,255,255' : '255,214,120'} op={pal === 'amarelo' ? 0.7 : 1} />
        <AbsoluteFill style={{transform: `translate(${tr.x + Math.sin((f - de) / 80) * 6}px, ${tr.y}px) scale(${push})`}}>{children}</AbsoluteFill>
      </Blur>
    </AbsoluteFill>
  );
};

const Logo: React.FC<{a: number; y: number; w: number; rot?: number}> = ({a, y, w, rot = -3}) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  const p = pop(f, a, {damping: 12, stiffness: 170});
  const h = w / OAR.logo;
  return (
    <div style={{position: 'absolute', left: 540 - w / 2, top: y - h / 2, width: w, height: h, transform: `rotate(${lerp(-10, rot, p)}deg) scale(${lerp(0.3, 1, p)})`, opacity: prog(f, a, a + 6)}}>
      <Img src={staticFile('img/logo.png')} style={{width: '100%', height: '100%', filter: 'drop-shadow(0 16px 26px rgba(40,0,6,0.55))'}} />
    </div>
  );
};

/* ============================================================ 1. ATENÇÃO, URUANA! (a porta já está descendo) */
const Atencao: React.FC = () => {
  const sombra = `0 8px 0 ${C.white}, 0 18px 34px rgba(120,60,0,0.35)`;
  return (
    <>
      <Raios x={540} y={960} a={-30} op={0.55} cor="brancos" />
      <Gig a={-12} txt="ATENÇÃO," y={800} max={200} larg={960} cor={C.red} sombra={sombra} rot={-5} />
      <Gig a={q('uruana')} txt="URUANA!" y={1050} max={240} larg={960} cor={C.redDeep} sombra={sombra} modo="slam" rot={-5} />
      <Tag a={q('vem')} txt="VEM AÍ O" y={1300} size={84} fundo={C.red} cor={C.white} rot={-5} />
    </>
  );
};

/* ============================================================ 3. SOMENTE 29 E 30 DE DEZEMBRO */
const Folhinha: React.FC<{n: string; cx: number; cy: number; a: number; rot: number}> = ({n, cx, cy, a, rot}) => {
  const f = useCurrentFrame();
  if (f < a - 1) return null;
  const h = 590;
  const w = h * OAR.calendario;
  const p = pop(f, a, {damping: 12, stiffness: 170});
  const t = (f - a) / 60;
  return (
    <div style={{position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, transform: `translateY(${(1 - p) * -1200 + Math.cos(t * 1.2 + cx) * 9}px) rotate(${rot + Math.sin(t + cx) * 1.4 + (1 - p) * rot * 3}deg)`, filter: `drop-shadow(0 30px 30px rgba(120,60,0,0.38))${p < 0.9 ? ` blur(${(1 - p) * 10}px)` : ''}`}}>
      <Img src={staticFile('obj/calendario.png')} style={{position: 'absolute', inset: 0, width: w, height: h}} />
      <div style={{...css('m900'), position: 'absolute', left: w * 0.08, width: w * 0.84, top: h * 0.135, textAlign: 'center', fontSize: h * 0.066, lineHeight: 1.2, color: C.white, letterSpacing: '0.1em', transform: 'rotate(-3.5deg)'}}>DEZEMBRO</div>
      <div style={{...css('m900i'), position: 'absolute', left: w * 0.08, width: w * 0.84, top: h * 0.27, height: h * 0.62, textAlign: 'center', fontSize: h * 0.45, lineHeight: `${h * 0.62}px`, color: C.red, letterSpacing: '-0.05em', transform: 'rotate(-3deg)'}}>{n}</div>
    </div>
  );
};

const Datas: React.FC = () => (
  <>
    <Raios x={540} y={920} a={q('somente') - 20} op={0.5} cor="brancos" />
    <Tag a={q('somente') - 2} txt="SOMENTE NOS DIAS" y={400} fundo={C.red} cor={C.white} size={78} />
    <Folhinha n="29" cx={300} cy={880} a={q('d29') - 7} rot={-7} />
    <Folhinha n="30" cx={785} cy={910} a={q('d30') - 7} rot={6} />
    <Gig a={q('dezembro')} txt="DE DEZEMBRO" y={1370} max={150} cor={C.red} sombra={`0 8px 0 ${C.white}, 0 16px 30px rgba(120,60,0,0.3)`} modo="slam" />
    <Brilho x={545} y={640} a={q('d30') + 4} s={100} cor="#FFFFFF" />
  </>
);

/* ============================================================ 4. OFERTAS IMPERDÍVEIS / PREÇOS IMBATÍVEIS */
/** Etiqueta de preço pendurada, balança como pêndulo. Sem valor: o cliente não informou preços. */
const Etiqueta: React.FC<{a: number; cx: number; cy: number; s: number}> = ({a, cx, cy, s}) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  const p = pop(f, a, {damping: 13, stiffness: 150});
  const t = (f - a) / 60;
  const ang = -10 + 26 * Math.exp(-t * 1.7) * Math.cos(t * 7);
  return (
    <div style={{position: 'absolute', left: cx - s / 2, top: cy - s * 0.65, width: s, height: s * 1.3, transform: `translateY(${(1 - p) * -1300}px) rotate(${ang}deg)`, transformOrigin: '50% 8%'}}>
      <svg viewBox="0 0 200 260" style={{width: '100%', height: '100%', overflow: 'visible', filter: 'drop-shadow(0 26px 26px rgba(40,0,6,0.5))'}}>
        <defs>
          <linearGradient id="etq" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FFE76A" /><stop offset="0.5" stopColor={C.yellow} /><stop offset="1" stopColor={C.amber} />
          </linearGradient>
        </defs>
        <path d="M100,-420 C108,-200 92,-80 100,32" stroke="#FFF1C2" strokeWidth={5} fill="none" />
        <path fillRule="evenodd" d="M72,8 H128 Q138,8 144,16 L188,72 Q194,80 194,90 V238 Q194,254 178,254 H22 Q6,254 6,238 V90 Q6,80 12,72 L56,16 Q62,8 72,8 Z M100,26 a14,14 0 1,0 0.1,0 Z" fill="url(#etq)" />
        <path d="M22,92 Q22,84 27,78 L66,28" stroke="#FFF6C9" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.9} />
        <circle cx={100} cy={40} r={17} fill="none" stroke={C.redDeep} strokeWidth={6} />
        <text x={98} y={196} textAnchor="middle" style={{...css('m900i'), fontSize: 108, letterSpacing: '-0.05em'}} fill={C.red}>R$</text>
      </svg>
    </div>
  );
};

const Ofertas: React.FC = () => {
  const o = q('ofertas');
  const pr = q('precos');
  return (
    <>
      <Raios x={540} y={960} a={q('teremos') - 8} op={0.5} />
      <Gig a={o - 3} b={pr - 9} txt="OFERTAS" y={470} max={220} />
      <Obj id="saude" cx={375} cy={940} h={420} a={q('teremos') - 2} b={pr - 9} de="esq" sai="esq" giro={-18} rot={-4} />
      <Obj id="perfumes" cx={785} cy={920} h={470} a={q('teremos') + 5} b={pr - 9} de="dir" sai="esq" giro={18} rot={5} />
      <Gig a={q('imperdiveis')} b={pr - 9} txt="IMPERDÍVEIS!" y={1370} max={170} cor={C.yellow} modo="slam" />
      <Etiqueta a={pr - 6} cx={540} cy={920} s={430} />
      <Gig a={pr - 2} txt="PREÇOS" y={470} max={240} dir={-1} />
      <Gig a={q('imbativeis')} txt="IMBATÍVEIS!" y={1370} max={180} cor={C.yellow} modo="slam" />
      <Brilho x={770} y={760} a={q('imbativeis') + 6} s={110} />
    </>
  );
};

/* ============================================================ 5a. FECHAR 2026 (a porta desce por cima) */
const Ano: React.FC<{txt: string; a: number; y: number; cor: string; sombra: string; size?: number}> = ({txt, a, y, cor, sombra, size = 400}) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  return (
    <div style={{position: 'absolute', left: 0, width: 1080, top: y - size * 0.6, height: size * 1.2, display: 'flex', justifyContent: 'center', transform: 'rotate(-5deg)'}}>
      {[...txt].map((c, i) => {
        const p = pop(f, a + i * 4, {damping: 13, stiffness: 210});
        return <div key={i} style={{...css('m900i'), fontSize: size, lineHeight: `${size * 1.2}px`, letterSpacing: '-0.07em', color: cor, textShadow: sombra, transform: `translateY(${(1 - p) * 260}px) scale(${lerp(0.4, 1, p)})`, opacity: f >= a + i * 4 ? Math.min(1, p * 2) : 0}}>{c}</div>;
      })}
    </div>
  );
};

const Fechar: React.FC = () => {
  const f = useCurrentFrame();
  const k = prog(f, q('fechar') - 14, q('fechar') + 4, EASE.inOut);
  return (
    <>
      <Raios x={540} y={980} a={q('sua') - 8} op={0.45} />
      <div style={{position: 'absolute', inset: 0, transform: `translateY(${(1 - k) * 440}px) scale(${lerp(1.14, 1, k)})`, transformOrigin: '540px 500px'}}>
        <Linha a={q('sua') - 2} txt="É A SUA" y={430} size={100} peso="m900i" />
        <Linha a={q('oportunidade') - 2} txt="OPORTUNIDADE" y={560} size={cabe('OPORTUNIDADE', 850, 130)} peso="m900i" cor={C.yellow} />
      </div>
      <Tag a={q('fechar') - 2} txt="DE FECHAR" y={760} size={88} />
      <Ano txt="2026" a={q('a2026') - 2} y={1090} size={385} cor={C.white} sombra={`0 16px 0 ${C.redDeep}, 0 30px 50px rgba(40,0,6,0.5)`} />
    </>
  );
};

/* ============================================================ 5b. COMEÇAR 2027 COM DINHEIRO NO BOLSO */
const Moedas: React.FC<{a: number; b: number; cx: number; cy: number}> = ({a, b, cx, cy}) => {
  const f = useCurrentFrame();
  return (
    <>
      {[...Array(9)].map((_, i) => {
        const ini = a + (i * (b - a)) / 9;
        const t = (f - ini) / 26;
        if (t < 0 || t > 1) return null;
        const x = lerp(cx + (random(`mx${i}`) - 0.5) * 620, cx, EASE.soft(t));
        const y = lerp(-140, cy, t * t);
        const w = 150;
        return <Img key={i} src={staticFile('obj/moeda.png')} style={{position: 'absolute', left: x - w / 2, top: y - w / OAR.moeda / 2, width: w, transform: `rotate(${(1 - t) * (i % 2 ? 260 : -260)}deg) scale(${lerp(1.15, 0.55, t * t)})`, opacity: clamp01((1 - t) * 8), filter: 'drop-shadow(0 12px 12px rgba(120,60,0,0.4))'}} />;
      })}
    </>
  );
};

const Comecar: React.FC = () => {
  const f = useCurrentFrame();
  const di = q('dinheiro');
  const sobe = prog(f, di - 12, di + 8, EASE.inOut);
  const sh = `0 12px 0 ${C.white}, 0 26px 44px rgba(120,60,0,0.35)`;
  return (
    <>
      <Raios x={540} y={960} a={q('comecar') - 24} op={0.7} cor="brancos" />
      <div style={{position: 'absolute', inset: 0, transform: `translateY(${-sobe * 545}px) scale(${lerp(1, 0.68, sobe)})`, transformOrigin: '50% 50%'}}>
        <Tag a={q('comecar') - 2} b={di - 12} txt="E COMEÇAR" y={640} size={96} fundo={C.red} cor={C.white} />
        <Ano txt="2027" a={q('a2027') - 2} y={980} cor={C.red} sombra={sh} size={385} />
      </div>
      <Explosao x={540} y={930} a={q('sete') - 6} n={50} />
      <Moedas a={di - 6} b={q('bolso') + 26} cx={500} cy={800} />
      <Obj id="cofrinho" cx={540} cy={1000} h={500} a={di - 6} de="baixo" giro={-14} rot={-3} amort={17} />
      <Linha a={di} txt="COM DINHEIRO" y={620} size={cabe('COM DINHEIRO', 780, 110)} peso="m900i" cor={C.redDeep} />
      <Gig a={q('bolso') - 10} txt="NO BOLSO!" y={1390} max={210} larg={920} cor={C.red} sombra={sh} modo="slam" />
      <Brilho x={300} y={860} a={q('bolso') + 2} s={110} cor="#FFFFFF" />
    </>
  );
};

/* ============================================================ 6a. MARQUE NA AGENDA (dezembro de 2026, 29 = terça) */
const Agenda: React.FC = () => {
  const f = useCurrentFrame();
  const a = q('marque');
  const p = pop(f, a - 8, {damping: 15, stiffness: 130});
  const W = 900;
  const cel = W / 7;
  const circ = prog(f, q('agenda') - 6, q('agenda') + 12, EASE.soft);
  const zoom = prog(f, a + 6, q('agenda') + 14, EASE.inOut);
  return (
    <>
      <Gig a={a - 2} txt="MARQUE" y={390} max={190} />
      <Gig a={q('agenda') - 12} txt="NA AGENDA" y={1400} max={170} cor={C.yellow} modo="slam" />
      <div style={{position: 'absolute', left: 90, top: 540, width: W, height: 730, transform: `translateY(${(1 - p) * 1500}px) rotate(${lerp(9, -3, p)}deg) scale(${lerp(0.92, 0.99, zoom)})`, background: '#FFFDF7', borderRadius: 20, boxShadow: '0 40px 60px rgba(30,0,4,0.5)'}}>
        <div style={{height: 130, borderRadius: '20px 20px 0 0', background: C.yellow, ...css('m900i'), color: C.red, fontSize: 82, lineHeight: '130px', textAlign: 'center', letterSpacing: '-0.02em'}}>DEZEMBRO</div>
        {[...Array(31)].map((_, i) => {
          const d = i + 1;
          const pos = i + 2; // 1º de dezembro de 2026 cai numa terça-feira
          const alvo = d === 29 || d === 30;
          return <div key={d} style={{...css(alvo ? 'm900i' : 'm800'), position: 'absolute', left: (pos % 7) * cel, top: 150 + Math.floor(pos / 7) * 112, width: cel, textAlign: 'center', fontSize: alvo ? 74 : 52, lineHeight: '112px', color: alvo ? C.red : '#B9A9A4'}}>{d}</div>;
        })}
        <svg style={{position: 'absolute', left: 0, top: 0, width: W, height: 730, overflow: 'visible'}}>
          <path d={`M${2 * cel + 24},${655} C${2 * cel - 6},${560} ${4 * cel - 10},${558} ${4 * cel + 10},${650} C${4 * cel + 20},${735} ${2 * cel + 20},${748} ${2 * cel},${668} C${2 * cel - 6},${630} ${2 * cel + 50},${585} ${3 * cel},${582}`} fill="none" stroke={C.red} strokeWidth={13} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - circ} opacity={circ > 0 ? 1 : 0} />
        </svg>
      </div>
    </>
  );
};

/* ============================================================ 6b. LISTA DE COMPRAS (papel real; itens só rabiscados: o cliente não listou produtos) */
const ListaCompras: React.FC = () => {
  const f = useCurrentFrame();
  const a = q('prepare');
  const p = pop(f, a - 8, {damping: 15, stiffness: 130});
  const larg = [430, 330, 390];
  return (
    <>
      <Raios x={540} y={960} a={a - 8} op={0.4} />
      <Tag a={a - 2} txt="PREPARE SUA" y={390} size={84} fundo={C.yellow} cor={C.redDeep} />
      <div style={{position: 'absolute', left: 190, top: 510, width: 700, height: 860, transform: `translateY(${(1 - p) * 1500}px) rotate(${lerp(-14, -4, p)}deg)`, borderRadius: 8, overflow: 'hidden', boxShadow: '0 40px 60px rgba(30,0,4,0.5)'}}>
        <Img src={staticFile('img/papel.jpg')} style={{position: 'absolute', top: -50, left: 0, width: 700}} />
        <div style={{...css('m900i'), position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center', fontSize: 108, lineHeight: 1, color: C.red, letterSpacing: '-0.03em', clipPath: `inset(-10% ${(1 - prog(f, q('lista') - 4, q('lista') + 10)) * 100}% -10% 0)`}}>LISTA DE<br />COMPRAS</div>
        {larg.map((w, i) => {
          const ini = q('lista') + 6 + i * 9;
          const r = prog(f, ini, ini + 9, EASE.soft);
          const c = prog(f, ini + 8, ini + 16, EASE.out);
          let d = 'M0,20';
          for (let x = 18, k = 0; x <= w; x += 18, k++) d += ` Q${x - 9},${k % 2 ? 40 - random(`l${i}${k}`) * 14 : random(`l${i}${k}`) * 16 - 4} ${x},20`;
          return (
            <svg key={i} style={{position: 'absolute', left: 70, top: 370 + i * 145, width: 600, height: 110, overflow: 'visible'}}>
              <rect x={5} y={10} width={80} height={80} rx={12} fill="none" stroke={C.redDeep} strokeWidth={8} />
              <path d="M20,52 L42,76 L92,6" fill="none" stroke={C.red} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - c} opacity={c > 0 ? 1 : 0} />
              <g transform="translate(130,30)"><path d={d} fill="none" stroke="#3B3550" strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - r} opacity={r > 0 ? 1 : 0} /></g>
            </svg>
          );
        })}
      </div>
      <Obj id="sacola" cx={840} cy={1230} h={480} a={q('compras') - 6} de="dir" giro={20} rot={7} />
    </>
  );
};

/* ============================================================ 6c. NÃO DEIXE PASSAR! (a porta vai fechando) */
const NaoDeixe: React.FC = () => (
  <>
    <Raios x={540} y={1050} a={q('nao') - 8} op={0.6} cor="brancos" />
    <Gig a={q('nao') - 2} txt="NÃO DEIXE" y={920} max={190} cor={C.red} sombra={`0 8px 0 ${C.white}, 0 18px 34px rgba(120,60,0,0.35)`} rot={-5} />
    <Tag a={q('nao') + 40} txt="ESSA OPORTUNIDADE" y={1110} size={70} fundo={C.red} cor={C.white} rot={-5} />
    <Gig a={q('passar') - 3} txt="PASSAR!" y={1330} max={240} cor={C.redDeep} sombra={`0 8px 0 ${C.white}, 0 18px 34px rgba(120,60,0,0.35)`} modo="slam" rot={-5} />
  </>
);

/* ============================================================ 7. DIAS 29 E 30 → VENHA PARA O FECHA ANO */
const Bloco: React.FC<{n: string; cx: number; y: number; a: number; b: number; rot: number}> = ({n, cx, y, a, b, rot}) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  const p = pop(f, a, {damping: 12, stiffness: 220});
  const o = prog(f, b, b + 12, EASE.in);
  if (o >= 1) return null;
  const s = 430;
  return (
    <div style={{position: 'absolute', left: cx - s / 2, top: y - s / 2, width: s, height: s, transform: `translateX(${-o * 900}px) rotate(${rot}deg) scale(${lerp(1.9, 1, p)})`, opacity: Math.min(1, (f - a) / 4) * (1 - o), filter: o > 0 ? `blur(${o * 12}px)` : undefined}}>
      <div style={{position: 'absolute', inset: 0, background: C.yellow, borderRadius: 24, boxShadow: `0 16px 0 ${C.redDeep}, 0 34px 50px rgba(40,0,6,0.45)`}} />
      <div style={{...css('m900i'), position: 'absolute', inset: 0, textAlign: 'center', fontSize: 300, lineHeight: `${s}px`, color: C.red, letterSpacing: '-0.06em'}}>{n}</div>
    </div>
  );
};

const Venha: React.FC = () => {
  const v = q('venha');
  return (
    <>
      <Raios x={540} y={860} a={q('dias') - 8} op={0.5} />
      <Tag a={q('dias') - 2} b={v - 9} txt="DIAS" y={440} size={100} />
      <Bloco n="29" cx={300} y={820} a={q('d29b') - 2} b={v - 9} rot={-5} />
      <Bloco n="30" cx={780} y={840} a={q('d30b') - 2} b={v - 7} rot={4} />
      <Gig a={q('dezembro2')} b={v - 8} txt="DE DEZEMBRO" y={1230} max={150} modo="slam" />
      <Tag a={v - 2} txt="VENHA PARA O" y={390} size={82} />
      <Gig a={q('fecha2') - 2} txt="FECHA" y={600} max={290} larg={960} modo="slam" rot={-5} />
      <Gig a={q('ano2') - 2} txt="ANO" y={860} max={330} cor={C.yellow} modo="slam" rot={-5} />
      <Logo a={q('ultra2') - 3} y={1190} w={620} />
      <Tag a={q('uruana2') - 2} txt="DE URUANA" y={1440} size={84} fundo={C.yellow} cor={C.redDeep} />
      <Explosao x={540} y={760} a={q('ano2')} n={44} />
    </>
  );
};

/* ============================================================ 8. ECONOMIA DE VERDADE */
const Final: React.FC = () => {
  const f = useCurrentFrame();
  const a = q('verdade') + 34;
  const p = pop(f, q('termine') + 6, {damping: 13, stiffness: 130});
  const d = 640;
  return (
    <>
      <Raios x={540} y={650} a={q('termine') - 8} op={0.6} />
      <Gig a={q('termine') - 2} txt="TERMINE O ANO COM" y={290} max={100} larg={900} />
      <div style={{position: 'absolute', left: 540 - d / 2, top: 680 - d / 2, width: d, height: d, transform: `scale(${lerp(0.25, 1, p)}) rotate(${lerp(-30, 0, p) + Math.sin(f / 50) * 1.4}deg)`, opacity: prog(f, q('termine') + 6, q('termine') + 12), filter: 'drop-shadow(0 24px 36px rgba(20,0,4,0.55))'}}>
        <Img src={staticFile('img/selo.png')} style={{width: '100%', height: '100%'}} />
      </div>
      <Gig a={q('economia') - 2} txt="ECONOMIA" y={1120} max={200} larg={950} cor={C.yellow} modo="slam" />
      <Gig a={q('verdade') - 3} txt="DE VERDADE!" y={1290} max={150} larg={900} modo="slam" />
      <Tag a={a} txt="29 E 30 DE DEZEMBRO" y={1450} size={62} fundo={C.yellow} cor={C.redDeep} rot={-3} />
      <Explosao x={540} y={1000} a={q('verdade') - 2} n={64} forca={1.2} />
      <Brilho x={820} y={470} a={q('economia') + 6} s={110} />
      <Brilho x={250} y={880} a={a + 6} s={90} />
      <Brilho x={860} y={1190} a={a + 26} s={90} />
    </>
  );
};

/* ============================================================ montagem */
export const Main: React.FC = () => {
  const f = useCurrentFrame();
  // porta 1: fecha em "Fecha", abre em "Somente"
  const b1 = q('fecha') + 2;
  const ab1 = q('somente') - 18;
  // porta 2: fecha 2026 em "economizando", abre em "começar 2027"
  const b2 = q('economizando') + 1;
  const ab2 = q('comecar') - 16;
  const fica1 = 0.11 + 0.08 * prog(f, 0, b1 - 14, EASE.soft); // já aparece descendo no quadro 0
  const p1 = f < b1 - 13 ? fica1 : posPorta(f, b1, ab1, 0.19);
  const p2 = f < b2 - 13 ? 0 : posPorta(f, b2, ab2);
  // porta 3: vai fechando aos trancos em "não deixe essa oportunidade passar"
  const n = q('nao');
  const p3 = [0, 15, 30, 45, 60, 75].reduce((s, d) => s + 0.045 * prog(f, n + d, n + d + 7, EASE.out), 0.08);
  const v1 = Math.abs(p1 - (f - 1 < b1 - 13 ? p1 : posPorta(f - 1, b1, ab1, 0.19))) * 60;
  const v2 = Math.abs(p2 - (f - 1 < b2 - 13 ? 0 : posPorta(f - 1, b2, ab2))) * 60;
  const tr1 = tremor(f, [b1, q('ano'), q('ultra')], 16);
  const tr2 = tremor(f, [b2], 20);
  const c = {of: q('teremos') - 9, fe: q('sua') - 9, ag: q('marque') - 9, li: q('prepare') - 9, nd: n - 9, di: q('dias') - 9, fi: q('termine') - 9};
  return (
    <AbsoluteFill style={{background: C.wine}}>
      <Cena de={0} ate={b1} pal="amarelo" entrada="corte" sai={false} batidas={[q('uruana') + 5]}><Atencao /></Cena>
      <Cena de={b1} ate={c.of} pal="amarelo" entrada="corte" batidas={[q('d29'), q('d30'), q('dezembro') + 6]}><Datas /></Cena>
      {f < ab1 + 26 && (
        <AbsoluteFill style={{transform: `translate(${tr1.x}px, ${tr1.y}px) scale(${1 + 0.05 * prog(f, b1, ab1 + 24, EASE.soft)})`}}>
          <Porta pos={p1} vel={v1}>
            <Tinta txt="FECHA" y={610} size={262} />
            <Tinta txt="ANO" y={880} size={350} cor={C.yellow} a={q('ano') - 2} />
            <Logo a={q('ultra') - 2} y={1280} w={720} />
          </Porta>
        </AbsoluteFill>
      )}
      <Poeira a={b1} />
      <Cena de={c.of} ate={c.fe} pal="vermelho" batidas={[q('imperdiveis') + 6, q('imbativeis') + 6]}><Ofertas /></Cena>
      <Cena de={c.fe} ate={b2} pal="noite" dir={-1} sai={false} batidas={[q('a2026') + 6]}><Fechar /></Cena>
      <Cena de={b2} ate={c.ag} pal="amarelo" entrada="corte" batidas={[q('bolso')]}><Comecar /></Cena>
      {f >= b2 - 13 && f < ab2 + 26 && (
        <AbsoluteFill style={{transform: `translate(${tr2.x}px, ${tr2.y}px) scale(${1 + 0.04 * prog(f, b2, ab2 + 24, EASE.soft)})`}}>
          <Porta pos={p2} vel={v2}>
            <Tinta txt="2026" y={700} size={390} />
            <Tinta txt="ECONOMIZANDO" y={1040} size={cabe('ECONOMIZANDO', 980, 200)} cor={C.yellow} a={b2 + 3} />
          </Porta>
        </AbsoluteFill>
      )}
      <Poeira a={b2} />
      <Cena de={c.ag} ate={c.li} pal="vermelho"><Agenda /></Cena>
      <Cena de={c.li} ate={c.nd} pal="noite" dir={-1}><ListaCompras /></Cena>
      <Cena de={c.nd} ate={c.di} pal="amarelo" batidas={[q('passar') + 5]}>
        <NaoDeixe />
        <Porta pos={p3} />
      </Cena>
      <Cena de={c.di} ate={c.fi} pal="vermelho" dir={-1} batidas={[q('d29b'), q('d30b'), q('fecha2') + 5, q('ano2') + 5]}><Venha /></Cena>
      <Cena de={c.fi} ate={DURATION + 20} pal="noite" batidas={[q('economia') + 5, q('verdade') + 5]}><Final /></Cena>
      <Vinheta op={0.28} />
      <Audio src={staticFile(VOZ_FILE)} />
    </AbsoluteFill>
  );
};
