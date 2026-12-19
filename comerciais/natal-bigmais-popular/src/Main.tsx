import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {C, OAR, T, s} from './config';
import {Brilhos, FitaWipe, Forma, Fundo, Galho, Logo, Neve, Obj, Palavra, Pendente, TIPO, fit} from './lib/pecas';
import {EASE, clamp01, lerp, pop, prog} from './lib/motion';

const F = (k: number) => s(k);

/* ============ 1. HO, HO, HO! (0 – 2,1 s) ============ */
const Ho: React.FC<{f: number}> = ({f}) => {
  const out = F(1.95);
  return (
    <AbsoluteFill>
      <Fundo cor={C.navy} luz="rgba(80,120,255,.22)" />
      <Obj f={f} id="estrela" h={260} cx={900} cy={250} at={4} de="zoom" dof={5} z={0.6} rot={14} />
      <Obj f={f} id="bolas_1" h={240} cx={120} cy={1500} at={8} de="esq" dof={6} z={0.6} />
      <Neve f={f} n={40} op={0.5} />
      {['HO,', 'HO,', 'HO!'].map((t, i) => (
        <Palavra key={i} f={f} at={F(T.ho[i]) - 3} out={out + i * 2} txt={t} size={300} cor={i === 2 ? C.yellow : C.white} top={520 + i * 300} sombra />
      ))}
      <Obj f={f} id="gorro" h={290} cx={330} cy={385} at={F(T.ho[0]) + 4} de="cima" rot={-16} mola={170} float={0.6} out={out} />
      <Obj f={f} id="bolas_0" h={560} cx={930} cy={1830} at={F(T.ho[1])} de="dir" dof={12} z={1.8} out={out} />
    </AbsoluteFill>
  );
};

/* ============ 2. Papai Noel chegou na BIG+ (2,1 – 4,95 s) ============ */
const Chegou: React.FC<{f: number}> = ({f}) => {
  const a = F(2.1);
  const sobe = prog(f, a, a + 26, EASE.out);
  const saida = prog(f, F(4.62), F(4.95), EASE.inOut);
  const dd = lerp(1500, 4200, saida);
  const cyy = lerp(lerp(2700, 1400, sobe), 960, saida);
  const lg = pop(f, F(T.big) - 4, {damping: 12, stiffness: 160});
  const out = F(4.55);
  return (
    <AbsoluteFill>
      <Fundo cor={C.navy} luz="rgba(80,120,255,.22)" />
      <Neve f={f} n={30} op={0.45} />
      <Pendente f={f} id="bolas_0" h={150} x={110} len={260} at={a + 4} out={out} dof={2} />
      <Pendente f={f} id="bolas_1" h={130} x={975} len={190} at={a + 10} out={out} dof={2} />
      <Palavra f={f} at={F(T.papai) - 6} out={out} txt="O PAPAI NOEL" size={96} cor={C.white} top={230} />
      <Palavra f={f} at={F(T.chegou) - 4} out={out + 2} txt="CHEGOU NA" size={96} cor={C.yellow} top={345} />
      <Forma cx={540} cy={cyy} w={dd} h={dd} r={dd / 2} cor={C.cream} />
      {saida < 1 ? (
        <div style={{position: 'absolute', inset: 0, opacity: 1 - prog(f, out, out + 10), filter: f > out ? `blur(${prog(f, out, out + 10) * 14}px)` : undefined}}>
          <Galho f={f} w={980} cx={540} cy={1430} at={F(T.big) + 6} de="esq" />
          {f >= F(T.big) - 4 ? (
            <div style={{position: 'absolute', inset: 0, transform: `translateY(${(1 - lg) * 200}px) scale(${0.6 + lg * 0.4})`, transformOrigin: '540px 1100px', opacity: clamp01(lg * 2)}}>
              <Logo w={860} y={930} />
            </div>
          ) : null}
          <Obj f={f} id="gorro" h={230} cx={880} cy={915} at={F(T.popular) + 6} de="cima" rot={20} mola={170} float={0.4} />
          <Obj f={f} id="presente_azul" h={330} cx={250} cy={1740} at={F(T.popular) + 14} de="baixo" sombra rot={-4} float={0.5} />
          <Obj f={f} id="presente_amarelo" h={260} cx={820} cy={1770} at={F(T.popular) + 20} de="baixo" sombra rot={5} float={0.5} />
          <Brilhos f={f} f0={F(T.big) + 4} cx={540} cy={1100} seed="lg" raio={520} n={20} />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/* ============ 3. PROMOÇÕES JAMAIS VISTAS! — o presente se abre (4,95 – 7,05 s) ============ */
const Promocoes: React.FC<{f: number}> = ({f}) => {
  const a = F(4.95);
  const semi = prog(f, a, a + 24, EASE.out);
  const abre = F(T.vistas) + 4;
  const zoom = prog(f, F(6.7), F(7.05), EASE.in);
  const out = F(6.68);
  const base = 1730;
  const cai = pop(f, a + 4, {damping: 11, stiffness: 160});
  const sq = f > a + 10 ? 1 + 0.07 * Math.sin(clamp01((f - a - 10) / 12) * Math.PI) * Math.exp(-(f - a - 10) / 20) : 1;
  const hF = 600, wF = OAR.presente_azul * hF;
  const tremor = f < abre && f > abre - 20 ? Math.sin(f * 2.2) * 3 * prog(f, abre - 20, abre) : 0;
  const wA = 700, hA = wA / OAR.aberto2_0;
  const ab = prog(f, abre, abre + 26, EASE.out);
  const luz = prog(f, abre, abre + 10) * (1 - prog(f, abre + 30, abre + 70) * 0.5);
  return (
    <AbsoluteFill>
      <Fundo cor={C.cream} luz="rgba(255,255,255,.6)" />
      <div style={{position: 'absolute', inset: 0, transform: `scale(${1 + zoom * 2.4})`, transformOrigin: `540px ${base - hA + 40}px`, filter: zoom > 0 ? `blur(${zoom * 10}px)` : undefined}}>
        <Palavra f={f} at={F(T.promocoes) - 6} out={out} txt="PROMOÇÕES" size={fit('PROMOÇÕES', 168)} cor={C.navy} top={230} />
        <Palavra f={f} at={F(T.jamais) - 4} out={out + 2} txt="JAMAIS" size={168} cor={C.blue} top={400} />
        <Palavra f={f} at={F(T.vistas) - 4} out={out + 4} txt="VISTAS!" size={168} cor={C.red} top={570} />
        <Forma cx={540} cy={lerp(2900, 2000, semi)} w={1500} h={1500} r={750} cor={C.navy} />
        <div style={{position: 'absolute', left: 540 - 520, top: base - hA - 420, width: 1040, height: 900, opacity: luz, mixBlendMode: 'screen',
          background: 'radial-gradient(ellipse 50% 55% at 50% 60%, rgba(255,226,140,.95), rgba(255,200,60,.35) 45%, transparent 75%)'}} />
        {f < abre ? (
          <div style={{position: 'absolute', left: 540 - wF / 2 + tremor, top: lerp(-700, base - hF, cai), width: wF, height: hF, transform: `scale(${1 / sq}, ${sq})`, transformOrigin: '50% 100%'}}>
            <div style={{position: 'absolute', left: '8%', right: '8%', bottom: -16, height: 36, borderRadius: '50%', background: 'rgba(0,0,0,.45)', filter: 'blur(16px)'}} />
            <Img src={staticFile('obj/presente_azul.png')} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', filter: 'drop-shadow(0 24px 30px rgba(0,0,0,.3))'}} />
          </div>
        ) : (
          <>
            <div style={{position: 'absolute', left: 540 - wA / 2, top: base - hA, width: wA, height: hA}}>
              <div style={{position: 'absolute', left: '12%', right: '12%', bottom: -16, height: 36, borderRadius: '50%', background: 'rgba(0,0,0,.45)', filter: 'blur(16px)'}} />
              <Img src={staticFile('obj/aberto2_0.png')} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', filter: 'drop-shadow(0 24px 30px rgba(0,0,0,.3))'}} />
            </div>
            <Img src={staticFile('obj/aberto2_1.png')} style={{position: 'absolute', width: 460, left: lerp(310, 640, ab), top: lerp(base - hA - 40, 860, ab) + Math.sin(f / 20) * 8,
              transform: `rotate(${lerp(-20, 8, ab)}deg)`, filter: `blur(${(1 - ab) * 10}px) drop-shadow(0 24px 30px rgba(0,0,0,.3))`}} />
            <Img src={staticFile('obj/aberto2_2.png')} style={{position: 'absolute', width: 380, left: lerp(350, 40, ab), top: lerp(base - hA - 60, 900, ab) + Math.sin(f / 17) * 10,
              transform: `rotate(${lerp(30, -12, ab)}deg)`, filter: `blur(${(1 - ab) * 10}px) drop-shadow(0 24px 30px rgba(0,0,0,.3))`}} />
            <Brilhos f={f} f0={abre} cx={540} cy={base - hA} seed="ab" raio={640} n={30} />
          </>
        )}
      </div>
      <div style={{position: 'absolute', inset: 0, background: C.navy, opacity: prog(f, F(6.88), F(7.05))}} />
    </AbsoluteFill>
  );
};

/* ============ 4. DESCONTOS DE ATÉ 90% (7,05 – 10,15 s) ============ */
const Descontos: React.FC<{f: number}> = ({f}) => {
  const ini = F(T.noventa) - 4;
  const trava = F(T.cento);
  const n = Math.round(interpolate(f, [ini, trava], [0, 90], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE.soft}));
  const pc = prog(f, ini - 2, ini + 8);
  const imp = f >= trava ? pop(f, trava, {damping: 8, stiffness: 260}) : 0;
  const circ = pop(f, F(7.1), {damping: 15, stiffness: 140});
  const out = F(9.8);
  const sc = f >= trava ? 1 + 0.18 * Math.max(0, 1 - imp) * Math.sin(Math.min(1, (f - trava) / 10) * Math.PI) : 1;
  const vem = prog(f, F(9.8), F(10.15), EASE.in);
  return (
    <AbsoluteFill>
      <Fundo cor={C.navy} luz="rgba(80,120,255,.25)" />
      <Neve f={f} n={24} op={0.35} />
      <Pendente f={f} id="bolas_0" h={210} x={150} len={900} at={F(T.descontos)} imp={[trava]} out={out} />
      <Pendente f={f} id="bolas_1" h={180} x={940} len={1000} at={F(T.descontos) + 8} imp={[trava + 2]} out={out} />
      <Pendente f={f} id="bolas_2" h={130} x={830} len={820} at={F(T.descontos) + 14} imp={[trava + 4]} out={out} dof={4} />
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
      <div style={{opacity: 1 - prog(f, F(9.8), F(9.95))}}>
        <Forma cx={540} cy={1360} w={800 * circ} h={800 * circ} r={400 * circ} cor={C.cream} />
      </div>
      {f >= F(7.2) ? (
        <div style={{position: 'absolute', inset: 0, transform: `scale(${1 + vem * 7})`, transformOrigin: '540px 1330px', filter: vem > 0 ? `blur(${vem * 8}px)` : undefined}}>
          <Obj f={f} id="sacola" h={640} cx={540} cy={1380} at={F(7.2)} de="baixo" rot={-3} sombra mola={130} />
        </div>
      ) : null}
      {f >= trava + 6 ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 1830, textAlign: 'center', opacity: prog(f, trava + 6, trava + 20) * (1 - prog(f, out, out + 8))}}>
          <span style={{...TIPO, fontWeight: 800, fontSize: 30, color: 'rgba(255,255,255,.85)', letterSpacing: 0}}>*Consulte os produtos participantes na loja.</span>
        </div>
      ) : null}
      <div style={{position: 'absolute', inset: 0, background: C.yellow, opacity: prog(f, F(10.0), F(10.15))}} />
    </AbsoluteFill>
  );
};

/* ============ 5. ANOTE NA SUA AGENDA — calendário real (10,15 – 14,45 s) ============ */
const CAL = {h: 1080, cx: 540, top: 450};
const Agenda: React.FC<{f: number}> = ({f}) => {
  const a = F(10.15);
  const out = F(14.12);
  const w = CAL.h * OAR.calendario;
  const left = CAL.cx - w / 2;
  const page = {x: left + 0.122 * w, y: CAL.top + 0.27 * CAL.h, w: 0.84 * w, h: 0.655 * CAL.h};
  const head = {x: left + 0.076 * w, y: CAL.top + 0.05 * CAL.h, w: 0.86 * w, h: 0.22 * CAL.h};
  const cai = pop(f, a + 2, {damping: 13, stiffness: 120});
  const voa = prog(f, out, out + 18, EASE.in);
  const fl0 = F(T.agenda) - 4, fl1 = F(T.dois) - 4;
  const dias = [15, 16, 17, 18, 19, 20, 21, 22];
  const pf = EASE.soft(clamp01((f - fl0) / (fl1 - fl0))) * (dias.length - 1);
  const kf = f < fl0 ? 0 : Math.min(dias.length - 2, Math.floor(pf));
  const subPf = f < fl0 ? 0 : clamp01(pf - kf);
  const trava22 = pop(f, fl1, {damping: 10, stiffness: 220});
  const lado = prog(f, F(T.tres) - 10, F(T.tres) + 6, EASE.inOut);
  const n23 = pop(f, F(T.tres) - 4, {damping: 11, stiffness: 200});
  const numSize = lerp(440, 230, lado);
  const numero = (txt: string, extra: React.CSSProperties = {}) => (
    <span style={{...TIPO, fontSize: numSize, color: C.navy, display: 'inline-block', letterSpacing: '-0.05em', ...extra}}>{txt}</span>
  );
  const camY = (1 - cai) * -1500 - voa * 1900;
  const camR = (1 - cai) * -10 + voa * 14 - 1.5;
  const fecha = prog(f, F(14.1), F(14.46), EASE.inOut);
  return (
    <AbsoluteFill>
      <Fundo cor={C.yellow} luz="rgba(255,255,255,.4)" />
      <Palavra f={f} at={F(T.anote) - 4} out={out} txt="ANOTE NA" size={104} cor={C.navy} top={110} />
      <Palavra f={f} at={F(T.anote) + 22} out={out + 2} txt="SUA AGENDA!" size={fit('SUA AGENDA!', 124)} cor={C.red} top={222} />
      <Obj f={f} id="presente_azul" h={560} cx={40} cy={1830} at={a + 16} de="esq" dof={9} z={1.8} rot={-8} out={out} />
      <div style={{position: 'absolute', inset: 0, transform: `translateY(${camY}px) rotate(${camR}deg)`, transformOrigin: '540px 1000px', filter: voa > 0 ? `blur(${voa * 14}px)` : undefined}}>
        <div style={{position: 'absolute', left: left + 30, width: w - 60, top: CAL.top + CAL.h - 40, height: 70, borderRadius: '50%', background: 'rgba(80,50,0,.35)', filter: 'blur(22px)'}} />
        <Img src={staticFile('obj/calendario.png')} style={{position: 'absolute', left, top: CAL.top, width: w, height: CAL.h, filter: 'drop-shadow(0 30px 40px rgba(60,40,0,.3))'}} />
        <div style={{position: 'absolute', left: head.x, top: head.y, width: head.w, height: head.h, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden'}}>
          <span style={{...TIPO, fontSize: 90, color: C.white, letterSpacing: "0.02em", opacity: prog(f, a + 14, a + 26), transform: `translateY(${(1 - prog(f, a + 14, a + 26)) * 60}px)`, display: 'inline-block'}}>DEZEMBRO</span>
        </div>
        <div style={{position: 'absolute', left: page.x, top: page.y, width: page.w, height: page.h, overflow: 'hidden', perspective: 1400}}>
          {f >= fl1 ? (
            <>
              <div style={{position: 'absolute', left: 0, right: 0, top: 46, textAlign: 'center', opacity: prog(f, F(T.dias) - 6, F(T.dias) + 6)}}>
                <span style={{...TIPO, fontSize: 58, color: C.red, letterSpacing: '0.01em'}}>SÓ NOS DIAS</span>
              </div>
              <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: lerp(0, 22, lado), paddingTop: 40}}>
                {numero('22', {transform: `scale(${0.7 + 0.3 * trava22})`})}
                {lado > 0.05 ? (
                  <>
                    <span style={{...TIPO, fontSize: 96, color: C.red, opacity: lado}}>E</span>
                    {numero('23', {opacity: clamp01(n23 * 2), transform: `scale(${n23})`, filter: `blur(${(1 - clamp01(n23)) * 10}px)`})}
                  </>
                ) : null}
              </div>
            </>
          ) : f >= fl0 ? (
            <>
              <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: 40}}>{numero(String(dias[kf + 1]))}</div>
              <div style={{position: 'absolute', inset: 0, background: '#F3EEDC', transformOrigin: '50% 0%', transform: `rotateX(${subPf * 100}deg)`, display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: 40,
                boxShadow: `0 ${20 * subPf}px ${40 * subPf}px rgba(0,0,0,${0.25 * subPf})`}}>
                {numero(String(dias[kf]))}
              </div>
            </>
          ) : null}
        </div>
        <Obj f={f} id="laco" h={300} cx={left + w + 10} cy={CAL.top + 10} at={a + 22} de="zoom" rot={18} float={0.3} />
      </div>
      <Galho f={f} w={1060} cx={540} cy={1580} at={a + 18} de="dir" out={out} espelho />
      <Obj f={f} id="bolas_1" h={260} cx={985} cy={1720} at={a + 26} de="dir" sombra rot={6} out={out} float={0.4} />
      <Obj f={f} id="bolas_2" h={170} cx={840} cy={1800} at={a + 32} de="baixo" sombra out={out} float={0.4} />
      {f >= F(T.dois) - 4 ? <Brilhos f={f} f0={F(T.dois) - 2} cx={578} cy={1080} seed="22" raio={520} n={18} cor={C.red} /> : null}
      {f >= F(T.tres) - 4 ? <Brilhos f={f} f0={F(T.tres) - 2} cx={760} cy={1080} seed="23" raio={420} n={14} cor={C.gold} /> : null}
      <Forma cx={540} cy={lerp(3000, 960, fecha)} w={lerp(1600, 3000, fecha)} h={lerp(1600, 3000, fecha)} r={1500} cor={C.navy} />
    </AbsoluteFill>
  );
};

/* ============ 6. VEM PRA BIG+ — endereço (14,45 – 18,2 s) ============ */
const Endereco: React.FC<{f: number}> = ({f}) => {
  const out = F(18.0);
  const lg = pop(f, F(T.big2) - 8, {damping: 12, stiffness: 160});
  const pw = (t: number, a: number, b: number) => lerp(a, b, prog(f, F(t) - 6, F(t) + 8, EASE.out));
  let largura = pw(T.matriz, 120, 560);
  if (f >= F(T.avenida) - 6) largura = pw(T.avenida, 560, 900);
  const linha2 = prog(f, F(T.vila) - 6, F(T.vila) + 10);
  const saida = prog(f, out, out + 12, EASE.in);
  return (
    <AbsoluteFill>
      <Fundo cor={C.navy} luz="rgba(80,120,255,.25)" />
      <Neve f={f} n={26} op={0.35} />
      <Forma cx={540} cy={lerp(2500, 1900, prog(f, F(14.5), F(14.95)))} w={1560} h={1560} r={780} cor={C.cream} />
      <Palavra f={f} at={F(T.vem) - 4} out={out} txt="VEM PRA" size={110} cor={C.yellow} top={180} />
      <div style={{opacity: 1 - saida, filter: saida > 0 ? `blur(${saida * 16}px)` : undefined}}>
        {f >= F(T.big2) - 8 ? <Logo w={900} y={350} sc={0.55 + lg * 0.45} op={clamp01(lg * 2)} /> : null}
        <div style={{position: 'absolute', left: 540 - largura / 2, top: 780, width: largura, height: 112, borderRadius: 56, background: C.white, overflow: 'hidden',
          display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: prog(f, F(T.matriz) - 8, F(T.matriz)), boxShadow: '0 18px 40px rgba(0,0,0,.3)'}}>
          <span style={{...TIPO, fontSize: 54, color: C.navy, letterSpacing: '-0.02em'}}>
            MATRIZ – CENTRO{f >= F(T.avenida) - 2 ? <span style={{opacity: prog(f, F(T.avenida) - 2, F(T.avenida) + 8)}}> · AV. BRASIL</span> : null}
          </span>
        </div>
        <div style={{position: 'absolute', left: 540 - lerp(80, 520, linha2) / 2, top: 915, width: lerp(80, 520, linha2), height: 100, borderRadius: 50, background: C.red, overflow: 'hidden',
          display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: clamp01(linha2 * 2)}}>
          <span style={{...TIPO, fontSize: 50, color: C.white, letterSpacing: '-0.01em'}}>VILA RICA – MT</span>
        </div>
      </div>
      <Obj f={f} id="presente_azul" h={430} cx={250} cy={1580} at={F(14.95)} de="cima" sombra rot={-3} out={out} sai="baixo" float={0.4} />
      <Obj f={f} id="presente_amarelo" h={330} cx={840} cy={1640} at={F(15.2)} de="cima" sombra rot={4} out={out} sai="baixo" float={0.4} />
      <Obj f={f} id="sacola" h={560} cx={560} cy={1560} at={F(15.45)} de="cima" sombra rot={-2} out={out} sai="baixo" float={0.4} />
      <Obj f={f} id="gorro" h={190} cx={260} cy={1300} at={F(16.0)} de="cima" rot={-10} out={out} sai="baixo" float={0.4} />
      <Obj f={f} id="laco" h={260} cx={960} cy={1240} at={F(T.vila)} de="zoom" dof={3} z={1.4} rot={14} out={out} />
    </AbsoluteFill>
  );
};

/* ============ 7. A gente espera por você! (18,2 – 20,1 s) ============ */
const Espera: React.FC<{f: number}> = ({f}) => {
  const a = F(18.2);
  const card = pop(f, a, {damping: 16, stiffness: 150});
  const out = F(19.85);
  const sai = prog(f, out, out + 14, EASE.inOut);
  const wA = 620, hA = wA / OAR.aberto2_0;
  const base = 1610;
  const est = prog(f, a + 14, a + 50, EASE.out);
  return (
    <AbsoluteFill>
      <Fundo cor={C.red} luz="rgba(255,255,255,.18)" />
      <Palavra f={f} at={F(T.gente) - 4} out={out} txt="A GENTE ESPERA" size={fit('A GENTE ESPERA', 120)} cor={C.white} top={220} />
      <Palavra f={f} at={F(T.voce) - 8} out={out + 2} txt="POR VOCÊ!" size={170} cor={C.yellow} top={370} sombra />
      <Forma cx={540} cy={lerp(1270, 960, sai)} w={lerp(900 * card, 2600, sai)} h={lerp(900 * card, 2600, sai)} r={lerp(450 * card, 1300, sai)} cor={sai > 0 ? C.navy : C.cream} />
      {sai < 0.35 ? (
        <div style={{position: 'absolute', inset: 0, opacity: 1 - sai * 3}}>
          <div style={{position: 'absolute', left: 540 - 380, top: base - hA - 380, width: 760, height: 700, opacity: est, mixBlendMode: 'multiply',
            background: 'radial-gradient(ellipse 50% 50% at 50% 55%, rgba(255,214,120,.9), transparent 70%)'}} />
          <Obj f={f} id="estrela" h={lerp(150, 300, est)} cx={540} cy={lerp(base - hA + 40, base - hA - 170, est)} at={a + 14} de="zoom" float={0.5} />
          <Obj f={f} id="aberto2_0" h={hA} cx={540} cy={base - hA / 2} at={a + 4} de="baixo" sombra float={0} />
          <Obj f={f} id="aberto2_1" h={300} cx={800} cy={1010} at={a + 10} de="dir" rot={10} />
          <Obj f={f} id="aberto2_2" h={250} cx={290} cy={1040} at={a + 12} de="esq" rot={-14} />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/* ============ 8. Final: Natal da BIG+ (20,08 – 25 s) ============ */
const Final: React.FC<{f: number}> = ({f}) => {
  const es = pop(f, F(T.natal) - 6, {damping: 11, stiffness: 150});
  const sl = prog(f, F(T.amor) - 8, F(T.amor) + 14);
  const lg = pop(f, F(T.economia) + 10, {damping: 12, stiffness: 170});
  const wpp = prog(f, F(T.fim) - 8, F(T.fim) + 10);
  const esW = 760;
  const a = F(20.08);
  return (
    <AbsoluteFill>
      <Fundo cor={C.navy} luz="rgba(80,120,255,.28)" />
      <Neve f={f} n={45} op={0.45} />
      <Pendente f={f} id="bolas_0" h={170} x={95} len={330} at={a + 8} topo={40} />
      <Pendente f={f} id="bolas_1" h={150} x={990} len={250} at={a + 14} topo={40} />
      <Galho f={f} w={760} cx={260} cy={70} at={a} de="esq" rot={8} />
      <Galho f={f} w={760} cx={830} cy={60} at={a + 4} de="dir" rot={-6} espelho />
      {f >= F(T.natal) - 6 ? (
        <Img src={staticFile('brand/escudo.png')} style={{position: 'absolute', left: 540 - esW / 2, top: 200, width: esW, opacity: clamp01(es * 2),
          transform: `scale(${0.4 + es * 0.6}) rotate(${(1 - es) * -8}deg)`, filter: `blur(${(1 - clamp01(es)) * 10}px) drop-shadow(0 24px 40px rgba(0,0,0,.45))`}} />
      ) : null}
      <Brilhos f={f} f0={F(T.natal) + 4} cx={540} cy={470} seed="es" raio={600} n={28} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 820, textAlign: 'center', opacity: sl, filter: `blur(${(1 - sl) * 12}px)`, transform: `translateY(${(1 - sl) * 30}px)`}}>
        <span style={{fontFamily: 'Fraunces', fontWeight: 700, fontSize: 84, color: C.white, letterSpacing: '-0.02em'}}>Mais amor, mais economia.</span>
      </div>
      {f >= F(T.economia) + 10 ? <Logo w={620} y={1000} sc={0.5 + lg * 0.5} op={clamp01(lg * 2)} /> : null}
      <div style={{position: 'absolute', left: 540 - lerp(120, 820, wpp) / 2, top: 1340, width: lerp(120, 820, wpp), height: 130, borderRadius: 65, background: C.yellow, overflow: 'hidden',
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, opacity: clamp01(wpp * 2), boxShadow: '0 18px 40px rgba(0,0,0,.35)'}}>
        <svg width="64" height="64" viewBox="0 0 32 32"><circle cx="16" cy="16" r="15" fill="#25D366" /><path d="M10 22l1-3.5a7 7 0 1 1 2.6 2.5z" fill="none" stroke="#fff" strokeWidth="2" /><path d="M13.5 12.5c.3 2 2.2 4.2 4.5 5l1-1.2 1.6.8c-.4 1.4-1.6 1.9-2.6 1.6-2.7-.8-5-3.3-5.4-5.6-.2-1 .4-2.1 1.7-2.4l.7 1.6z" fill="#fff" /></svg>
        <span style={{...TIPO, fontSize: 62, color: C.navy, letterSpacing: '-0.02em'}}>(66) 98436-0562</span>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1505, textAlign: 'center', opacity: wpp}}>
        <span style={{...TIPO, fontWeight: 800, fontSize: 36, color: C.yellow, letterSpacing: '0.02em'}}>MATRIZ – CENTRO · AV. BRASIL · VILA RICA/MT</span>
      </div>
      <Obj f={f} id="presente_amarelo" h={380} cx={70} cy={1760} at={a + 20} de="esq" dof={8} z={1.7} rot={-10} />
      <Obj f={f} id="presente_azul" h={420} cx={1020} cy={1760} at={a + 26} de="dir" dof={8} z={1.7} rot={8} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 1820, textAlign: 'center', opacity: prog(f, F(T.fim), F(T.fim) + 20)}}>
        <span style={{...TIPO, fontWeight: 800, fontSize: 30, color: 'rgba(255,255,255,.85)', letterSpacing: 0}}>*Consulte os produtos participantes na loja.</span>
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
  {de: F(10.15), ate: F(14.47), C: Agenda},
  {de: F(14.45), ate: F(18.22), C: Endereco},
  {de: F(18.2), ate: F(20.1), C: Espera},
  {de: F(20.08), ate: 1500, C: Final},
];

export const Main: React.FC = () => {
  const f = useCurrentFrame();
  const imp = [F(T.big), F(T.cento), F(T.dois), F(T.tres), F(T.natal)].reduce((a, t) => a + Math.max(0, 1 - Math.abs(f - t - 3) / 8) * 0.012, 0);
  return (
    <AbsoluteFill style={{background: C.navy, overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${1.0 + imp})`}}>
        {CENAS.filter((c) => f >= c.de && f < c.ate).map(({C: Cena, de, ate}) => (
          <AbsoluteFill key={de} style={{transform: `scale(${1 + ((f - de) / (ate - de)) * 0.03})`}}>
            <Cena f={f} />
          </AbsoluteFill>
        ))}
      </AbsoluteFill>
      <FitaWipe f={f} at={F(1.98)} />
      <FitaWipe f={f} at={F(18.06)} inv />
    </AbsoluteFill>
  );
};
