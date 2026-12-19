import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {C, T, s} from './config';
import {Brilhos, Forma, Fundo, Gorro, Logo, Neve, Palavra, Produto, TIPO, fit} from './lib/pecas';
import {EASE, clamp01, lerp, pop, prog, tw} from './lib/motion';

const F = (k: number) => s(k);

/* ============ 1. HO, HO, HO! (0 – 2,2 s) ============ */
const Ho: React.FC<{f: number}> = ({f}) => {
  const out = F(2.0);
  const g = pop(f, F(T.ho[0]) + 8, {damping: 11, stiffness: 150});
  return (
    <AbsoluteFill>
      <Fundo cor={C.navy} luz="rgba(80,120,255,.22)" />
      <Neve f={f} n={40} op={0.5} />
      {['HO,', 'HO,', 'HO!'].map((t, i) => (
        <Palavra key={i} f={f} at={F(T.ho[i]) - 3} out={out + i * 2} txt={t} size={300} cor={i === 2 ? C.yellow : C.white} top={470 + i * 300} sombra />
      ))}
      {/* gorro cai e encaixa no primeiro HO */}
      {f < out + 10 ? (
        <div style={{position: 'absolute', left: 470, top: lerp(-420, 250, g), width: 260, transform: `rotate(${-12 + (1 - g) * 30}deg)`, opacity: 1 - prog(f, out, out + 10),
          filter: `drop-shadow(0 18px 22px rgba(0,0,0,.4))`}}>
          <Gorro w={260} balanco={Math.sin(f / 7) * 5 * Math.exp(-(f - F(T.ho[0])) / 40)} />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/* ============ 2. Papai Noel chegou na BIG+ (2,0 – 4,9 s) ============ */
const Chegou: React.FC<{f: number}> = ({f}) => {
  const a = F(2.08);
  const sobe = prog(f, a, a + 26, EASE.out); // semicírculo creme sobe de baixo
  const d = 1500;
  const cy = lerp(2700, 1380, sobe);
  const saida = prog(f, F(4.62), F(4.95), EASE.inOut); // círculo cresce e vira o fundo da próxima cena
  const dd = lerp(d, 4200, saida);
  const cyy = lerp(cy, 960, saida);
  const lg = pop(f, F(T.big) - 4, {damping: 12, stiffness: 160});
  const gorro = pop(f, F(T.popular) + 6, {damping: 10, stiffness: 140});
  const out = F(4.55);
  return (
    <AbsoluteFill>
      <Fundo cor={C.navy} luz="rgba(80,120,255,.22)" />
      <Neve f={f} n={30} op={0.45} />
      <Palavra f={f} at={F(T.papai) - 6} out={out} txt="O PAPAI NOEL" size={96} cor={C.white} top={230} />
      <Palavra f={f} at={F(T.chegou) - 4} out={out + 2} txt="CHEGOU NA" size={96} cor={C.yellow} top={345} />
      <Forma cx={540} cy={cyy} w={dd} h={dd} r={dd / 2} cor={C.cream} />
      {f >= F(T.big) - 4 && saida < 1 ? (
        <div style={{position: 'absolute', inset: 0, opacity: 1 - prog(f, out, out + 10), filter: `blur(${prog(f, out, out + 10) * 14}px)`}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 0, transform: `translateY(${(1 - lg) * 200}px) scale(${0.6 + lg * 0.4})`, transformOrigin: '540px 1150px'}}>
            <Logo w={860} y={930} />
            <div style={{position: 'absolute', left: 735, top: lerp(500, 795, gorro), width: 250, transform: 'rotate(18deg)', opacity: clamp01(gorro * 2), filter: 'drop-shadow(0 12px 14px rgba(0,0,0,.35))'}}>
              <Gorro w={250} balanco={Math.sin(f / 7) * 4} />
            </div>
          </div>
          <Brilhos f={f} f0={F(T.big) + 4} cx={540} cy={1110} seed="lg" raio={520} n={20} />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/* ============ 3. PROMOÇÕES JAMAIS VISTAS! (4,6 – 6,95 s) ============ */
const PROD_PROMO: {id: string; h: number; de: number}[] = [
  {id: 'scandal', h: 560, de: 4.75},
  {id: 'nivea', h: 720, de: 5.3},
  {id: 'huggies', h: 600, de: 5.82},
  {id: 'listerine', h: 720, de: 6.3},
];
const Promocoes: React.FC<{f: number}> = ({f}) => {
  const a = F(4.62);
  const semi = prog(f, a + 6, a + 30, EASE.out);
  const saida = prog(f, F(6.78), F(7.05), EASE.inOut);
  const d = lerp(1400, 4400, saida);
  const cy = lerp(lerp(2900, 1950, semi), 960, saida);
  const out = F(6.72);
  return (
    <AbsoluteFill>
      <Fundo cor={C.cream} luz="rgba(255,255,255,.6)" />
      <Palavra f={f} at={F(T.promocoes) - 6} out={out} txt="PROMOÇÕES" size={fit('PROMOÇÕES', 168)} cor={C.navy} top={250} />
      <Palavra f={f} at={F(T.jamais) - 4} out={out + 2} txt="JAMAIS" size={168} cor={C.blue} top={420} />
      <Palavra f={f} at={F(T.vistas) - 4} out={out + 4} txt="VISTAS!" size={168} cor={C.red} top={590} />
      <Forma cx={540} cy={cy} w={d} h={d} r={d / 2} cor={C.navy} />
      {saida < 0.6
        ? PROD_PROMO.map((p, i) => {
            const prox = PROD_PROMO[i + 1];
            return <Produto key={p.id} f={f} id={p.id} h={p.h} x={540} base={1700} at={F(p.de)} out={prox ? F(prox.de) - 4 : out} dir={i % 2 ? -1 : 1} />;
          })
        : null}
    </AbsoluteFill>
  );
};

/* ============ 4. DESCONTOS DE ATÉ 90% (6,95 – 10,1 s) ============ */
const Descontos: React.FC<{f: number}> = ({f}) => {
  const ini = F(T.noventa) - 4;
  const trava = F(T.cento);
  const n = Math.round(interpolate(f, [ini, trava], [0, 90], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE.soft}));
  const pc = prog(f, ini - 2, ini + 8);
  const imp = f >= trava ? pop(f, trava, {damping: 8, stiffness: 260}) : 0;
  const circ = pop(f, F(7.05), {damping: 15, stiffness: 140});
  // círculo vira cartão no fim (transição para a agenda)
  const m = prog(f, F(9.85), F(10.15), EASE.inOut);
  const out = F(9.8);
  const sc = f >= trava ? 1 + 0.18 * Math.max(0, 1 - imp) * Math.sin(Math.min(1, (f - trava) / 10) * Math.PI) : 1;
  return (
    <AbsoluteFill>
      <Fundo cor={C.navy} luz="rgba(80,120,255,.25)" />
      <div style={{position: 'absolute', inset: 0, background: C.yellow, opacity: m}} />
      <Palavra f={f} at={F(T.isso) - 6} out={F(T.descontos) - 10} txt="É ISSO MESMO!" size={110} cor={C.yellow} top={300} />
      <Palavra f={f} at={F(T.descontos) - 4} out={out} txt="DESCONTOS" size={fit('DESCONTOS', 160)} cor={C.white} top={170} />
      <Palavra f={f} at={F(T.ate) - 4} out={out + 2} txt="DE ATÉ" size={90} cor={C.yellow} top={330} />
      {f >= ini - 2 && f < out + 12 ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 410, display: 'flex', justifyContent: 'center', opacity: pc * (1 - prog(f, out, out + 10)),
          filter: `blur(${(1 - pc) * 16 + prog(f, out, out + 10) * 18}px)`, transform: `scale(${sc})`}}>
          <span style={{...TIPO, fontSize: 330, color: C.yellow, textShadow: '0 16px 40px rgba(0,0,0,.35)', fontVariantNumeric: 'tabular-nums'}}>{n}%</span>
        </div>
      ) : null}
      {f >= trava ? <Brilhos f={f} f0={trava} cx={540} cy={560} seed="90" raio={560} n={26} cor={C.yellow} /> : null}
      <Forma cx={540} cy={lerp(1340, 1060, m)} w={lerp(780 * circ, 900, m)} h={lerp(780 * circ, 1120, m)} r={lerp(390 * circ, 56, m)} cor={m > 0 ? C.cream : C.yellow} />
      {m < 0.4 ? (
        <>
          <Produto f={f} id="million" h={640} x={540} base={1670} at={F(7.15)} out={F(8.6)} />
          <Produto f={f} id="azul" h={560} x={540} base={1640} at={F(8.68)} out={out} dir={-1} />
        </>
      ) : null}
      {f >= trava + 6 && m < 0.2 ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 1830, textAlign: 'center', opacity: prog(f, trava + 6, trava + 20) * (1 - prog(f, out, out + 8))}}>
          <span style={{...TIPO, fontWeight: 800, fontSize: 30, color: 'rgba(255,255,255,.85)', letterSpacing: 0}}>*Consulte os produtos participantes na loja.</span>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/* ============ 5. ANOTE NA SUA AGENDA — 22 E 23 DE DEZEMBRO (10,0 – 14,4 s) ============ */
const Agenda: React.FC<{f: number}> = ({f}) => {
  const out = F(14.15);
  const saida = prog(f, F(14.15), F(14.45), EASE.inOut); // cartão encolhe em pílula
  const w = lerp(900, 640, saida), h = lerp(1120, 120, saida);
  const cy = lerp(1060, 1240, saida);
  const n22 = pop(f, F(T.dois) - 6, {damping: 11, stiffness: 190});
  const n23 = pop(f, F(T.tres) - 6, {damping: 11, stiffness: 190});
  const top = cy - h / 2;
  const cab = prog(f, F(10.15), F(10.45));
  return (
    <AbsoluteFill>
      <Fundo cor={C.yellow} luz="rgba(255,255,255,.35)" />
      <Palavra f={f} at={F(T.anote) - 4} out={out} txt="ANOTE NA" size={110} cor={C.navy} top={120} />
      <Palavra f={f} at={F(T.anote) + 22} out={out + 2} txt="SUA AGENDA!" size={fit('SUA AGENDA!', 130)} cor={C.red} top={240} />
      <Forma cx={540} cy={cy} w={w} h={h} r={lerp(56, 60, saida)} cor={C.cream} sombra>
        {saida < 0.3 ? (
          <div style={{position: 'absolute', inset: 0, opacity: 1 - saida * 3}}>
            {/* faixa do calendário */}
            <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 230 * cab, background: C.red, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <Palavra f={f} at={F(10.45)} out={out} txt="DEZEMBRO" size={110} cor={C.white} top={60} />
            </div>
            {/* grade de dias do mês: aparece e some quando os dias da promoção entram */}
            <div style={{position: 'absolute', left: 70, top: 300, width: 760, display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 14,
              opacity: prog(f, F(10.6), F(11.0)) * (1 - prog(f, F(T.dias) - 12, F(T.dias)))}}>
              {Array.from({length: 35}, (_, i) => (
                <div key={i} style={{height: 92, borderRadius: 14, background: i === 21 || i === 22 ? C.yellow : C.creamDeep, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  opacity: prog(f, F(10.6) + i * 0.8, F(10.6) + i * 0.8 + 10)}}>
                  <span style={{...TIPO, fontSize: 38, color: C.navy, opacity: 0.55, letterSpacing: 0}}>{i < 31 ? i + 1 : ''}</span>
                </div>
              ))}
            </div>
            <Palavra f={f} at={F(T.dias) - 6} out={out} txt="SÓ NOS DIAS" size={64} cor={C.navy} top={290} />
            <div style={{position: 'absolute', left: 0, right: 0, top: 380, display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 30}}>
              <span style={{...TIPO, fontSize: 330, color: C.navy, opacity: clamp01(n22 * 2), transform: `scale(${n22})`, display: 'inline-block', filter: `blur(${(1 - clamp01(n22)) * 12}px)`}}>22</span>
              <span style={{...TIPO, fontSize: 120, color: C.red, opacity: prog(f, F(12.9), F(13.1))}}>E</span>
              <span style={{...TIPO, fontSize: 330, color: C.navy, opacity: clamp01(n23 * 2), transform: `scale(${n23})`, display: 'inline-block', filter: `blur(${(1 - clamp01(n23)) * 12}px)`}}>23</span>
            </div>
            {/* argolas da agenda */}
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} style={{position: 'absolute', top: -26, left: 150 + i * 150, width: 26, height: 70, borderRadius: 13, background: C.navyDeep, opacity: cab}} />
            ))}
          </div>
        ) : null}
      </Forma>
      <Produto f={f} id="oleo" h={330} x={130} base={1820} at={F(10.6)} out={out} rot={-10} />
      <Produto f={f} id="serum" h={330} x={960} base={1820} at={F(10.8)} out={out} dir={-1} rot={9} />
    </AbsoluteFill>
  );
};

/* ============ 6. VEM PRA BIG+ — endereço (14,2 – 18,3 s) ============ */
const Endereco: React.FC<{f: number}> = ({f}) => {
  const out = F(18.05);
  const lg = pop(f, F(T.big2) - 8, {damping: 12, stiffness: 160});
  const pw = (t: number, a: number, b: number) => lerp(a, b, prog(f, F(t) - 6, F(t) + 8, EASE.out));
  // pílula que estica a cada parte do endereço (como o selo "DA SUA CIDADE" da referência)
  let largura = pw(T.matriz, 120, 560);
  if (f >= F(T.avenida) - 6) largura = pw(T.avenida, 560, 900);
  const linha2 = prog(f, F(T.vila) - 6, F(T.vila) + 10);
  const saida = prog(f, out, out + 12, EASE.in);
  const seco = 1 - saida;
  return (
    <AbsoluteFill>
      <Fundo cor={C.navy} luz="rgba(80,120,255,.25)" />
      <Forma cx={540} cy={lerp(2400, 1880, prog(f, F(14.45), F(14.9)))} w={1500} h={1500} r={750} cor={C.yellow} />
      <Palavra f={f} at={F(T.vem) - 4} out={out} txt="VEM PRA" size={110} cor={C.yellow} top={190} />
      <div style={{opacity: seco, filter: `blur(${saida * 16}px)`}}>
        {f >= F(T.big2) - 8 ? <Logo w={900} y={360} sc={0.55 + lg * 0.45} op={clamp01(lg * 2)} /> : null}
        <div style={{position: 'absolute', left: 540 - largura / 2, top: 790, width: largura, height: 112, borderRadius: 56, background: C.white, overflow: 'hidden',
          display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: prog(f, F(T.matriz) - 8, F(T.matriz)), boxShadow: '0 18px 40px rgba(0,0,0,.3)'}}>
          <span style={{...TIPO, fontSize: 54, color: C.navy, letterSpacing: '-0.02em'}}>
            MATRIZ – CENTRO{f >= F(T.avenida) - 2 ? <span style={{opacity: prog(f, F(T.avenida) - 2, F(T.avenida) + 8)}}> · AV. BRASIL</span> : null}
          </span>
        </div>
        <div style={{position: 'absolute', left: 540 - lerp(80, 520, linha2) / 2, top: 925, width: lerp(80, 520, linha2), height: 100, borderRadius: 50, background: C.red, overflow: 'hidden',
          display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: clamp01(linha2 * 2)}}>
          <span style={{...TIPO, fontSize: 50, color: C.white, letterSpacing: '-0.01em'}}>VILA RICA – MT</span>
        </div>
      </div>
      <Produto f={f} id="sara" h={420} x={300} base={1740} at={F(14.9)} out={out} />
      <Produto f={f} id="scandal" h={380} x={790} base={1760} at={F(15.1)} out={out} dir={-1} />
      <Produto f={f} id="nivea" h={560} x={545} base={1820} at={F(15.3)} out={out} />
    </AbsoluteFill>
  );
};

/* ============ 7. A gente espera por você! (18,0 – 20,1 s) ============ */
const Espera: React.FC<{f: number}> = ({f}) => {
  const a = F(18.2);
  const card = pop(f, a, {damping: 16, stiffness: 150});
  const out = F(19.85);
  const sai = prog(f, out, out + 14, EASE.inOut);
  return (
    <AbsoluteFill>
      <Fundo cor={C.red} luz="rgba(255,255,255,.18)" />
      <Palavra f={f} at={F(T.gente) - 4} out={out} txt="A GENTE ESPERA" size={fit('A GENTE ESPERA', 120)} cor={C.white} top={230} />
      <Palavra f={f} at={F(T.voce) - 8} out={out + 2} txt="POR VOCÊ!" size={170} cor={C.yellow} top={380} sombra />
      <Forma cx={540} cy={lerp(1260, 960, sai)} w={lerp(880 * card, 2600, sai)} h={lerp(880 * card, 2600, sai)} r={lerp(440 * card, 1300, sai)} cor={sai > 0 ? C.navy : C.cream} />
      {sai < 0.3 ? (
        <>
          <Produto f={f} id="huggies" h={420} x={330} base={1600} at={a + 6} out={out} />
          <Produto f={f} id="listerine" h={520} x={760} base={1610} at={a + 12} out={out} dir={-1} />
          <Produto f={f} id="icon" h={440} x={545} base={1660} at={a + 18} out={out} />
        </>
      ) : null}
    </AbsoluteFill>
  );
};

/* ============ 8. Final: Natal da BIG+ (20,0 – 25 s) ============ */
const Final: React.FC<{f: number}> = ({f}) => {
  const es = pop(f, F(T.natal) - 6, {damping: 11, stiffness: 150});
  const sl = prog(f, F(T.amor) - 8, F(T.amor) + 14);
  const lg = pop(f, F(T.economia) + 10, {damping: 12, stiffness: 170});
  const wpp = prog(f, F(T.fim) - 8, F(T.fim) + 10);
  const esW = 780;
  return (
    <AbsoluteFill>
      <Fundo cor={C.navy} luz="rgba(80,120,255,.28)" />
      <Neve f={f} n={45} op={0.45} />
      {f >= F(T.natal) - 6 ? (
        <Img src={staticFile('brand/escudo.png')} style={{position: 'absolute', left: 540 - esW / 2, top: 150, width: esW, opacity: clamp01(es * 2),
          transform: `scale(${0.4 + es * 0.6}) rotate(${(1 - es) * -8}deg)`, filter: `blur(${(1 - clamp01(es)) * 10}px) drop-shadow(0 24px 40px rgba(0,0,0,.45))`}} />
      ) : null}
      <Brilhos f={f} f0={F(T.natal) + 4} cx={540} cy={430} seed="es" raio={600} n={28} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 790, textAlign: 'center', opacity: sl, filter: `blur(${(1 - sl) * 12}px)`, transform: `translateY(${(1 - sl) * 30}px)`}}>
        <span style={{fontFamily: 'Fraunces', fontWeight: 700, fontSize: 84, color: C.white, letterSpacing: '-0.02em'}}>Mais amor, mais economia.</span>
      </div>
      {f >= F(T.economia) + 10 ? <Logo w={640} y={980} sc={0.5 + lg * 0.5} op={clamp01(lg * 2)} /> : null}
      <div style={{position: 'absolute', left: 540 - lerp(120, 820, wpp) / 2, top: 1330, width: lerp(120, 820, wpp), height: 130, borderRadius: 65, background: C.yellow, overflow: 'hidden',
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, opacity: clamp01(wpp * 2), boxShadow: '0 18px 40px rgba(0,0,0,.35)'}}>
        <svg width="64" height="64" viewBox="0 0 32 32"><circle cx="16" cy="16" r="15" fill="#25D366" /><path d="M10 22l1-3.5a7 7 0 1 1 2.6 2.5z" fill="none" stroke="#fff" strokeWidth="2" /><path d="M13.5 12.5c.3 2 2.2 4.2 4.5 5l1-1.2 1.6.8c-.4 1.4-1.6 1.9-2.6 1.6-2.7-.8-5-3.3-5.4-5.6-.2-1 .4-2.1 1.7-2.4l.7 1.6z" fill="#fff" /></svg>
        <span style={{...TIPO, fontSize: 62, color: C.navy, letterSpacing: '-0.02em'}}>(66) 98436-0562</span>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1500, textAlign: 'center', opacity: wpp}}>
        <span style={{...TIPO, fontWeight: 800, fontSize: 36, color: C.yellow, letterSpacing: '0.02em'}}>MATRIZ – CENTRO · AV. BRASIL · VILA RICA/MT</span>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1800, textAlign: 'center', opacity: prog(f, F(T.fim), F(T.fim) + 20)}}>
        <span style={{...TIPO, fontWeight: 800, fontSize: 30, color: 'rgba(255,255,255,.8)', letterSpacing: 0}}>*Consulte os produtos participantes na loja.</span>
      </div>
    </AbsoluteFill>
  );
};

/* ============ montagem ============ */
const CENAS: {de: number; ate: number; C: React.FC<{f: number}>}[] = [
  {de: 0, ate: F(2.12), C: Ho},
  {de: F(2.1), ate: F(4.98), C: Chegou},
  {de: F(4.95), ate: F(7.06), C: Promocoes},
  {de: F(7.05), ate: F(10.16), C: Descontos},
  {de: F(10.15), ate: F(14.46), C: Agenda},
  {de: F(14.45), ate: F(18.22), C: Endereco},
  {de: F(18.2), ate: F(20.1), C: Espera},
  {de: F(20.08), ate: 1500, C: Final},
];

export const Main: React.FC = () => {
  const f = useCurrentFrame();
  // pequeno "respiro" de câmera contínuo + sacudida leve nos impactos
  const imp = [F(T.big), F(T.cento), F(T.dois), F(T.tres), F(T.natal)].reduce((a, t) => a + Math.max(0, 1 - Math.abs(f - t - 3) / 8) * 0.012, 0);
  return (
    <AbsoluteFill style={{background: C.navy, overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${1.0 + imp})`}}>
        {CENAS.filter((c) => f >= c.de && f < c.ate).map(({C: Cena, de}) => (
          <AbsoluteFill key={de}>
            <Cena f={f} />
          </AbsoluteFill>
        ))}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

void tw;
