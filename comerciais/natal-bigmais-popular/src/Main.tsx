import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {C, OAR, T, s} from './config';
import {Bola, Burst, EscudoNatal, FitaWipe, Forma, Fundo, FundoAzul, Galho, Palavra, PalavraDir, Particulas, Peca, Pilula, TIPO, fit} from './lib/pecas';
import {EASE, clamp01, lerp, pop, prog, tw} from './lib/motion';

// v4: narração refeita ("Loja Um e Loja Dois"). Os tempos do código continuam escritos na régua
// da narração v2 (T); REMAP leva cada um para o mesmo ponto da fala nova (narracao-completa-v3-lojas.mp3).
const REMAP: [number, number][] = [
  [0, 0], [2.24, 2.24], [2.44, 2.399], [3.12, 3.0], [3.72, 3.639], [4.08, 4.239], [5.08, 5.039],
  [5.52, 5.439], [6.12, 6.039], [6.96, 6.959], [7.92, 7.919], [8.48, 8.399], [8.72, 8.759],
  [9.44, 9.519], [10.08, 9.999], [11.12, 10.799], [11.96, 11.879], [12.29, 12.159], [12.56, 12.479],
  [13.28, 13.159], [13.6, 13.439], [14.29, 14.159], [14.8, 14.679], [15.8, 15.599], [16.2, 16.479],
  [16.56, 16.879], [16.96, 17.279], [17.48, 17.812], [18.29, 18.719], [18.8, 19.039], [19.28, 19.559],
  [20.07, 20.319], [20.72, 21.039], [21.64, 22.279], [22.4, 23.039], [23.44, 23.839], [25, 25],
];
const remap = (k: number) => {
  for (let i = 1; i < REMAP.length; i++) {
    const [a0, b0] = REMAP[i - 1], [a1, b1] = REMAP[i];
    if (k <= a1) return b0 + ((k - a0) * (b1 - b0)) / (a1 - a0);
  }
  return k;
};
const F = (k: number) => s(remap(k));

/*
 * v3 — revisão de motion (briefing "agência premium").
 * Safe zones 1080×1920: nada essencial acima de y 280 nem abaixo de y 1580.
 * Logo fixa: 30% da largura (324 px), centrada na base, topo em y 1356.
 */
const LOGO = {w: 324, top: 1386};
const LOGO_AR = 1959 / 1010;
const NAVY_TXT = '#14246B';

/* Pedestal azul (semicírculo) onde a logo fixa assenta nas cenas claras. */
const Pedestal: React.FC<{f: number; de: number; ate?: number; sobe?: boolean}> = ({f, de, ate = 1e9, sobe = true}) => {
  const e = sobe ? prog(f, de, de + 30, EASE.troca) : 1;
  const g = prog(f, ate, ate + 30, EASE.troca);
  const d = lerp(1760, 4400, g);
  return <Forma cx={540} cy={lerp(lerp(2900, 2180, e), 960, g)} w={d} h={d} r={d / 2} cor={C.navy} />;
};

/* Rodapé legal: fundo azul sólido, y ≈ 1548, texto ≥ 18 px. */
const Rodape: React.FC<{f: number; de: number; ate?: number}> = ({f, de, ate = 1e9}) => {
  const o = prog(f, de, de + 14) * (1 - prog(f, ate, ate + 8));
  if (o <= 0) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 1566, display: 'flex', justifyContent: 'center', opacity: o}}>
      <div style={{background: C.navyDeep, borderRadius: 14, padding: '8px 22px'}}>
        <span style={{...TIPO, fontWeight: 800, fontSize: 31, color: '#FFFFFF', letterSpacing: '0.005em'}}>*Consulte os produtos participantes na loja.</span>
      </div>
    </div>
  );
};

/* ============ 1. HO, HO, HO! (0 – 2,55 s) ============ */
const Ho: React.FC<{f: number}> = ({f}) => {
  const out = F(2.42);
  return (
    <AbsoluteFill>
      <FundoAzul cy={900} />
      <Particulas f={f} />
      {/* ornamentos do topo em duas camadas */}
      <Peca f={f} id="estrela" h={170} cx={860} cy={150} at={2} de="zoom" dof={3.5} op={0.7} rot={12} float={0.6} />
      <Bola f={f} id="bolas_2" h={190} x={300} len={150} at={4} tras />
      <Bola f={f} id="bolas_0" h={170} x={120} len={250} at={8} />
      <Bola f={f} id="bolas_1" h={150} x={965} len={330} at={12} />
      {['HO,', 'HO,', 'HO!'].map((t, i) => (
        <PalavraDir key={i} id={`ho${i}`} f={f} at={F(T.ho[i]) - 4} out={out + i * 2} txt={t} size={300} cor={i === 2 ? C.yellow : C.white} top={560 + i * 300} />
      ))}
      <Peca f={f} id="gorro" h={270} cx={330} cy={480} at={F(T.ho[0]) + 6} de="cima" rot={-16} mola={170} float={0.4} giro={8} out={out} />
    </AbsoluteFill>
  );
};

/* ============ 2. O Papai Noel chegou na BIG+ (2,45 – 4,82 s) ============ */
const Chegou: React.FC<{f: number}> = ({f}) => {
  const e = prog(f, F(2.3), F(2.9), EASE.arcoIn); // arco creme entra em 0,6 s
  const x = prog(f, F(4.42), F(4.82), EASE.arcoOut); // e sai em 0,4 s tomando a tela
  const d = lerp(1600, 4300, x);
  const out = F(4.38);
  return (
    <AbsoluteFill>
      <FundoAzul cy={1100} />
      <Particulas f={f} />
      <Bola f={f} id="bolas_0" h={170} x={120} len={250} at={F(2.45)} out={out} />
      <Bola f={f} id="bolas_1" h={150} x={965} len={330} at={F(2.45)} out={out} />
      <Palavra f={f} at={F(T.papai) - 4} out={out} txt="O PAPAI NOEL" size={96} cor={C.white} top={300} />
      <Palavra f={f} at={F(T.chegou) - 4} out={out + 2} txt="CHEGOU NA" size={96} cor={C.yellow} top={415} />
      <Forma cx={540} cy={lerp(lerp(2800, 1620, e), 960, x)} w={d} h={d} r={d / 2} cor={C.cream} />
      <Galho f={f} w={900} cx={540} cy={1330} at={F(2.85)} de="esq" dof={6} out={out} />
      <Peca f={f} id="presente_azul" h={260} cx={95} cy={1180} at={F(2.95)} de="esq" dof={6} out={out} giro={10} />
      <Peca f={f} id="presente_amarelo" h={220} cx={990} cy={1200} at={F(3.05)} de="dir" dof={6} out={out} giro={10} />
      <Peca f={f} id="gorro" h={200} cx={895} cy={905} at={F(T.popular) + 4} de="cima" rot={20} mola={170} float={0.3} giro={6} out={out} />
    </AbsoluteFill>
  );
};

/* ============ 3. PROMOÇÕES JAMAIS VISTAS! — o presente se abre (4,78 – 7,42 s) ============ */
const Promocoes: React.FC<{f: number}> = ({f}) => {
  const a = F(4.8);
  const out = F(7.08);
  const abre = F(T.vistas) + 2;
  const base = 1300;
  // caixa fechada cai e amassa ao tocar o pedestal
  const cai = pop(f, a + 1, {damping: 11, stiffness: 160});
  const tq = f - a - 9;
  const sq = tq > 0 ? 1 + 0.07 * Math.sin(clamp01(tq / 12) * Math.PI) * Math.exp(-tq / 20) : 1;
  const hF = 440, wF = OAR.presente_azul * hF;
  const tremor = f < abre && f > abre - 18 ? Math.sin(f * 2.3) * 3 * prog(f, abre - 18, abre) : 0;
  // caixa aberta: base + papel dourado em parallax 1,2×
  const wA = 560, hA = wA / OAR.caixa_base;
  const vida = Math.sin((f - abre) / 30) * 8;
  const papelSobe = tw(f, abre, abre + 42, 0, 1, EASE.backOut);
  const tp = tw(f, abre, abre + 42, 0, 1, EASE.backOut); // tampa 0,7 s com overshoot
  const luz = prog(f, abre, abre + 10) * (1 - prog(f, abre + 30, abre + 80) * 0.6);
  const sai = prog(f, F(7.0), F(7.42), EASE.troca);
  return (
    <AbsoluteFill>
      <Fundo cor={C.cream} luz="rgba(255,255,255,.65)" />
      <Palavra f={f} at={a} out={out} txt="PROMOÇÕES" size={fit('PROMOÇÕES', 160)} cor={C.navy} top={290} />
      <Palavra f={f} at={F(T.jamais) - 6} out={out + 2} txt="JAMAIS" size={150} cor={C.blue} top={455} />
      <Palavra f={f} at={F(T.vistas) - 6} out={out + 4} txt="VISTAS!" size={150} cor={C.red} top={610} />
      <div style={{position: 'absolute', left: 540 - 520, top: base - hA - 420, width: 1040, height: 900, opacity: luz, mixBlendMode: 'multiply',
        background: 'radial-gradient(ellipse 48% 52% at 50% 62%, rgba(255,214,110,.9), rgba(255,200,60,.25) 50%, transparent 75%)'}} />
      {f < abre ? (
        <>
          <div style={{position: 'absolute', left: 540 - wF * 0.42, width: wF * 0.84, top: base - 18, height: 36, borderRadius: '50%', background: 'rgba(0,0,0,.45)', filter: 'blur(18px)', opacity: clamp01(cai)}} />
          <div style={{position: 'absolute', left: 540 - wF / 2 + tremor, top: lerp(-600, base - hF, cai), width: wF, height: hF, transform: `perspective(1400px) rotateY(${Math.sin(f / 60) * 7}deg) scale(${1 / sq}, ${sq})`, transformOrigin: '50% 100%'}}>
            <Img src={staticFile('obj/presente_azul.png')} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', filter: 'drop-shadow(0 12px 24px rgba(0,0,0,.35))'}} />
          </div>
        </>
      ) : (
        <>
          <div style={{position: 'absolute', left: 540 - wA * 0.42, width: wA * 0.84, top: base - 18, height: 36, borderRadius: '50%', background: 'rgba(0,0,0,.45)', filter: 'blur(18px)'}} />
          <Img src={staticFile('obj/caixa_papel.png')} style={{position: 'absolute', left: 540 - wA / 2, top: base - hA + vida * 1.2 - papelSobe * 34, width: wA, height: hA, filter: 'drop-shadow(0 12px 24px rgba(0,0,0,.3))'}} />
          <Img src={staticFile('obj/caixa_base.png')} style={{position: 'absolute', left: 540 - wA / 2, top: base - hA + vida, width: wA, height: hA, filter: 'drop-shadow(0 12px 24px rgba(0,0,0,.35))'}} />
          {/* tampa gira em 3D e voa */}
          <div style={{position: 'absolute', width: 330, height: 330 / OAR.aberto2_1, left: lerp(375, 725, tp), top: lerp(base - hA - 60, 900, tp) + Math.sin(f / 22) * 8, perspective: 1000}}>
            <Img src={staticFile('obj/aberto2_1.png')} style={{width: '100%', height: '100%', transform: `rotateX(${lerp(0, 38, tp)}deg) rotateY(${lerp(0, -28, tp)}deg) rotate(${lerp(-12, 16, tp)}deg)`,
              filter: `blur(${clamp01(1 - tp) * 8}px) drop-shadow(0 12px 24px rgba(0,0,0,.35))`}} />
          </div>
          <Img src={staticFile('obj/aberto2_2.png')} style={{position: 'absolute', width: 290, left: lerp(395, 25, tp), top: lerp(base - hA - 40, 930, tp) + Math.sin(f / 18) * 9,
            transform: `rotate(${lerp(30, -12, tp)}deg)`, filter: `blur(${clamp01(1 - tp) * 8}px) drop-shadow(0 12px 24px rgba(0,0,0,.35))`}} />
          <Burst f={f} f0={abre} cx={540} cy={base - hA + 40} seed="tampa" />
        </>
      )}
      <Pedestal f={f} de={a} ate={F(7.0)} />
      {/* fecha no azul sem quadro vazio */}
      <div style={{position: 'absolute', inset: 0, background: C.navy, opacity: prog(f, F(7.3), F(7.42)) * sai}} />
    </AbsoluteFill>
  );
};

/* ============ 4. É ISSO MESMO! DESCONTOS DE ATÉ 90% (7,30 – 10,52 s) ============ */
const Descontos: React.FC<{f: number}> = ({f}) => {
  const ini = F(7.78);
  const trava = ini + 54; // contador 0,9 s → trava em ~8,68 s ("noventa") e segura ~1,8 s
  const n = Math.round(interpolate(f, [ini, trava], [0, 90], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE.conta}));
  const pc = prog(f, ini - 4, ini + 8);
  const pulso = f >= trava ? 1 + 0.08 * Math.sin(clamp01((f - trava) / 18) * Math.PI) : 1;
  const out = F(10.3);
  const vem = prog(f, F(10.3), F(10.52), EASE.in);
  return (
    <AbsoluteFill>
      <FundoAzul cy={1120} />
      <Particulas f={f} />
      <Bola f={f} id="bolas_2" h={180} x={250} len={980} at={F(7.4)} imp={[trava + 3]} out={out} tras />
      <Bola f={f} id="bolas_1" h={180} x={850} len={1060} at={F(7.5)} imp={[trava + 5]} out={out} tras />
      <Bola f={f} id="bolas_0" h={190} x={130} len={720} at={F(7.45)} imp={[trava]} out={out} />
      <Bola f={f} id="bolas_1" h={170} x={955} len={800} at={F(7.55)} imp={[trava + 2]} out={out} />
      <Palavra f={f} at={F(7.3)} out={out} txt="É ISSO MESMO!" size={96} cor={C.yellow} top={300} />
      <Palavra f={f} at={F(7.72)} out={out + 2} txt="DESCONTOS" size={fit('DESCONTOS', 148)} cor={C.white} top={410} />
      <Palavra f={f} at={F(7.82)} out={out + 3} txt="DE ATÉ" size={78} cor={C.yellow} top={560} />
      {f >= ini - 4 && f < out + 12 ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 640, display: 'flex', justifyContent: 'center', opacity: pc * (1 - prog(f, out, out + 10)),
          filter: `blur(${(1 - pc) * 14 + prog(f, out, out + 10) * 18}px)`, transform: `scale(${pulso})`}}>
          <span style={{...TIPO, fontSize: 290, color: C.yellow, textShadow: '0 16px 40px rgba(0,0,0,.35)', fontVariantNumeric: 'tabular-nums'}}>{n}%</span>
        </div>
      ) : null}
      <Palavra f={f} at={trava + 4} out={out} txt="EM PRODUTOS SELECIONADOS" size={40} cor={C.white} top={930} peso={800} />
      <div style={{position: 'absolute', inset: 0, transform: `scale(${1 + vem * 7})`, transformOrigin: '540px 1150px', filter: vem > 0 ? `blur(${vem * 8}px)` : undefined}}>
        <Peca f={f} id="sacola" h={330} cx={540} cy={1170} at={F(7.32)} de="baixo" rot={-3} chao mola={130} />
      </div>
      <Rodape f={f} de={trava + 8} ate={out} />
      <div style={{position: 'absolute', inset: 0, background: C.yellow, opacity: prog(f, F(10.4), F(10.52))}} />
    </AbsoluteFill>
  );
};

/* ============ 5. ANOTE NA SUA AGENDA — calendário 3D, 22 E 23 (10,45 – 14,68 s) ============ */
const CAL = {h: 740, cx: 540, top: 548};
const Agenda: React.FC<{f: number}> = ({f}) => {
  const a = F(10.45);
  const out = F(14.2);
  const w = CAL.h * OAR.calendario;
  const left = CAL.cx - w / 2;
  const page = {x: 0.122 * w, y: 0.27 * CAL.h, w: 0.84 * w, h: 0.655 * CAL.h};
  const head = {x: 0.076 * w, y: 0.05 * CAL.h, w: 0.86 * w, h: 0.22 * CAL.h};
  const cai = pop(f, a, {damping: 14, stiffness: 120});
  const voa = prog(f, out, out + 18, EASE.in);
  const datas = pop(f, F(T.vinte1) - 4, {damping: 11, stiffness: 200}); // "22 E 23" juntos, segura ~2 s
  const ry = -8 + Math.sin((f - a) / 70) * 2.5;
  return (
    <AbsoluteFill>
      <Fundo cor={C.yellow} luz="rgba(255,255,255,.45)" />
      <Palavra f={f} at={a} out={out} txt="ANOTE NA" size={100} cor={C.navy} top={290} />
      <Palavra f={f} at={a + 8} out={out + 2} txt="SUA AGENDA!" size={fit('SUA AGENDA!', 116)} cor={C.red} top={392} />
      <Galho f={f} w={620} cx={130} cy={1250} at={a + 10} de="esq" dof={6} out={out} />
      <Peca f={f} id="bolas_1" h={200} cx={985} cy={1210} at={a + 16} de="dir" dof={6} out={out} giro={8} />
      {/* sombra de contato escura */}
      <div style={{position: 'absolute', left: CAL.cx - w * 0.44, width: w * 0.88, top: CAL.top + CAL.h - 36, height: 64, borderRadius: '50%', background: 'rgba(40,24,0,.55)', filter: 'blur(30px)', opacity: clamp01(cai) * (1 - voa)}} />
      <div style={{position: 'absolute', left, top: CAL.top, width: w, height: CAL.h, perspective: 1600,
        transform: `translateY(${(1 - cai) * -1400 - voa * 1700}px) rotate(${(1 - cai) * -9 + voa * 12}deg)`, filter: voa > 0 ? `blur(${voa * 14}px)` : undefined}}>
        <div style={{position: 'absolute', inset: 0, transform: `rotateY(${ry}deg)`, transformStyle: 'preserve-3d'}}>
          <Img src={staticFile('obj/calendario.png')} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', filter: 'drop-shadow(0 12px 24px rgba(60,40,0,.35))'}} />
          <div style={{position: 'absolute', left: head.x, top: head.y, width: head.w, height: head.h, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden'}}>
            <span style={{...TIPO, fontSize: 76, color: C.white, letterSpacing: '0.03em', opacity: prog(f, a + 10, a + 22), transform: `translateY(${(1 - prog(f, a + 10, a + 22, EASE.expo)) * 50}px)`, display: 'inline-block'}}>DEZEMBRO</span>
          </div>
          <div style={{position: 'absolute', left: page.x, top: page.y, width: page.w, height: page.h, overflow: 'hidden'}}>
            <div style={{position: 'absolute', left: 0, right: 0, top: 46, textAlign: 'center', opacity: prog(f, F(T.dias) - 8, F(T.dias) + 4)}}>
              <span style={{...TIPO, fontSize: 46, color: C.red, letterSpacing: '0.02em'}}>SÓ NOS DIAS</span>
            </div>
            {f >= F(T.vinte1) - 4 ? (
              <div style={{position: 'absolute', inset: 0, paddingTop: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16,
                opacity: clamp01(datas * 2), transform: `scale(${0.6 + 0.4 * datas})`, filter: `blur(${(1 - clamp01(datas)) * 10}px)`}}>
                <span style={{...TIPO, fontSize: 172, color: C.navy, letterSpacing: '-0.05em'}}>22</span>
                <span style={{...TIPO, fontSize: 76, color: NAVY_TXT}}>E</span>
                <span style={{...TIPO, fontSize: 172, color: C.navy, letterSpacing: '-0.05em'}}>23</span>
              </div>
            ) : null}
          </div>
        </div>
        <Peca f={f} id="laco" h={190} cx={w + 45} cy={-35} at={a + 18} de="zoom" rot={18} float={0.3} giro={6} />
      </div>
      <Pedestal f={f} de={a} ate={F(14.18)} sobe={false} />
    </AbsoluteFill>
  );
};

/* ============ 6. VEM PRA BIG+ — unidade e endereço (14,60 – 18,30 s) ============ */
const Endereco: React.FC<{f: number}> = ({f}) => {
  const out = F(18.1);
  return (
    <AbsoluteFill>
      <FundoAzul cy={1080} />
      <Particulas f={f} />
      <Palavra f={f} at={F(14.6)} out={F(16.45)} txt="VEM PRA BIG+" size={fit('VEM PRA BIG+', 120)} cor={C.yellow} top={290} />
      <Pilula f={f} at={F(T.matriz) - 4} txt="LOJA 1 E LOJA 2" top={440} w={560} out={out} />
      <Pilula f={f} at={F(T.avenida) - 4} txt="AV. BRASIL · VILA RICA – MT" top={560} w={880} size={44} out={out} />
      <Peca f={f} id="presente_azul" h={300} cx={190} cy={1130} at={F(14.75)} de="esq" dof={6} out={out} sai="esq" />
      <Peca f={f} id="gorro" h={150} cx={200} cy={955} at={F(15.0)} de="cima" dof={6} rot={-10} out={out} sai="esq" />
      <Peca f={f} id="presente_amarelo" h={240} cx={895} cy={1160} at={F(14.85)} de="dir" dof={6} out={out} sai="dir" />
      <Peca f={f} id="sacola" h={420} cx={545} cy={1070} at={F(14.62)} de="baixo" chao rot={-2} out={out} sai="baixo" />
    </AbsoluteFill>
  );
};

/* ============ 7. A gente espera por você! — arco creme (18,18 – 20,20 s) ============ */
const Espera: React.FC<{f: number}> = ({f}) => {
  const a = F(18.2);
  const e = prog(f, F(18.08), F(18.58), EASE.troca); // arco creme 0,5 s
  const x = prog(f, F(19.72), F(20.2), EASE.troca);
  const cyArco = lerp(lerp(2900, 1760, e), 2900, x);
  const out = F(19.75);
  const wA = 480, hA = wA / OAR.caixa_base;
  const base = 1300 + (cyArco - 1760);
  const est = prog(f, a + 14, a + 54, EASE.expo);
  return (
    <AbsoluteFill>
      <FundoAzul cy={1000} />
      <Particulas f={f} />
      <Palavra f={f} at={F(T.gente) - 4} out={out} txt="A GENTE ESPERA" size={fit('A GENTE ESPERA', 112)} cor={C.white} top={300} />
      <Palavra f={f} at={F(T.voce) - 8} out={out + 2} txt="POR VOCÊ!" size={160} cor={C.yellow} top={420} sombra />
      <Forma cx={540} cy={cyArco} w={1720} h={1720} r={860} cor={C.cream} />
      {e > 0.3 ? (
        <>
          <div style={{position: 'absolute', left: 540 - 340, top: base - hA - 330, width: 680, height: 600, opacity: est * (1 - x), mixBlendMode: 'multiply',
            background: 'radial-gradient(ellipse 50% 50% at 50% 55%, rgba(255,214,120,.9), transparent 70%)'}} />
          <Peca f={f} id="estrela" h={lerp(120, 210, est)} cx={540} cy={lerp(base - hA + 40, base - hA - 120, est)} at={a + 14} de="zoom" float={0.5} giro={20} out={out} />
          <div style={{position: 'absolute', left: 540 - wA * 0.42, width: wA * 0.84, top: base - 16, height: 32, borderRadius: '50%', background: 'rgba(0,0,0,.4)', filter: 'blur(16px)'}} />
          <Img src={staticFile('obj/caixa_papel.png')} style={{position: 'absolute', left: 540 - wA / 2, top: base - hA + Math.sin(f / 30) * 9.6, width: wA, height: hA, filter: 'drop-shadow(0 12px 24px rgba(0,0,0,.3))'}} />
          <Img src={staticFile('obj/caixa_base.png')} style={{position: 'absolute', left: 540 - wA / 2, top: base - hA + Math.sin(f / 30) * 8, width: wA, height: hA, filter: 'drop-shadow(0 12px 24px rgba(0,0,0,.35))'}} />
          <Peca f={f} id="aberto2_1" h={190} cx={860} cy={base - hA - 20} at={a + 10} de="dir" rot={12} out={out} />
          <Peca f={f} id="aberto2_2" h={170} cx={215} cy={base - hA} at={a + 12} de="esq" rot={-14} out={out} />
        </>
      ) : null}
    </AbsoluteFill>
  );
};

/* ============ 8. Natal da BIG+ — fecho (20,10 – 25 s) ============ */
const Final: React.FC<{f: number}> = ({f}) => {
  const a = F(20.1);
  const es = pop(f, F(T.natal) - 6, {damping: 11, stiffness: 150});
  const sl = prog(f, F(T.amor) - 8, F(T.amor) + 14, EASE.expo);
  const tel = F(21.5);
  const wpp = prog(f, tel, tel + 18, EASE.expo);
  const esW = 620;
  return (
    <AbsoluteFill>
      <FundoAzul cy={620} />
      <Particulas f={f} />
      <Galho f={f} w={720} cx={230} cy={70} at={a} de="esq" rot={8} dof={6} />
      <Galho f={f} w={720} cx={860} cy={60} at={a + 4} de="dir" rot={-6} dof={6} espelho />
      <Bola f={f} id="bolas_2" h={170} x={250} len={170} at={a + 6} topo={30} tras />
      <Bola f={f} id="bolas_0" h={160} x={105} len={300} at={a + 8} topo={30} />
      <Bola f={f} id="bolas_1" h={150} x={975} len={250} at={a + 14} topo={30} />
      {f >= F(T.natal) - 6 ? (
        <div style={{position: 'absolute', left: 540 - esW / 2, top: 300, opacity: clamp01(es * 2),
          transform: `scale(${0.4 + es * 0.6}) rotate(${(1 - es) * -8}deg)`, filter: es < 0.98 ? `blur(${(1 - clamp01(es)) * 10}px)` : undefined}}>
          <EscudoNatal w={esW} f={f} />
        </div>
      ) : null}
      <div style={{position: 'absolute', left: 0, right: 0, top: 812, textAlign: 'center', opacity: sl, filter: `blur(${(1 - sl) * 12}px)`, transform: `translateY(${(1 - sl) * 30}px)`}}>
        <span style={{...TIPO, fontWeight: 800, fontSize: 62, color: C.white, letterSpacing: '-0.02em'}}>Mais amor, mais economia.</span>
      </div>
      <div style={{position: 'absolute', left: 540 - lerp(120, 800, wpp) / 2, top: 912, width: lerp(120, 800, wpp), height: 120, borderRadius: 60, background: C.yellow, overflow: 'hidden',
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, opacity: clamp01(wpp * 2), boxShadow: '0 12px 24px rgba(0,0,0,.35)'}}>
        <svg width="60" height="60" viewBox="0 0 32 32"><circle cx="16" cy="16" r="15" fill="#25D366" /><path d="M10 22l1-3.5a7 7 0 1 1 2.6 2.5z" fill="none" stroke="#fff" strokeWidth="2" /><path d="M13.5 12.5c.3 2 2.2 4.2 4.5 5l1-1.2 1.6.8c-.4 1.4-1.6 1.9-2.6 1.6-2.7-.8-5-3.3-5.4-5.6-.2-1 .4-2.1 1.7-2.4l.7 1.6z" fill="#fff" /></svg>
        <span style={{...TIPO, fontSize: 58, color: NAVY_TXT, letterSpacing: '-0.02em'}}>(66) 98436-0562</span>
      </div>
      <div style={{position: 'absolute', left: 60, right: 60, top: 1062, textAlign: 'center', opacity: prog(f, tel + 8, tel + 24)}}>
        <div style={{...TIPO, fontWeight: 800, fontSize: 50, color: C.yellow, letterSpacing: '0.02em'}}>LOJA 1 E LOJA 2</div>
        <div style={{...TIPO, fontWeight: 800, fontSize: 44, color: C.white, letterSpacing: '0.01em', marginTop: 14}}>AV. BRASIL · VILA RICA – MT</div>
      </div>
      <Peca f={f} id="presente_amarelo" h={240} cx={80} cy={1300} at={a + 20} de="esq" dof={6} giro={10} />
      <Peca f={f} id="presente_azul" h={260} cx={1000} cy={1300} at={a + 26} de="dir" dof={6} giro={10} />
      <Rodape f={f} de={tel + 10} />
    </AbsoluteFill>
  );
};

/* ============ Logo: revelação grande com flare → vira assinatura fixa na base ============ */
const LogoGlobal: React.FC<{f: number}> = ({f}) => {
  const r0 = F(T.big) - 4;
  if (f < r0) return null;
  const p = pop(f, r0, {damping: 12, stiffness: 160});
  const m = prog(f, F(4.42), F(4.86), EASE.troca);
  const wBig = 820, cyBig = 1130;
  const wFix = LOGO.w, cyFix = LOGO.top + LOGO.w / LOGO_AR / 2;
  const w = lerp(wBig * (0.55 + 0.45 * p), wFix, m);
  const h = w / LOGO_AR;
  const cy = lerp(cyBig + (1 - p) * 160, cyFix, m);
  const bate = [F(T.big2), F(T.bigmais)].reduce((acc, t) => acc + (f >= t ? 0.06 * Math.sin(clamp01((f - t) / 16) * Math.PI) : 0), 0);
  const t = f - r0;
  const flare = m < 1 ? Math.exp(-Math.max(0, t - 4) / 22) * clamp01(t / 4) * (1 - m) : 0;
  const varre = clamp01((t - 2) / 28); // faixa de luz atravessa a logo
  const fade = (1 - prog(f, F(4.82), F(4.9))) || 0;
  return (
    <>
      {flare > 0.01 ? (
        <>
          <div style={{position: 'absolute', left: 540 - 700, top: cy - 520, width: 1400, height: 1040, opacity: flare, mixBlendMode: 'screen',
            background: 'radial-gradient(ellipse 40% 40% at 50% 50%, rgba(255,250,220,.95), rgba(255,215,90,.45) 35%, transparent 70%)'}} />
          <div style={{position: 'absolute', left: -200, right: -200, top: cy - 6, height: 12, opacity: flare, mixBlendMode: 'screen', filter: 'blur(3px)',
            background: 'linear-gradient(90deg, transparent, rgba(255,240,200,.9) 45%, #FFFFFF 50%, rgba(255,240,200,.9) 55%, transparent)'}} />
        </>
      ) : null}
      <div style={{position: 'absolute', left: 540 - w / 2, top: cy - h / 2, width: w, height: h, opacity: clamp01(p * 2), transform: `scale(${1 + bate})`,
        filter: `drop-shadow(0 12px 24px rgba(0,0,0,.4))`}}>
        <Img src={staticFile('brand/logo3d.png')} style={{width: '100%', height: '100%'}} />
        {varre < 1 && m < 1 ? (
          <div style={{position: 'absolute', inset: 0, mixBlendMode: 'screen', opacity: 0.85 * fade,
            WebkitMaskImage: `url(${staticFile('brand/logo3d.png')})`, WebkitMaskSize: '100% 100%', maskImage: `url(${staticFile('brand/logo3d.png')})`, maskSize: '100% 100%',
            background: `linear-gradient(105deg, transparent ${varre * 140 - 30}%, rgba(255,255,255,.95) ${varre * 140 - 15}%, transparent ${varre * 140}%)`}} />
        ) : null}
      </div>
    </>
  );
};

/* ============ montagem ============ */
const CENAS: {de: number; ate: number; C: React.FC<{f: number}>; ang: number; ox: number}[] = [
  {de: 0, ate: F(2.55), C: Ho, ang: -0.6, ox: 40},
  {de: F(2.3), ate: F(4.84), C: Chegou, ang: 0.5, ox: 60},
  {de: F(4.78), ate: F(7.44), C: Promocoes, ang: -0.4, ox: 50},
  {de: F(7.3), ate: F(10.54), C: Descontos, ang: 0.4, ox: 45},
  {de: F(10.45), ate: F(14.7), C: Agenda, ang: -0.5, ox: 55},
  {de: F(14.6), ate: F(18.32), C: Endereco, ang: 0.45, ox: 50},
  {de: F(18.06), ate: F(20.22), C: Espera, ang: -0.4, ox: 50},
  {de: F(20.1), ate: 1500, C: Final, ang: 0.3, ox: 35},
];

export const Main: React.FC = () => {
  const f = useCurrentFrame();
  const imp = [F(T.big), F(T.noventa), F(T.vinte1), F(T.natal)].reduce((a, t) => a + Math.max(0, 1 - Math.abs(f - t - 3) / 8) * 0.012, 0);
  return (
    <AbsoluteFill style={{background: C.navy, overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${1.0 + imp})`}}>
        {CENAS.filter((c) => f >= c.de && f < c.ate).map(({C: Cena, de, ate, ang, ox}) => {
          // push-in de câmera com um ângulo novo a cada beat
          const k = EASE.soft(clamp01((f - de) / (ate - de)));
          return (
            <AbsoluteFill key={de} style={{transform: `scale(${1 + k * 0.04}) rotate(${ang * k}deg)`, transformOrigin: `${ox}% 52%`}}>
              <Cena f={f} />
            </AbsoluteFill>
          );
        })}
      </AbsoluteFill>
      <LogoGlobal f={f} />
      <FitaWipe f={f} at={F(2.36)} dur={20} />
      <FitaWipe f={f} at={F(18.06)} dur={20} inv />
    </AbsoluteFill>
  );
};
