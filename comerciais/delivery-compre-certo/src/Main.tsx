import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame} from 'remotion';
import {AZUL, FPS, NAVY, S, VERDE} from './config';
import {c01, cantos, E, mola, tranco, vai} from './mov';
import {Camada, img, Logo, Mascote, Pintura, Poeira, Traco} from './pecas';

/** Tempo do quadro inteiro: as sequências 3D não mudam de imagem no meio do borrão. */
const inteiro = (t: number) => Math.floor(t * FPS + 0.02) / FPS;
const p4 = (n: number) => String(n).padStart(4, '0'), p3 = (n: number) => String(n).padStart(3, '0');
/** Câmera: zoom em torno de (ox, oy) + tranco de impacto. */
const Cam: React.FC<{z: number; ox: number; oy: number; dx?: number; dy?: number; r?: number; children: React.ReactNode}> = ({z, ox, oy, dx = 0, dy = 0, r = 0, children}) =>
  <Camada s={{transformOrigin: `${ox}px ${oy}px`, transform: `translate(${dx}px,${dy}px) scale(${z}) rotate(${r}deg)`}}>{children}</Camada>;
const Rua: React.FC<{blur?: number}> = ({blur = 0}) => <>{[-1919, 0, 1919].map((y) => <Img key={y} src={img('rua.jpg')} style={{position: 'absolute', left: -96, top: y, width: 1272, height: 1920, transform: y ? 'scaleY(-1)' : undefined, filter: blur > 0.05 ? `blur(${blur}px)` : undefined}} />)}</>;
const RuaFrente: React.FC<{blur?: number}> = ({blur = 0}) => <Img src={img('rua_fg.png')} style={{position: 'absolute', left: -96, top: 0, width: 1272, height: 1920 * 1928 / 3443, filter: blur > 0.05 ? `blur(${blur}px)` : undefined}} />;
/** Sombra no asfalto, sol vindo da esquerda: a silhueta deita para a direita. */
const Sombra: React.FC<{x: number; y: number; k: number; op: number; larg?: number}> = ({x, y, k, op, larg = 1}) => <>
  <Img src={img('pe0.png')} style={{position: 'absolute', left: x - 290, top: y - 1290, width: 580, height: 1305, transformOrigin: '290px 1290px', transform: `matrix(${k},0,${-1.05 * k},${0.07 * k},0,0)`, filter: 'brightness(0) blur(7px)', opacity: 0.55 * op}} />
  <div style={{position: 'absolute', left: x - 260 * larg, top: y - 30, width: 520 * larg, height: 56, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(0,0,0,.75), rgba(0,0,0,0))', opacity: op}} />
</>;

/* 1. O mascote gigante cai no meio da rua */
const Rua1: React.FC<{t: number}> = ({t}) => {
  const bate = 0.2, pulo = 3.2, y0 = 1132;
  const cai = t < bate ? -1500 * (1 - Math.pow(c01((t + 0.25) / (bate + 0.25)), 2)) : 0;
  const u = c01((t - pulo) / 0.36), alto = t > pulo && t < pulo + 0.36 ? -210 * 4 * u * (1 - u) : 0, chao = pulo + 0.36;
  const ag = (a: number, f: number) => {const d = t - a; return d < 0 ? 0 : f * Math.exp(-d * 9) * Math.cos(d * 24);};
  const amassa = ag(bate, 0.17) + ag(chao, 0.13) + (t > pulo - 0.14 && t < pulo ? 0.09 * Math.sin(((t - pulo + 0.14) / 0.14) * Math.PI) : 0);
  const z = vai(t, 0.2, 2.6, 1, 1.09, E.cruza) + vai(t, 3.5, 1.45, 0, 0.1, E.deriva), q = tranco(t, bate, 34) + tranco(t, chao, 26);
  const perto = 1 - c01(-(cai + alto) / 700);
  return <Cam z={z} ox={540} oy={900} dy={q} r={q * 0.018}>
    <Rua />
    <Pintura t={t} txt="ATENÇÃO" em={-0.3} ate={1.62} y0={1308} y1={1172} larg={640} />
    <Pintura t={t} txt="SANTA MÔNICA!" em={0.62} ate={1.66} y0={1512} y1={1350} larg={850} cor={VERDE} />
    <Pintura t={t} txt="O JEITO DE PEDIR" em={1.76} ate={3.02} y0={1308} y1={1172} larg={770} />
    <Pintura t={t} txt="NA FARMÁCIA" em={2.6} ate={3.06} y0={1500} y1={1326} larg={840} />
    <Pintura t={t} txt="NUNCA MAIS" em={3.14} y0={1308} y1={1172} larg={680} cor={VERDE} />
    <Pintura t={t} txt="VAI SER O MESMO!" em={4.04} y0={1500} y1={1326} larg={800} />
    <Sombra x={540} y={y0} k={0.655} op={0.35 + 0.65 * perto} larg={0.8 + 0.2 * perto} />
    <Mascote t={t} pose="pe" x={540} y={y0 + cai + alto} k={0.655} ax={290} ay={1290} sx={1 + amassa} sy={1 - amassa} rot={0.9 * Math.sin(t * 2.4)} pisca={[1.1, 2.45, 4.35]} />
    <Poeira t={t} em={bate} x={540} y={y0} /><Poeira t={t} em={chao} x={540} y={y0} k={0.8} />
  </Cam>;
};

/* 2. O letreiro "12 DE JANEIRO" cai na rua e ele aparece por trás */
const Letreiro: React.FC<{t: number}> = ({t}) => {
  const bate = 5.36, f = Math.floor((t - bate) * FPS + 3 + 0.001), n = Math.min(9, f), k = 0.8;
  const sobe = mola(t, 6.42, 11, 0.6), z = vai(t, S.letreiro, 0.5, 1.14, 1.02) + vai(t, 6.3, 3.3, 0, 0.1, E.deriva), q = tranco(t, bate, 40);
  const ola = vai(t, 8.05, 0.3, 0, 1, E.cruza) - vai(t, 8.75, 0.4, 0, 1, E.cruza);
  return <Cam z={z} ox={540} oy={860} dy={q} r={q * 0.02}>
    <Rua />
    <Pintura t={t} txt="A COMPRE CERTO" em={6.5} ate={8.42} y0={1308} y1={1172} larg={760} />
    <Pintura t={t} txt="CHEGA PRA REVOLUCIONAR" em={7.1} ate={8.46} y0={1500} y1={1326} larg={850} cor={VERDE} />
    <Pintura t={t} txt="O DELIVERY" em={8.55} y0={1308} y1={1172} larg={620} cor={VERDE} />
    <Pintura t={t} txt="DA REGIÃO!" em={8.96} y0={1500} y1={1326} larg={760} />
    {t > 6.38 && <div style={{position: 'absolute', inset: 0, clipPath: 'inset(0 0 900px 0)'}}>
      <div style={{position: 'absolute', left: 395, top: vai(sobe, 0, 1, 1130, 566, (v) => v), width: 262, height: 420, background: 'linear-gradient(180deg,#EDEAE6,#B9BAC2 70%)', transform: `rotate(${-3 * ola}deg)`, transformOrigin: '50% 0'}} />
      <Mascote t={t} pose="novi" x={522} y={vai(sobe, 0, 1, 1140, 578, (v) => v)} k={0.56} ax={475} ay={735} rot={-3 * ola + 1.2 * Math.sin(t * 2.2)} pisca={[7.0, 8.0, 9.2]} />
    </div>}
    <Camada s={{transformOrigin: '540px 1100px', transform: `scale(${k})`, filter: 'hue-rotate(7deg) saturate(1.22) contrast(1.16) brightness(1.03)'}}>
      {f >= 0 && Array.from({length: 10}, (_, i) => <Img key={i} src={img(`let/${p3(i)}.png`)} style={{position: 'absolute', width: 1080, height: 1920, visibility: i === n ? 'visible' : 'hidden'}} />)}
    </Camada>
    {sobe > 0.93 && <div style={{position: 'absolute', inset: 0, clipPath: `path('M200 540H398V700H200Z M640 540H840V700H640Z')`}}>
      <Mascote t={t} pose="novi" x={522} y={vai(sobe, 0, 1, 1140, 578, (v) => v)} k={0.56} ax={475} ay={735} rot={-3 * ola + 1.2 * Math.sin(t * 2.2)} />
    </div>}
    <Poeira t={t} em={bate} x={540} y={1090} k={1.15} />
  </Cam>;
};

/* 3. O pano voa e o celular gigante mostra o novo site */
const TELA: [number, number][] = [[335, 168], [757, 131], [755, 1068], [320, 1063]];
const Tela: React.FC<{t: number}> = ({t}) => {
  const A = 11.34, B = 12.66, C = 14.96, W = 700, H = 1540;
  const linha = (txt: string, em: number, tam: number, cor: string) => <div style={{overflow: 'hidden', padding: '0.12em 0.1em 0.2em', margin: '-0.06em 0 -0.2em', fontSize: tam}}><div style={{transform: `translateY(${vai(t, em, 0.36, 140, 0)}%)`, color: cor, lineHeight: 1.12}}>{txt}</div></div>;
  const bloco = (a: number, b: number, ch: React.ReactNode) => t < a - 0.12 || t > b + 0.2 ? null : <div style={{position: 'absolute', left: 0, right: 0, top: 560, height: 760, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', transform: `translateX(${vai(t, b, 0.18, 0, -W - 40, E.sai)}px)`}}>{ch}</div>;
  const topo = vai(t, A - 0.16, 0.42, 0, 1, E.cruza);
  return <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0', transform: cantos(W, H, TELA), borderRadius: 74, overflow: 'hidden', background: 'linear-gradient(170deg,#fff 0%,#fff 45%,#E6EEFF 100%)', fontFamily: 'Pop', fontWeight: 900, textAlign: 'center', letterSpacing: '-0.02em'}}>
    <div style={{position: 'absolute', left: W / 2 - 230, top: 400 - 250 * topo, transform: `scale(${1 - 0.34 * topo})`, transformOrigin: '50% 0'}}><Logo w={460} cor="navy" giro={-200 * (1 - mola(t, 10.95, 9, 0.7))} /></div>
    {bloco(A, B - 0.2, <>{linha('Preços', A, 156, NAVY)}{linha('exclusivos', A + 0.34, 106, '#6FA814')}<Traco w={520} p={vai(t, A + 0.62, 0.3, 0, 1)} s={{marginTop: 26}} /></>)}
    {bloco(B, C - 0.2, <>{linha('Ofertas', B, 150, '#6FA814')}{linha('que você só', B + 0.46, 92, NAVY)}{linha('vai encontrar', B + 1.2, 88, NAVY)}{linha('por lá', B + 1.72, 150, NAVY)}</>)}
    {bloco(C, 99, <>{linha('Condições', C, 112, NAVY)}{linha('especiais', C + 0.4, 118, '#6FA814')}<Traco w={500} p={vai(t, C + 0.85, 0.3, 0, 1)} s={{margin: '14px 0 22px'}} />{linha('pra quem pedir', C + 1.3, 78, NAVY)}{linha('pelo delivery', C + 1.95, 88, NAVY)}</>)}
    <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(112deg, rgba(255,255,255,.0) 42%, rgba(120,150,220,.16) 43%, rgba(120,150,220,.05) 60%, rgba(255,255,255,0) 61%)'}} />
  </div>;
};
const Site: React.FC<{t: number}> = ({t}) => {
  const ti = inteiro(t), sim = ti < 10.62 ? 56 + (ti - S.site) * 12 : 56 + (10.62 - S.site) * 12 + (ti - 10.62) * 30, f = Math.max(56, Math.min(106, Math.floor(sim))), a = vai(t, 11.02, 0.85, 0, 1, E.cruza), blur = 7 * a;
  const z = vai(t, S.site, 0.5, 1.12, 1) + 0.36 * a + vai(t, 11.9, 5.7, 0, 0.07, E.deriva), DX = -112 * a, espia = mola(t, 9.95, 10, 0.6), pula = [11.4, 12.7, 14.98].reduce((v, b) => v + (t > b && t < b + 0.34 ? Math.sin(((t - b) / 0.34) * Math.PI) : 0), 0);
  // ele se debruça por trás do celular: segura a borda (âncora na mão), e as pernas ficam apoiadas no asfalto
  const lado = vai(espia, 0, 1, -330, 0, (v) => v) + vai(t, 10.86, 0.22, 74, 0, E.cruza), inclina = 21.6 + 0.9 * Math.sin(t * 2) + 2.4 * pula;
  const corpo = (recorte?: string, filtro?: string) => <Mascote t={t} pose="aten" recorte={recorte} filtro={filtro} x={766 + lado} y={600} k={0.7} ax={230} ay={690} rot={inclina} pisca={[10.4, 11.5, 13.2, 14.6, 16.4]} />;
  return <Cam z={z} ox={400} oy={690} dx={-84 * a} dy={132 * a}>
    <Rua blur={blur} />
    <Pintura t={t} txt="NOSSO NOVO SITE" em={9.82} ate={11.15} y0={1308} y1={1172} larg={800} />
    <Pintura t={t} txt="VEM AÍ!" em={10.62} ate={11.2} y0={1500} y1={1326} larg={700} cor={VERDE} />
    <Camada s={{transform: `translateX(${DX}px)`}}>
      <div style={{position: 'absolute', left: 640 + lado, top: 1018, width: 330, height: 56, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(0,0,0,.75), rgba(0,0,0,0))'}} />
      <Mascote t={t} pose="pe" x={740 + lado} y={1050} k={0.81} ax={305} ay={1275} filtro="saturate(.9) brightness(1.07)" recorte="path('M120 740H434V790L484 838L600 852V1305H0V800H120Z')" />
      <div style={{position: 'absolute', left: 740 + lado, top: 630, width: 150, height: 68, background: 'linear-gradient(180deg,#D9D3D2,#F4F1F1 60%,#E9E4E4)', clipPath: 'path("M0 0H116Q138 26 147 56Q80 70 0 64Z")'}} />
      {corpo("path('M-9 -9H470V740L-9 930Z')", 'drop-shadow(0 7px 7px rgba(60,35,10,.35))')}
      <Img src={img('celular.png')} style={{position: 'absolute', width: 1080, height: 1920}} />
      <Tela t={t} />
      {corpo("path('M212 710L232 690L255 692L275 715L290 750L292 775L278 800L267 794L240 794L235 780L222 737Z')", 'drop-shadow(-6px 10px 9px rgba(0,0,0,.45))')}
      {sim < 106 && [f, Math.min(106, f + 1)].map((n, i) => <Img key={n} src={img(`pano/${p4(n)}.png`)} style={{position: 'absolute', width: 1080, height: 1920, visibility: i ? 'hidden' : 'visible'}} />)}
    </Camada>
  </Cam>;
};

/* 4. De dentro de casa: ele olha pela janela e a sacola chega */
const Sala: React.FC<{t: number}> = ({t}) => {
  const z = vai(t, S.sala, 0.6, 1.16, 1.02) + vai(t, S.sala + 0.4, 3.8, 0, 0.07, E.deriva), olha = mola(t, S.sala + 0.12, 8, 0.62), bag = 20.62;
  const cai = t < bag ? -1500 * (1 - Math.pow(c01((t - bag + 0.3) / 0.3), 2)) : 0, d = t - bag, am = d < 0 ? 0 : 0.13 * Math.exp(-d * 9) * Math.cos(d * 26), q = tranco(t, bag, 12);
  const L = (txt: string, em: number, ate: number, y: number, tam: number, fundo: string, cor: string, r: number) => {
    if (t < em || t > ate + 0.2) return null; const m = mola(t, em, 15, 0.6), o = vai(t, ate, 0.16, 0, 1, E.sai);
    return <div style={{position: 'absolute', left: 64, top: y, transformOrigin: '0 50%', transform: `translateX(${-900 * o}px) rotate(${r}deg) scale(${0.5 + 0.5 * m})`, opacity: c01((t - em) / 0.05), background: fundo, color: cor, fontFamily: 'Pop', fontWeight: 900, fontStyle: 'italic', fontSize: tam, lineHeight: 1, letterSpacing: '-0.025em', padding: '0.24em 0.42em 0.2em 0.36em', borderRadius: tam * 0.3, whiteSpace: 'nowrap', boxShadow: '0 18px 40px rgba(0,0,0,.4)'}}>{txt}</div>;
  };
  const vidro = 'polygon(0 0,0 0)', P = (x0: number, y0: number, x1: number, y1: number) => `M${x0} ${y0}H${x1}V${y1}H${x0}Z`;
  return <Cam z={z} ox={548} oy={800} dy={q}>
    <Img src={img('sala.jpg')} style={{position: 'absolute', left: -100, top: 0, width: 1280, height: 1920, filter: 'brightness(1.12) saturate(1.05)'}} />
    <div style={{position: 'absolute', inset: 0, clipPath: `path('${P(207, 561, 499, 938)} ${P(571, 546, 884, 908)}')`}} data-v={vidro}>
      <Mascote t={t} pose="ofer" x={552 + 26 * Math.sin(t * 1.5)} y={vai(olha, 0, 1, 1500, 742, (v) => v)} k={1.46} ax={480} ay={330} rot={-9 + 2 * Math.sin(t * 1.9)} pisca={[18.5, 19.75, 21.1]} filtro="brightness(1.04) contrast(.96)" />
      <Camada s={{background: 'linear-gradient(118deg, rgba(255,255,255,0) 30%, rgba(255,255,255,.2) 31%, rgba(255,255,255,.05) 44%, rgba(255,255,255,0) 45%, rgba(255,255,255,0) 62%, rgba(255,255,255,.13) 63%, rgba(255,255,255,0) 72%)'}} />
      <Camada s={{boxShadow: 'none', background: 'linear-gradient(180deg, rgba(0,0,0,.28) 28%, rgba(0,0,0,0) 33%)'}} />
    </div>
    <div style={{position: 'absolute', left: 668, top: 1432, width: 330, height: 60, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(20,8,0,.8), rgba(20,8,0,0))', opacity: c01(1 + cai / 700) * (t > bag - 0.3 ? 1 : 0)}} />
    {t > bag - 0.3 && <Img src={img('sacola.png')} style={{position: 'absolute', left: 570, top: 1004, width: 520, filter: 'brightness(1.2) saturate(1.15)', transformOrigin: '50% 88%', transform: `translateY(${cai}px) scale(${1 + am},${1 - am})`}} />}
    {L('Mais economia', 18.02, 20.4, 1130, 92, VERDE, NAVY, -3)}
    {L('Mais praticidade', 19.0, 20.44, 1290, 92, '#fff', NAVY, -3)}
    {L('Sem sair', 20.66, 99, 1090, 96, '#fff', NAVY, -3)}
    {L('de casa!', 21.0, 99, 1236, 108, VERDE, NAVY, -3)}
  </Cam>;
};

/* 5. A folhinha gigante chega ao dia 12 */
const Folhinha: React.FC<{t: number}> = ({t}) => {
  const ini = 22.18, f = Math.floor((inteiro(t) - ini) * FPS + 0.5), z = vai(t, S.folhinha, 0.5, 1.13, 1) + vai(t, 22.9, 3, 0, 0.09, E.deriva), q = tranco(t, 23.1, 10);
  const circ = vai(t, 23.22, 0.42, 0, 1, E.cruza), toc = -9 * (vai(t, 23.3, 0.1, 0, 1) - vai(t, 23.42, 0.25, 0, 1));
  const est: React.CSSProperties = {position: 'absolute', left: 296, top: 253, width: 820, height: 1139, filter: 'hue-rotate(7deg) saturate(1.15) contrast(1.18) brightness(1.1)', maskImage: 'linear-gradient(180deg,transparent 0,#000 12%)'};
  // o bebê fica atrás da folhinha (a perna some atrás dela) e o braço, na frente
  const bebe = (recorte?: string) => <Mascote recorte={recorte} t={t} pose="cont" x={vai(t, S.folhinha, 0.45, -260, 12) + toc * -1} y={1240} k={0.94} ax={20} ay={1130} rot={0.8 * Math.sin(t * 2.6)} sy={1 + toc * 0.0015} pisca={[22.6, 23.9, 25.2]} />;
  return <Cam z={z} ox={640} oy={800} dy={q}>
    <Img src={img('palm.jpg')} style={{position: 'absolute', left: -150, top: -190, width: 1296, height: 2303, filter: 'brightness(1.1) saturate(1.05)'}} />
    <div style={{position: 'absolute', left: -120, top: 1190, width: 760, height: 90, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(0,0,0,.7), rgba(0,0,0,0))'}} />
    <Pintura t={t} txt="JÁ ANOTA" em={22.0} ate={24.0} y0={1428} y1={1322} larg={640} h0={1158} />
    <Pintura t={t} txt="ESSA DATA!" em={22.35} ate={24.0} y0={1572} y1={1446} larg={860} h0={1158} />
    <Pintura t={t} txt="UM DOS" em={24.35} y0={1428} y1={1322} larg={520} h0={1158} cor={VERDE} />
    <Pintura t={t} txt="PRIMEIROS!" em={24.62} y0={1572} y1={1446} larg={860} h0={1158} />
    {bebe()}
    {f < 0 ? <Img src={img('cal/000.png')} style={est} /> : null}
    {Array.from({length: 27}, (_, i) => <Img key={i} src={img(`cal/${p3(i)}.png`)} style={{...est, visibility: i === f ? 'visible' : 'hidden'}} />)}
    <Img src={img('cal/final.png')} style={{...est, visibility: f >= 27 ? 'visible' : 'hidden'}} />
    <svg style={{...est, overflow: 'visible', opacity: circ > 0 ? 1 : 0}} viewBox="0 0 760 1056"><path id="c" d="M500 360 C400 320 170 340 142 520 C120 680 250 725 380 722 C540 718 622 640 606 510 C590 390 450 335 270 362" pathLength={1} fill="none" stroke={VERDE} strokeWidth={24} strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - circ} /></svg>
    {bebe("path('M-60 -60H700V690H545L533 722L532 739L522 746L510 744L498 738L470 729L469 742L461 755L452 762L440 770L428 774V1300H-60Z')")}
  </Cam>;
};

/* 6. O pano fecha tudo e vira o fundo da assinatura */
const Fim: React.FC<{t: number}> = ({t}) => {
  const placa = mola(t, 26.12, 9, 0.68), y = vai(placa, 0, 1, 1250, 0, (v) => v), sobe = mola(t, 26.5, 10, 0.6), z = 1 + vai(t, 26.4, 4.4, 0, 0.035, E.deriva);
  return <AbsoluteFill style={{overflow: 'hidden'}}>
    <Camada s={{background: 'radial-gradient(circle at 50% 30%, rgba(90,130,255,.28), rgba(6,14,70,.55) 75%)'}} />
    <Cam z={z} ox={540} oy={900}><Camada s={{transform: `translateY(${y}px)`}}>
      <div style={{position: 'absolute', inset: 0, clipPath: 'inset(-900px 0 520px 0)'}}><Mascote t={t} pose="novi" x={540} y={vai(sobe, 0, 1, 1520, 796, (v) => v)} k={0.84} ax={475} ay={735} rot={1.4 * Math.sin(t * 2.1)} pisca={[27.3, 28.9, 30.0]} /></div>
      <div style={{position: 'absolute', left: 70, top: 796, width: 940, height: 700, borderRadius: 64, background: 'linear-gradient(175deg,#fff,#EAF0FF)', boxShadow: '0 40px 90px rgba(0,4,50,.55), inset 0 -10px 0 rgba(11,43,160,.12)', fontFamily: 'Pop', textAlign: 'center', color: NAVY}}>
        <div style={{position: 'absolute', left: 58, top: 86}}><Logo w={300} cor="navy" giro={360 * mola(t, 28.45, 8, 0.75)} /></div>
        <div style={{position: 'absolute', left: 392, top: 40, width: 500, textAlign: 'left', fontWeight: 900, letterSpacing: '-0.04em'}}>
          <div style={{fontSize: 330, lineHeight: 0.94, color: '#7DB81A', transformOrigin: '30% 60%', transform: `scale(${0.55 + 0.45 * mola(t, 26.3, 14, 0.5)})`, height: 290}}>12</div>
          <div style={{fontSize: 77, letterSpacing: '-0.02em', lineHeight: 1, clipPath: `inset(-10% ${100 - vai(t, 26.62, 0.35, 0, 104, E.cruza)}% -10% 0)`}}>DE JANEIRO</div>
        </div>
        <div style={{position: 'absolute', left: 40, right: 40, top: 462, height: 178, borderRadius: 40, background: AZUL, color: '#fff', display: 'flex', flexDirection: 'column', justifyContent: 'center', transform: `scale(${mola(t, 27.55, 13, 0.62)})`}}>
          <div style={{fontSize: 48, fontWeight: 700, lineHeight: 1.15}}>O novo delivery da</div>
          <div style={{fontSize: 63, fontWeight: 900, fontStyle: 'italic', lineHeight: 1.15, letterSpacing: '-0.02em'}}><span style={{display: 'inline-block', opacity: c01((t - 28.42) / 0.06), transform: `scale(${mola(t, 28.42, 16, 0.55)})`}}>Compre Certo</span> <span style={{color: '#B6F04A', opacity: c01((t - 28.95) / 0.06), display: 'inline-block', transform: `scale(${mola(t, 28.95, 16, 0.5)})`}}>vem aí!</span></div>
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1518, textAlign: 'center', fontFamily: 'Pop', fontWeight: 600, fontSize: 40, color: '#fff', opacity: vai(t, 29.1, 0.3, 0, 1)}}>@comprecertost.monica</div>
    </Camada></Cam>
  </AbsoluteFill>;
};
/** O mesmo pano da cena 3, de trás para a frente: fecha a cena 5 e fica de fundo. */
const PanoFecha: React.FC<{t: number}> = ({t}) => {
  const a = 25.62; if (t < a) return null;
  const f = Math.max(62, Math.round(84 - (inteiro(t) - a) * 62)), k = vai(t, a, 0.7, 1.7, 2.62, E.cruza);
  return <Camada s={{transformOrigin: '500px 520px', transform: `translate(${vai(t, a, 0.36, 1250, 0, (v) => 1 - Math.pow(1 - v, 1.7))}px,420px) scale(${k})`}}>{[f, f - 1].map((n, i) => n >= 62 && <Img key={n} src={img(`pano/${p4(n)}.png`)} style={{position: 'absolute', width: 1080, height: 1920, visibility: i ? 'hidden' : 'visible', filter: 'saturate(1.1) brightness(.86)'}} />)}</Camada>;
};

export const Main: React.FC<{desvio?: number}> = ({desvio = 0}) => {
  const t = useCurrentFrame() / FPS + desvio;
  return <AbsoluteFill style={{background: NAVY, overflow: 'hidden'}}>
    {t < S.letreiro ? <Rua1 t={t} /> : t < S.site ? <Letreiro t={t} /> : t < S.sala ? <Site t={t} /> : t < S.folhinha ? <Sala t={t} /> : t < S.fim + 0.25 ? <Folhinha t={t} /> : null}
    <PanoFecha t={t} />
    {t >= S.fim ? <Fim t={t} /> : null}
    <Audio src={staticFile('audio/narracao.wav')} />
  </AbsoluteFill>;
};
