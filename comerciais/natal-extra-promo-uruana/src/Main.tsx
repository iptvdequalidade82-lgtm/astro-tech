import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame} from 'remotion';
import {C, DURATION, OAR, q, VOZ_FILE} from './config';
import {Blur, Grain, Vinheta} from './lib/fx';
import {EASE, clamp01, lerp, pop, prog} from './lib/motion';
import {Bokeh, Brilho, Enfeite, Explosao, Fundo, Neve, Obj, Paleta, Raios} from './objetos';
import {Gig, Linha, Tag, cabe, css} from './texto';

/* ============================================================ utilidades */
const Flash: React.FC<{a: number; cor?: string; dur?: number; max?: number}> = ({a, cor = '#FFF6DA', dur = 16, max = 0.85}) => {
  const f = useCurrentFrame();
  const t = f - a;
  if (t < 0 || t > dur) return null;
  return <AbsoluteFill style={{background: cor, opacity: max * Math.pow(1 - t / dur, 2)}} />;
};

/** Tremida curta de impacto. */
const tremor = (f: number, ats: number[], amp = 12) => {
  let x = 0;
  let y = 0;
  for (const a of ats) {
    const k = f - a;
    if (k >= 0 && k < 14) {
      const m = amp * (1 - k / 14);
      x += Math.sin(k * 2.7) * m;
      y += Math.cos(k * 3.3) * m * 0.7;
    }
  }
  return {x, y};
};

type Entrada = 'whip' | 'circulo' | 'sobe' | 'corte';
/**
 * Cena: câmera sempre viva (push lento + deriva) e transições com significado:
 *  whip    — chicote lateral com motion blur (troca de assunto)
 *  circulo — revela a partir de um ponto (a luz do presente vira a próxima cena)
 *  sobe    — a cena nova sobe por baixo (a lista chega na mão)
 */
const Cena: React.FC<{
  de: number; ate: number; pal: Paleta; entrada?: Entrada; dir?: 1 | -1; ponto?: [number, number]; batidas?: number[]; children: React.ReactNode;
}> = ({de, ate, pal, entrada = 'whip', dir = 1, ponto = [540, 1100], batidas = [], children}) => {
  const f = useCurrentFrame();
  if (f < de || f > ate + 12) return null;
  const ein = prog(f, de, de + 14, EASE.troca);
  const eout = prog(f, ate, ate + 12, EASE.in);
  const vida = clamp01((f - de) / Math.max(1, ate - de));
  const push = 1 + 0.055 * EASE.soft(vida);
  const deriva = Math.sin((f - de) / 80) * 6;
  const tr = tremor(f, batidas);
  let x = 0;
  let y = 0;
  let bx = 0;
  let by = 0;
  let clip: string | undefined;
  if (entrada === 'whip') {
    x = (1 - ein) * 1080 * dir;
    bx = (1 - ein) * 40 * (ein < 1 ? 1 : 0);
  } else if (entrada === 'sobe') {
    y = (1 - ein) * 1920;
    by = (1 - ein) * 30;
  } else if (entrada === 'circulo') {
    const r = lerp(0, 2300, prog(f, de, de + 20, EASE.inOut));
    clip = `circle(${r}px at ${ponto[0]}px ${ponto[1]}px)`;
  }
  // saída: a cena acelera para o lado oposto (a próxima entra por cima)
  x -= eout * 700 * dir;
  bx += eout * 30;
  return (
    <AbsoluteFill style={{clipPath: clip, transform: `translate(${x}px, ${y}px)`}}>
      <Blur bx={bx} by={by} style={{position: 'absolute', inset: 0}}>
        <Fundo pal={pal} />
        <Bokeh n={14} cor={pal === 'amarelo' ? '255,255,255' : '255,214,120'} op={pal === 'amarelo' ? 0.7 : 1} />
        <AbsoluteFill style={{transform: `translate(${tr.x + deriva}px, ${tr.y}px) scale(${push})`}}>{children}</AbsoluteFill>
      </Blur>
    </AbsoluteFill>
  );
};

/* ============================================================ 1. HO, HO, HO! */
const Ho: React.FC = () => {
  const ho = [q('ho1'), q('ho2'), q('ho3')];
  return (
    <>
      <Raios x={540} y={960} a={0} op={0.28} />
      <Obj id="gorro" cx={330} cy={470} h={300} a={ho[0] - 10} de="cima" giro={-70} rot={-16} amort={10} />
      <Gig a={ho[0]} txt="HO," y={760} cx={500} size={330} modo="slam" rot={-6} />
      <Gig a={ho[1]} txt="HO," y={1060} cx={600} size={330} modo="slam" cor={C.yellow} rot={-6} />
      <Gig a={ho[2]} txt="HO!" y={1360} cx={480} size={330} modo="slam" rot={-6} />
      <Brilho x={820} y={640} a={ho[0] + 4} s={90} />
      <Brilho x={260} y={1180} a={ho[1] + 6} s={70} />
      <Brilho x={860} y={1420} a={ho[2] + 6} s={80} />
    </>
  );
};

/* ============================================================ 2. ATENÇÃO, URUANA! */
const Atencao: React.FC = () => {
  const a = q('atencao');
  const u = q('uruana');
  return (
    <>
      <Raios x={540} y={980} a={a - 6} op={0.45} />
      <Obj id="estrela" cx={540} cy={980} h={500} a={a - 4} de="zoom" giro={-160} flut={0.6} />
      <Gig a={a} txt="ATENÇÃO," y={520} max={190} />
      <Gig a={u} txt="URUANA!" y={1440} max={210} cor={C.yellow} modo="slam" />
      <Brilho x={730} y={820} a={u + 2} s={110} />
      <Brilho x={360} y={1100} a={u + 10} s={80} />
    </>
  );
};

/* ============================================================ 3. O presente: Natal chegou mais cedo → abre → EXTRA PROMO */
const Presente: React.FC = () => {
  const f = useCurrentFrame();
  const n = q('natal');
  const ul = q('ultra');
  const ABRE = q('extra') - 8;
  const pr = q('promo');
  const es = q('especial');
  // caixa: entra fechada no centro; depois de aberta desce para dar lugar ao texto que sai dela
  const desce = pop(f, ABRE + 4, {damping: 16, stiffness: 120});
  const boxCy = lerp(1060, 1420, f < ABRE ? 0 : desce);
  const boxS = lerp(1, 1.12, f < ABRE ? 0 : desce);
  // tampa e laço voam
  const tv = clamp01((f - ABRE) / 40);
  const tampaX = 540 - 160 - tv * 700;
  const tampaY = boxCy - 330 - tv * 900 + tv * tv * 300;
  const lacoX = 540 + 140 + tv * 640;
  const lacoY = boxCy - 360 - tv * 1000 + tv * tv * 380;
  // EXTRA sai de dentro da caixa
  const ex = pop(f, q('extra'), {damping: 13, stiffness: 140});
  const exY = lerp(boxCy - 260, 520, ex);
  const exS = lerp(0.25, 1, ex);
  const pp = pop(f, pr, {damping: 11, stiffness: 210});
  const promoFs = 128;
  const promoW = promoFs * 3.9;
  return (
    <>
      <Raios x={540} y={f < ABRE ? 1060 : boxCy - 260} a={n - 6} op={f < ABRE ? 0.35 : 0.7} />
      {/* ato 1 — fechado */}
      <Gig a={n} b={ul - 8} txt="O NATAL CHEGOU" y={470} max={150} />
      <Gig a={q('cedo')} b={ul - 8} txt="MAIS CEDO!" y={1490} max={190} cor={C.yellow} modo="cai" />
      {f < ABRE && <Obj id="presente_azul" cx={540} cy={1060} h={560} a={n - 4} de="baixo" giro={-18} amort={11} />}
      {f < ABRE && f >= ul - 4 && (
        <div style={{position: 'absolute', left: 540 - 330, top: 330, width: 660, height: 660 / OAR.logo, transform: `scale(${lerp(0.4, 1, pop(f, ul - 2, {damping: 12}))})`, opacity: prog(f, ul - 2, ul + 6)}}>
          <Img src={staticFile('img/logo.png')} style={{width: '100%', height: '100%', filter: 'drop-shadow(0 14px 26px rgba(40,0,6,0.5))'}} />
        </div>
      )}
      <Tag a={q('uruana2')} b={ABRE - 4} txt="DE URUANA" y={1490} size={64} />
      {/* ato 2 — aberto */}
      {f >= ABRE && (
        <>
          <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: `scale(${boxS})`, transformOrigin: `540px ${boxCy}px`}}>
            <Obj id="aberto2_0" cx={540} cy={boxCy} h={720} a={ABRE} de="nada" flut={0.5} />
          </div>
          {tv < 1 && (
            <>
              <div style={{position: 'absolute', left: tampaX - 180, top: tampaY - 140, width: 360, height: 280, transform: `rotate(${-tv * 200}deg)`, filter: `blur(${tv * 8}px)`}}>
                <Img src={staticFile('obj/aberto2_1.png')} style={{width: 360, height: 280}} />
              </div>
              <div style={{position: 'absolute', left: lacoX - 170, top: lacoY - 135, width: 340, height: 270, transform: `rotate(${tv * 160}deg)`, filter: `blur(${tv * 8}px)`}}>
                <Img src={staticFile('obj/aberto2_2.png')} style={{width: 340, height: 270}} />
              </div>
            </>
          )}
          <Explosao x={540} y={boxCy - 300} a={ABRE} n={56} />
          {f >= q('extra') && (
            <div style={{position: 'absolute', left: 0, width: 1080, top: exY - 150, height: 300, transform: `scale(${exS})`, transformOrigin: '50% 50%'}}>
              <div style={{...css('m900i'), fontSize: 250, lineHeight: '300px', textAlign: 'center', color: C.yellow, letterSpacing: '-0.04em', textShadow: `0 12px 0 ${C.redDeep}, 0 24px 50px rgba(40,0,6,0.5)`, transform: 'rotate(-5deg)'}}>EXTRA</div>
            </div>
          )}
          {f >= pr && (
            <div style={{position: 'absolute', left: 540 - promoW / 2, top: 700 - promoFs * 0.7, width: promoW, height: promoFs * 1.4, transform: `rotate(-5deg) scale(${lerp(1.8, 1, pp)})`, opacity: Math.min(1, (f - pr) / 4)}}>
              <div style={{position: 'absolute', inset: 0, background: C.white, borderRadius: 14, boxShadow: '0 20px 40px rgba(40,0,6,0.4)'}} />
              <div style={{...css('m900i'), position: 'absolute', inset: 0, textAlign: 'center', fontSize: promoFs, lineHeight: `${promoFs * 1.4}px`, color: C.red, letterSpacing: '-0.03em'}}>PROMO</div>
            </div>
          )}
          <Linha a={es} txt="ESPECIAL DE NATAL" y={890} size={cabe('ESPECIAL DE NATAL', 860, 92, 'm900i')} peso="m900i" />
          <Brilho x={820} y={540} a={q('extra') + 8} s={100} />
          <Brilho x={250} y={760} a={pr + 6} s={80} />
          <Brilho x={790} y={900} a={q('natal2') + 2} s={90} />
        </>
      )}
      <Flash a={ABRE} />
    </>
  );
};

/* ============================================================ 4. SOMENTE 22 E 23 DE DEZEMBRO (fundo amarelo: a luz do presente) */
const Calendario: React.FC<{n: string; cx: number; cy: number; a: number; rot: number}> = ({n, cx, cy, a, rot}) => {
  const f = useCurrentFrame();
  const h = 560;
  const w = h * OAR.calendario;
  const p = pop(f, a, {damping: 11, stiffness: 150});
  if (f < a - 1) return null;
  const t = (f - a) / 60;
  return (
    <div style={{position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, transform: `translateY(${(1 - p) * -1300 + Math.cos(t * 1.2 + cx) * 10}px) rotate(${rot + Math.sin(t + cx) * 1.5}deg)`, filter: `drop-shadow(0 30px 34px rgba(120,60,0,0.38)) ${p < 0.9 ? `blur(${(1 - p) * 10}px)` : ''}`}}>
      <Img src={staticFile('obj/calendario.png')} style={{position: 'absolute', inset: 0, width: w, height: h}} />
      <div style={{...css('m900'), position: 'absolute', left: w * 0.06, width: w * 0.88, top: h * 0.075, height: h * 0.1, textAlign: 'center', fontSize: h * 0.062, lineHeight: `${h * 0.1}px`, color: C.white, letterSpacing: '0.12em'}}>DEZEMBRO</div>
      <div style={{...css('m900i'), position: 'absolute', left: w * 0.06, width: w * 0.88, top: h * 0.25, height: h * 0.6, textAlign: 'center', fontSize: h * 0.44, lineHeight: `${h * 0.6}px`, color: C.red, letterSpacing: '-0.05em'}}>{n}</div>
    </div>
  );
};

const Datas: React.FC = () => {
  const s = q('somente');
  return (
    <>
      <Tag a={s} txt="SOMENTE NOS DIAS" y={400} fundo={C.red} cor={C.white} size={60} />
      <Calendario n="22" cx={315} cy={960} a={q('d22') - 6} rot={-7} />
      <Calendario n="23" cx={770} cy={990} a={q('d23') - 6} rot={6} />
      <Gig a={q('dezembro')} txt="DE DEZEMBRO" y={1450} max={150} cor={C.red} sombra={`0 8px 0 ${C.white}, 0 16px 30px rgba(120,60,0,0.3)`} modo="slam" />
      <Enfeite id="bolas_1" x={150} fio={150} h={150} a={s + 4} amp={12} />
      <Enfeite id="bolas_2" x={960} fio={90} h={120} a={s + 10} amp={9} />
      <Brilho x={540} y={760} a={q('d23') + 4} s={90} cor="#FFFFFF" />
    </>
  );
};

/* ============================================================ 5. OFERTAS IMPERDÍVEIS / PREÇOS IMBATÍVEIS */
const Ofertas: React.FC = () => {
  const e = q('encontrar');
  const o = q('ofertas');
  const pr = q('precos');
  return (
    <>
      <Raios x={540} y={1000} a={o - 4} op={0.3} />
      <Tag a={e} b={pr - 8} txt="VOCÊ VAI ENCONTRAR" y={400} size={54} />
      <Gig a={o} b={pr - 8} txt="OFERTAS" y={600} max={210} />
      <Obj id="bolas_1" cx={540} cy={1010} h={560} a={o - 2} b={pr - 8} de="zoom" sai="esq" giro={40} />
      <Gig a={q('imperdiveis')} b={pr - 8} txt="IMPERDÍVEIS!" y={1440} max={170} cor={C.yellow} modo="slam" />
      <Obj id="fita" cx={540} cy={980} h={900} a={pr - 12} b={pr + 6} de="esq" sai="dir" prof={1.2} rot={-20} flut={0} />
      <Gig a={pr} txt="PREÇOS" y={560} max={220} dir={-1} />
      <Obj id="presente_amarelo" cx={540} cy={1010} h={480} a={pr - 2} de="dir" giro={25} rot={-4} />
      <Gig a={q('imbativeis')} txt="IMBATÍVEIS!" y={1440} max={170} cor={C.yellow} modo="cai" />
      <Obj id="bolas_0" cx={140} cy={1650} h={260} a={pr + 6} de="baixo" prof={0.9} />
      <Obj id="bolas_2" cx={960} cy={300} h={200} a={o + 8} de="cima" prof={-0.6} />
      <Brilho x={790} y={860} a={q('imbativeis') + 4} s={90} />
      <Brilho x={300} y={1150} a={q('imperdiveis') + 4} s={80} />
    </>
  );
};

/* ============================================================ 6. 2 DIAS DE MUITA ECONOMIA → COMPRAS DE FIM DE ANO */
const DoisDias: React.FC = () => {
  const f = useCurrentFrame();
  const d = q('dois');
  const ga = q('garantir');
  const k = pop(f, d, {damping: 12, stiffness: 200});
  return (
    <>
      <Raios x={540} y={760} a={d - 4} b={ga - 8} op={0.4} />
      {f >= d && f < ga && (
        <div style={{position: 'absolute', left: 0, width: 1080, top: 380, height: 520, opacity: 1 - prog(f, ga - 8, ga + 2), transform: `scale(${lerp(2, 1, k)})`, filter: k < 0.95 ? `blur(${(1 - k) * 10}px)` : undefined}}>
          <div style={{...css('m900i'), textAlign: 'center', fontSize: 400, lineHeight: '520px', color: C.yellow, letterSpacing: '-0.05em', textShadow: `0 16px 0 ${C.redDeep}, 0 30px 60px rgba(40,0,6,0.5)`, transform: 'rotate(-5deg)'}}>
            2 <span style={{fontSize: 260}}>DIAS</span>
          </div>
        </div>
      )}
      <Linha a={q('economia') - 4} b={ga - 8} txt="DE MUITA ECONOMIA" y={940} size={cabe('DE MUITA ECONOMIA', 900, 96, 'm900i')} peso="m900i" />
      <Obj id="galho" cx={160} cy={260} h={300} a={d + 4} b={ga - 8} de="esq" rot={24} prof={0.4} sai="esq" />
      <Obj id="galho" cx={930} cy={1560} h={300} a={d + 10} b={ga - 8} de="dir" rot={200} prof={0.4} sai="dir" />
      <Obj id="presente_azul" cx={350} cy={1250} h={380} a={d + 2} b={ga - 8} de="esq" rot={-8} giro={-20} sai="esq" />
      <Obj id="presente_amarelo" cx={740} cy={1270} h={330} a={d + 8} b={ga - 8} de="dir" rot={7} giro={20} sai="dir" />
      <Brilho x={540} y={1120} a={d + 20} s={80} />
      <Tag a={q('aproveitar') - 2} b={ga - 8} txt="PARA VOCÊ APROVEITAR" y={1520} size={56} rot={-3} />
      {/* compras de fim de ano */}
      <Tag a={ga} txt="GARANTIR SUAS" y={380} size={58} fundo={C.yellow} cor={C.redDeep} />
      <Gig a={q('compras')} txt="COMPRAS" y={560} max={210} />
      <Obj id="sacola" cx={540} cy={1030} h={640} a={q('compras') - 4} de="baixo" giro={-12} rot={3} />
      <Gig a={q('fimdeano')} txt="DE FIM DE ANO!" y={1470} max={150} cor={C.yellow} modo="slam" />
      <Obj id="presente_azul" cx={180} cy={1250} h={260} a={q('compras') + 4} de="esq" rot={-12} prof={-0.5} />
      <Obj id="bolas_0" cx={900} cy={1180} h={200} a={q('compras') + 8} de="dir" prof={-0.5} />
      <Brilho x={700} y={800} a={q('fimdeano') + 4} s={90} />
    </>
  );
};

/* ============================================================ 7. A LISTA (papel real, itens ticados na voz) */
const Check: React.FC<{a: number; s: number}> = ({a, s}) => {
  const f = useCurrentFrame();
  const p = prog(f, a, a + 12, EASE.out);
  const L = 140;
  return (
    <svg width={s} height={s} viewBox="0 0 100 100" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      <rect x={6} y={6} width={88} height={88} rx={12} fill="none" stroke={C.redDeep} strokeWidth={8} />
      {f >= a && <path d="M18,52 L42,76 L96,8" fill="none" stroke={C.red} strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={L} strokeDashoffset={L * (1 - p)} />}
    </svg>
  );
};

const Lista: React.FC = () => {
  const f = useCurrentFrame();
  const l = q('lista');
  const pw = 860;
  const ph = 1060;
  const p = pop(f, l - 12, {damping: 15, stiffness: 120});
  const itens: [string, number][] = [
    ['FAÇA SUA LISTA', l],
    ['AVISE TODA A FAMÍLIA', q('familia')],
    ['NÃO FIQUE DE FORA!', q('fora')],
  ];
  const pc = q('promocao');
  const sp = pop(f, pc, {damping: 10, stiffness: 240});
  return (
    <>
      <Tag a={l - 6} txt="ENTÃO..." y={300} size={58} fundo={C.yellow} cor={C.redDeep} />
      <div style={{position: 'absolute', left: 540 - pw / 2, top: 1000 - ph / 2, width: pw, height: ph, transform: `translateY(${(1 - p) * 1400}px) rotate(${lerp(-12, -3, p)}deg)`}}>
        <div style={{position: 'absolute', inset: 0, borderRadius: 6, overflow: 'hidden', boxShadow: '0 40px 70px rgba(30,0,4,0.5), 0 8px 16px rgba(30,0,4,0.3)'}}>
          <Img src={staticFile('img/papel.jpg')} style={{width: pw, height: (pw * 2112) / 1400, position: 'absolute', top: -60}} />
        </div>
        {itens.map(([txt, a], i) => {
          const y = 200 + i * 230;
          const ap = prog(f, a, a + 14, EASE.out);
          const fs = Math.min(...itens.map(([t]) => cabe(t, 600, 66, 'm900i')));
          return (
            <div key={i} style={{position: 'absolute', left: 60, top: y, width: pw - 100, height: 110, opacity: f >= a - 2 ? 1 : 0.18}}>
              <div style={{position: 'absolute', left: 0, top: 10, width: 90, height: 90}}>
                <Check a={a + 8} s={90} />
              </div>
              <div style={{position: 'absolute', left: 120, top: 0, height: 110, overflow: 'hidden', width: pw - 220}}>
                <div style={{...css('m900i'), fontSize: fs, lineHeight: '110px', color: f >= a - 2 ? C.redDeep : '#9a8f8f', whiteSpace: 'nowrap', transform: `translateX(${(1 - ap) * -40}px)`, clipPath: `inset(0 ${(1 - ap) * 100}% 0 0)`}}>{txt}</div>
              </div>
            </div>
          );
        })}
        {/* carimbo */}
        {f >= pc && (
          <div style={{position: 'absolute', left: pw / 2 - 330, top: 860, width: 660, height: 120, transform: `rotate(-7deg) scale(${lerp(2.2, 1, sp)})`, opacity: Math.min(1, (f - pc) / 4)}}>
            <div style={{position: 'absolute', inset: 0, background: C.red, borderRadius: 12, boxShadow: '0 14px 30px rgba(40,0,6,0.35)'}} />
            <div style={{...css('m900i'), position: 'absolute', inset: 0, textAlign: 'center', fontSize: cabe('GRANDE PROMOÇÃO!', 600, 70), lineHeight: '120px', color: C.yellow, letterSpacing: '-0.02em'}}>GRANDE PROMOÇÃO!</div>
          </div>
        )}
        <Obj id="galho" cx={pw - 60} cy={-10} h={260} a={l - 4} de="dir" rot={-28} flut={0.4} />
        <Obj id="bolas_1" cx={pw - 70} cy={60} h={150} a={l + 4} de="cima" flut={0.6} />
      </div>
      <Brilho x={850} y={1400} a={pc + 6} s={90} />
      <Explosao x={540} y={1430} a={pc} n={30} forca={0.7} />
    </>
  );
};

/* ============================================================ 8. 22 E 23 — SEU DESTINO É A ULTRA POPULAR */
const Bloco: React.FC<{n: string; cx: number; y: number; a: number; b: number; rot: number}> = ({n, cx, y, a, b, rot}) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  const p = pop(f, a, {damping: 11, stiffness: 220});
  const o = prog(f, b, b + 12, EASE.in);
  const s = 330;
  return (
    <div style={{position: 'absolute', left: cx - s / 2, top: y - s / 2, width: s, height: s, transform: `translateX(${-o * 900}px) rotate(${rot}deg) scale(${lerp(1.9, 1, p)})`, opacity: Math.min(1, (f - a) / 4) * (1 - o), filter: o > 0 ? `blur(${o * 12}px)` : undefined}}>
      <div style={{position: 'absolute', inset: 0, background: C.yellow, borderRadius: 18, boxShadow: `0 14px 0 ${C.redDeep}, 0 30px 50px rgba(40,0,6,0.45)`}} />
      <div style={{...css('m900i'), position: 'absolute', inset: 0, textAlign: 'center', fontSize: 230, lineHeight: `${s}px`, color: C.red, letterSpacing: '-0.06em'}}>{n}</div>
    </div>
  );
};

const Destino: React.FC = () => {
  const f = useCurrentFrame();
  const di = q('dias3');
  const de = q('destino');
  const ul = q('ultra2');
  const lp = pop(f, ul - 2, {damping: 12, stiffness: 160});
  return (
    <>
      <Tag a={di} b={de - 8} txt="DIAS" y={420} size={64} />
      <Bloco n="22" cx={330} y={740} a={q('d22b')} b={de - 8} rot={-5} />
      <Bloco n="23" cx={750} y={760} a={q('d23b')} b={de - 6} rot={4} />
      <Linha a={q('d23b') + 14} b={de - 8} txt="DE DEZEMBRO" y={1030} size={90} peso="m900i" />
      <Obj id="calendario" cx={160} cy={1450} h={300} a={di + 6} b={de - 8} de="esq" rot={-12} prof={-0.5} sai="esq" />
      <Obj id="presente_amarelo" cx={900} cy={1420} h={280} a={di + 12} b={de - 8} de="dir" rot={8} prof={-0.4} sai="dir" />
      {/* destino */}
      <Raios x={540} y={980} a={de} op={0.5} />
      <Gig a={de} txt="SEU DESTINO É A" y={560} max={110} />
      {f >= ul - 2 && (
        <div style={{position: 'absolute', left: 540 - 450, top: 980 - 450 / OAR.logo, width: 900, height: 900 / OAR.logo, transform: `scale(${lerp(0.3, 1, lp)}) rotate(${lerp(-8, -3, lp)}deg)`, opacity: prog(f, ul - 2, ul + 6)}}>
          <Img src={staticFile('img/logo.png')} style={{width: '100%', height: '100%', filter: 'drop-shadow(0 18px 30px rgba(40,0,6,0.55))'}} />
        </div>
      )}
      <Enfeite id="bolas_0" x={170} fio={260} h={170} a={de + 2} amp={12} />
      <Enfeite id="bolas_1" x={900} fio={200} h={190} a={de + 8} amp={10} />
      <Enfeite id="bolas_2" x={720} fio={60} h={110} a={de + 14} amp={8} prof={-0.5} />
      <Obj id="estrela" cx={540} cy={1450} h={260} a={ul + 4} de="zoom" giro={-120} />
      <Brilho x={860} y={870} a={ul + 6} s={110} />
      <Brilho x={220} y={1100} a={ul + 14} s={80} />
    </>
  );
};

/* ============================================================ 9. FINAL — o presente é a economia (o selo sai da caixa) */
const Final: React.FC = () => {
  const f = useCurrentFrame();
  const ne = q('neste');
  const pr = q('presente');
  const ve = q('verdade');
  const boxIn = pop(f, ne - 2, {damping: 15, stiffness: 120});
  const boxOut = prog(f, ve - 14, ve + 6, EASE.in);
  const boxCy = lerp(2300, 1320, boxIn) + boxOut * 900;
  const sp = pop(f, pr + 4, {damping: 12, stiffness: 120});
  const seloY = lerp(1200, 820, sp);
  const seloD = 620 * lerp(0.25, 1, sp);
  return (
    <>
      <Raios x={540} y={f < pr ? 1150 : 820} a={ne} op={0.55} />
      <Gig a={ne} txt="NESTE NATAL," y={330} max={140} />
      <Linha a={pr - 4} txt="O NOSSO PRESENTE PARA VOCÊ É" y={445} size={cabe('O NOSSO PRESENTE PARA VOCÊ É', 900, 54, 'm800')} cor={C.yellowHot} />
      {boxOut < 1 && <Obj id="aberto2_0" cx={540} cy={boxCy} h={680} a={ne - 2} de="nada" flut={0.4} />}
      {f >= pr + 4 && (
        <div style={{position: 'absolute', left: 540 - seloD / 2, top: seloY - seloD / 2, width: seloD, height: seloD, transform: `rotate(${lerp(-25, 0, sp) + Math.sin((f - pr) / 50) * 1.5}deg)`, filter: 'drop-shadow(0 24px 40px rgba(20,0,4,0.55))'}}>
          <Img src={staticFile('img/selo.png')} style={{width: '100%', height: '100%'}} />
        </div>
      )}
      <Explosao x={540} y={1000} a={pr + 4} n={60} />
      <Gig a={ve - 8} txt="ECONOMIA" y={1270} max={200} cor={C.yellow} modo="slam" />
      <Gig a={q('deverdade')} txt="DE VERDADE!" y={1440} max={140} modo="cai" />
      <Enfeite id="bolas_1" x={110} fio={170} h={150} a={ne + 4} amp={10} />
      <Enfeite id="bolas_0" x={980} fio={120} h={130} a={ne + 10} amp={9} />
      <Obj id="galho" cx={120} cy={120} h={260} a={ne} de="esq" rot={30} prof={0.5} />
      <Obj id="galho" cx={960} cy={140} h={240} a={ne + 6} de="dir" rot={150} prof={0.5} />
      <Brilho x={820} y={620} a={pr + 20} s={110} />
      <Brilho x={260} y={980} a={ve + 4} s={90} />
      <Brilho x={850} y={1360} a={ve + 16} s={80} />
      <Flash a={pr + 4} max={0.5} />
    </>
  );
};

/* ============================================================ montagem */
const Main: React.FC = () => {
  const f = useCurrentFrame();
  const ho = [q('ho1'), q('ho2'), q('ho3')];
  const cortes = {
    at: q('atencao') - 6,
    pr: q('natal') - 8,
    da: q('somente') - 8,
    of: q('encontrar') - 8,
    dd: q('dois') - 8,
    li: q('lista') - 16,
    de: q('dias3') - 8,
    fi: q('neste') - 8,
  };
  const ABRE = q('extra') - 8;
  return (
    <AbsoluteFill style={{background: C.wine}}>
      <Cena de={0} ate={cortes.at} pal="vermelho" entrada="corte" batidas={ho}>
        <Ho />
      </Cena>
      <Cena de={cortes.at} ate={cortes.pr} pal="noite" batidas={[q('uruana')]}>
        <Atencao />
      </Cena>
      <Cena de={cortes.pr} ate={cortes.da} pal="vermelho" dir={-1} batidas={[ABRE, q('promo')]}>
        <Presente />
      </Cena>
      <Cena de={cortes.da} ate={cortes.of} pal="amarelo" entrada="circulo" ponto={[540, 1100]} batidas={[q('d22'), q('d23')]}>
        <Datas />
      </Cena>
      <Cena de={cortes.of} ate={cortes.dd} pal="vermelho" batidas={[q('imperdiveis'), q('imbativeis')]}>
        <Ofertas />
      </Cena>
      <Cena de={cortes.dd} ate={cortes.li} pal="noite" dir={-1} batidas={[q('dois'), q('fimdeano')]}>
        <DoisDias />
      </Cena>
      <Cena de={cortes.li} ate={cortes.de} pal="vermelho" entrada="sobe" batidas={[q('promocao')]}>
        <Lista />
      </Cena>
      <Cena de={cortes.de} ate={cortes.fi} pal="vermelho" batidas={[q('d22b'), q('d23b'), q('ultra2')]}>
        <Destino />
      </Cena>
      <Cena de={cortes.fi} ate={DURATION + 20} pal="noite" entrada="circulo" ponto={[540, 1300]} batidas={[q('verdade')]}>
        <Final />
      </Cena>
      {/* bolas penduradas que atravessam a abertura */}
      {f < cortes.pr + 20 && (
        <>
          <Enfeite id="bolas_1" x={150} fio={200} h={170} a={4} b={cortes.pr - 14} amp={14} />
          <Enfeite id="bolas_0" x={940} fio={300} h={150} a={10} b={cortes.pr - 10} amp={12} />
          <Enfeite id="bolas_2" x={800} fio={80} h={110} a={16} b={cortes.pr - 12} amp={10} prof={-0.5} />
        </>
      )}
      <Neve n={55} op={0.55} />
      <Vinheta op={0.45} />
      <Grain op={0.06} />
      <Audio src={staticFile(VOZ_FILE)} />
    </AbsoluteFill>
  );
};

export {Main};
