import React from 'react';
import {AbsoluteFill, Img, useCurrentFrame, useVideoConfig, staticFile} from 'remotion';
import {COR, P, V} from './config';
import {keys, type EaseName} from './lib/motion';
import {seg} from './lib/tempo';
import {Painel, real, tranco, Txt, chega, type Virada} from './pecas/base';
import {Etiqueta, MaoIphone, MaoPapel, MaoSacola, type Pose} from './pecas/objetos';
import {Contato, Mesa, Receita} from './pecas/papeis';
import {Camera, Chat} from './pecas/telas';

/* A receita de papel fica na mão e o mundo é que troca atrás dela. */
const W: Record<string, Virada> = {
  ini: {t: -9}, cruz: {t: V.antes}, verde: {t: V.verde}, madeira: {t: V.madeira, dir: -1}, muro: {t: V.muro}, mesa: {t: V.mesa, eixo: 'y', dur: 0.4}, equipe: {t: V.equipe}, etiqueta: {t: V.etiqueta, eixo: 'y', dir: -1, dur: 0.36}, porta: {t: V.porta}, fim: {t: V.fim},
};
const VX = [W.cruz, W.verde, W.madeira, W.muro, W.equipe, W.porta, W.fim], VY = [W.mesa, W.etiqueta];
type K = [number, number, number, number, number, EaseName?]; // t, x, y, s, r
const pose = (t: number, k: K[]): Pose => { const c = (i: number) => keys(t, k.map((q) => [q[0], q[i] as number, q[5]] as [number, number, EaseName?])); return {x: c(1), y: c(2), s: c(3), r: c(4)}; };
/** Mão viva: respiração lenta e o tranco das viradas. */
const viva = (t: number, p: Pose, f = 1): Pose => ({x: p.x + (Math.sin(t * 1.7) * 7 + Math.sin(t * 3.1 + 1) * 3 + tranco(t, VX) * 190) * f, y: p.y + (Math.sin(t * 2.1 + 2) * 8 + Math.sin(t * 3.7) * 2.5 + tranco(t, VY, 'y') * 120) * f, s: p.s, r: p.r + (Math.sin(t * 1.3 + 0.6) * 0.9 + tranco(t, VX) * 9) * f});
/** Pêndulo da etiqueta: nasce caindo e recebe cada virada. */
const pendulo = (t: number, t0: number) => { const u = t - t0; return 34 * Math.exp(-u * 2.1) * Math.cos(u * 8.6) + tranco(t - 0.05, VX) * 46 + Math.sin(t * 2.6) * 1.6; };
const Kraft: React.FC<{children: React.ReactNode; s?: number}> = ({children, s = 150}) => <div style={{fontFamily: 'Arc', fontWeight: 900, fontStretch: '74%', fontSize: s, lineHeight: 0.92, letterSpacing: '-.02em', color: COR.vermelho, textAlign: 'center'}}>{children}</div>;

export const Main: React.FC = () => {
  const f = useCurrentFrame(), {fps} = useVideoConfig(), t = f / fps;
  // ---------------------------------------------------------------- receita na mão
  const m1 = viva(t, pose(t, [[0, 545, 1290, 0.98, 5], [0.42, 545, 1232, 0.98, 5, 'softLand'], [P.receita - 0.06, 545, 1224, 1.01, 4, 'cruise'], [P.receita + 0.12, 545, 1238, 1.09, 1.5, 'whip'], [V.antes, 545, 1240, 1.075, 3, 'glide'], [V.antes + 0.4, 560, 1240, 0.86, 7, 'softInOut'], [V.muro, 560, 1232, 0.88, 7, 'cruise'], [V.muro + 0.42, 330, 1420, 0.84, 1, 'softInOut'], [V.mesa - 0.06, 330, 1404, 0.85, 0, 'cruise'], [V.mesa + 0.24, 330, 2700, 0.85, -14, 'accelExit']]));
  const mE = viva(t, pose(t, [[V.equipe, 340, 2200, 0.76, 12], [V.equipe + 0.42, 340, 1500, 0.76, 9, 'softLand'], [V.celular - 0.12, 332, 1484, 0.78, 7, 'cruise'], [V.celular + 0.2, 60, 2500, 0.89, -10, 'accelExit']]));
  const mF = viva(t, pose(t, [[V.fim + 0.04, 540, 2700, 1.2, 26], [V.fim + 0.52, 540, 1040, 1.2, 12.8, 'softLand'], [P.tela - 0.02, 540, 1034, 1.215, 12.4, 'cruise'], [P.tela + 0.12, 540, 1026, 1.265, 11.6, 'whip'], [22.6, 540, 1030, 1.25, 12.4, 'glide']]), 0.8);
  // ---------------------------------------------------------------- iPhone na mão
  const clL = P.lista + 0.16, clF = P.foto + 0.1, abre = P.receita2 + 0.12;
  const ip = viva(t, pose(t, [[P.mandar - 0.06, -300, 2300, 0.84, -16], [P.sua + 0.16, 372, 1290, 0.84, -5, 'softLand'], [clL + 0.12, 372, 1282, 0.84, -5, 'cruise'], [P.foto - 0.1, 640, 1300, 0.84, 1, 'softInOut'], [abre, 640, 1294, 0.85, 1, 'cruise'], [abre + 0.5, 560, 1405, 1.12, 0, 'softInOut'], [V.equipe, 560, 1395, 1.13, 0, 'cruise'], [V.equipe + 0.34, -500, 1395, 1.13, -4, 'softInOut']]), 0.7);
  const ip2 = viva(t, pose(t, [[V.celular, 700, 3300, 1.12, 14], [V.celular + 0.46, 560, 1415, 1.12, 0, 'softLand'], [P.quanto + 0.3, 560, 1412, 1.125, 0, 'cruise'], [P.compra, 560, 1448, 1.185, -1, 'softInOut'], [V.etiqueta, 560, 1446, 1.195, -1, 'cruise'], [V.etiqueta + 0.3, 560, 3400, 1.195, 5, 'accelExit'], [V.volta - 0.1, 700, 3300, 1.12, 10], [V.volta + 0.34, 560, 1415, 1.12, 0, 'softLand'], [V.porta, 560, 1400, 1.14, 0, 'cruise'], [V.porta + 0.34, -900, 1400, 1.14, -4, 'softInOut']]), 0.6);
  const alvo = seg(t, clL + 0.14, P.foto - 0.08, 0, 1, 'softInOut'), chat = seg(t, abre, abre + 0.36, 0, 1, 'softLand');
  const q = {foto: P.pelo + 0.02, pedido: P.whats + 0.36, digita: V.celular + 0.05, resposta: P.quanto, gostei: P.confirma, combina: P.combina - 0.02, fecha: P.compra + 0.1};
  const sac = viva(t, pose(t, [[V.porta + 0.02, -900, 800, 0.88, -26], [V.porta + 0.5, 500, 930, 0.86, 3, 'softLand'], [V.fim, 520, 922, 0.88, 4, 'cruise'], [V.fim + 0.34, -1000, 872, 0.9, -8, 'softInOut']]), 0.9);
  const furo = {x: 985, y: 452}; // onde o barbante passa por cima do papel (px da foto da mão)
  const cai = seg(t, P.cotacao, P.cotacao + 0.5, 0, 1, 'accelExit'), nasce = P.caro - 0.06;
  const gt = V.etiqueta + 0.1, gy = seg(t, gt, gt + 0.34, -1900, 0, 'softLand') + 30 * Math.exp(-(t - gt) * 5) * Math.sin((t - gt) * 15) * (t > gt ? 1 : 0) - seg(t, V.volta - 0.06, V.volta + 0.2, 0, 2300, 'accelExit');
  const panEq = seg(t, V.equipe + 0.1, V.celular, 0, 1, 'softInOut'), eq = chega(t, W.equipe);
  const flash = Math.max(seg(t, clF, clF + 0.02) * (1 - seg(t, clF + 0.03, clF + 0.24, 0, 1, 'softInOut')), 0);
  return (
    <AbsoluteFill style={{background: '#20242c', overflow: 'hidden'}}>
      {/* mundos */}
      <Painel t={t} img="f-prateleira" entra={W.ini} sai={W.cruz} zoom={1.34} luz={0.8}>
        <Txt t={t} x={540} y={226} em={-1} size={176} largura={78} de="corte">ACHOU</Txt>
        <Txt t={t} x={540} y={368} em={P.caro - 0.06} size={372} largura={66} cor="#FFD21F" esp={-0.035}>CARO?</Txt>
      </Painel>
      <Painel t={t} img="f-cruz" entra={W.cruz} sai={W.verde} luz={0.82}>
        <Txt t={t} x={540} y={236} em={P.antes - 0.02} size={150} largura={76}>ANTES DE SAIR</Txt>
      </Painel>
      <Painel t={t} img="f-verde" entra={W.verde} sai={W.madeira} foco="60% 45%" luz={0.9}><Txt t={t} x={540} y={226} em={V.verde + 0.1} size={160} largura={72}>DE FARMÁCIA</Txt></Painel>
      <Painel t={t} img="f-madeira" entra={W.madeira} sai={W.muro} y={-40} foco="60% 40%" luz={0.92}><Txt t={t} x={540} y={226} em={V.madeira + 0.08} size={160} largura={72}>EM FARMÁCIA</Txt></Painel>
      <Painel t={t} img="f-folhas" entra={W.muro} sai={W.mesa}>
        <Txt t={t} x={540} y={226} em={P.faca + 0.02} size={104} largura={86} cor={COR.azul} sombra={false}>FAÇA UMA</Txt>
        <Txt t={t} x={540} y={346} em={P.cotacao - 0.04} size={228} largura={74} cor={COR.marinho} sombra={false}>COTAÇÃO</Txt>
        <Placa t={t} />
        <Txt t={t} x={1040} y={1212} al="right" em={P.arapoti - 0.06} size={62} largura={88} cor={COR.azul} sombra={false}>DE ARAPOTI</Txt>
      </Painel>
      <Painel t={t} img="f-mesa" entra={W.mesa} sai={W.equipe} zoom={1.12}><Mesa /></Painel>
      {t >= V.mesa && t < V.equipe + 0.4 && <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(rgba(24,14,6,.62), rgba(24,14,6,0) 30%)', opacity: seg(t, V.mesa + 0.2, V.mesa + 0.45) * (1 - seg(t, V.equipe, V.equipe + 0.15))}} />}
      {/* farmacêutica: a câmera corre do rosto até a caixinha */}
      {t >= V.equipe && t < V.celular + 0.5 && <div style={{position: 'absolute', inset: 0, transform: `translateX(${eq.d * 1080 * 1.16}px)`}}>
        <Img src={real('equipe-larga.jpg')} style={{position: 'absolute', left: 0, top: 0, width: 2880, height: 1920, transform: `translateX(${-300 - panEq * 1000}px)`}} />
        {eq.p < 1 && <Img src={real('f-equipe-desf-arrasto.jpg')} style={{position: 'absolute', left: -90, top: -160, width: 1260, height: 2240, opacity: Math.min(1, eq.v * 1.7)}} />}
      </div>}
      {t >= V.equipe && t < V.celular + 0.4 && <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(rgba(10,30,60,.55), rgba(10,30,60,0) 30%)', opacity: seg(t, V.equipe + 0.2, V.equipe + 0.4)}} />}
      {t >= V.celular && t < V.porta + 0.34 && <div style={{position: 'absolute', inset: 0, opacity: seg(t, V.celular, V.celular + 0.3, 0, 1, 'softInOut'), transform: t > V.porta ? `translateX(${-(1 - chega(t, W.porta).d) * 1252}px)` : undefined}}><Img src={real('f-equipe-desf.jpg')} style={{position: 'absolute', left: -90, top: -160, width: 1260, height: 2240, transform: `scale(${1.02 + (t - V.celular) * 0.012})`}} /><div style={{position: 'absolute', inset: 0, background: 'linear-gradient(rgba(10,40,80,.6), rgba(10,40,80,.12) 40%)'}} /></div>}
      <Painel t={t} img="f-porta" entra={W.porta} sai={W.fim} foco="50% 30%" zoom={1.2}><Txt t={t} x={540} y={226} em={P.entrega - 0.02} size={150} largura={80}>ENTREGA</Txt><Txt t={t} x={540} y={362} em={P.entrega + 0.24} size={212} largura={76} cor="#FFD21F">EM CASA</Txt></Painel>
      <Painel t={t} img="f-folhas" entra={W.fim}><Txt t={t} x={540} y={228} em={P.chame + 0.1} size={108} largura={78} cor={COR.marinho} sombra={false}>CHAME A OTIFARMA</Txt></Painel>

      {/* textos presos à tela, atrás das mãos */}
      <Txt t={t} x={540} y={226} em={P.mandar} sai={P.ou - 0.1} size={104} largura={88}>É SÓ MANDAR</Txt>
      <Txt t={t} x={540} y={322} em={P.sua + 0.08} sai={P.ou - 0.06} size={190} largura={74} cor="#FFD21F">SUA LISTA</Txt>
      <Txt t={t} x={540} y={226} em={P.ou} sai={P.pelo - 0.12} size={104} largura={88}>OU UMA FOTO</Txt>
      <Txt t={t} x={540} y={322} em={P.receita2 - 0.42} sai={P.pelo - 0.08} size={176} largura={73} cor="#FFD21F">DA RECEITA</Txt>
      <Txt t={t} x={540} y={236} em={P.pelo} sai={V.equipe + 0.02} size={156} largura={74} cor="#3BE07C">NO WHATSAPP</Txt>
      <Txt t={t} x={540} y={226} em={P.nossa + 0.02} sai={V.celular - 0.02} size={120} largura={84}>NOSSA EQUIPE</Txt>
      <Txt t={t} x={540} y={336} em={P.confere - 0.04} sai={V.celular + 0.02} size={226} largura={74} cor="#FFD21F">CONFERE</Txt>
      <Txt t={t} x={540} y={236} em={P.informa + 0.14} sai={V.etiqueta - 0.02} size={98} largura={86}>E INFORMA QUANTO</Txt>
      <Txt t={t} x={540} y={336} em={P.fica - 0.02} sai={V.etiqueta + 0.02} size={138} largura={76} cor="#FFD21F">FICA A COMPRA</Txt>
      <Txt t={t} x={540} y={226} em={P.voce + 0.02} sai={V.porta - 0.02} size={104} largura={86}>VOCÊ CONFIRMA</Txt>
      <Txt t={t} x={540} y={326} em={P.pedido - 0.04} sai={V.porta} size={190} largura={74} cor="#FFD21F">O PEDIDO</Txt>

      {/* mãos */}
      {t < V.mesa + 0.3 && <MaoPapel pose={m1} preso={t > nasce ? (() => { const w = pendulo(t, nasce), k = seg(t, nasce, nasce + 0.16, 0.5, 1, 'softLand'); return <div style={{transform: `translate(${cai * -40}px,${cai * 1900}px) rotate(${cai * -50}deg)`, transformOrigin: `${furo.x}px ${furo.y}px`, opacity: seg(t, nasce, nasce + 0.05)}}><Etiqueta x={furo.x} y={furo.y} s={0.62 * k} r={w - m1.r} fio={250}><Kraft s={210}>R$</Kraft><Kraft s={300}>{[0, 1, 2].map((i) => { const u = t - P.valor - i * 0.1, h = u > 0 ? Math.exp(-u * 7) * Math.sin(u * 20) : 0; return <span key={i} style={{display: 'inline-block', transform: `translateY(${-h * 60}px) scale(${1 + h * 0.35})`}}>?</span>; })}</Kraft></Etiqueta></div>; })() : null}><Receita /></MaoPapel>}
      {flash > 0 && <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 60% 56%, rgba(255,255,255,.95), rgba(255,250,235,.55) 45%, rgba(255,250,235,.15) 80%)', opacity: flash}} />}
      {t >= P.mandar - 0.06 && t < V.equipe + 0.34 && <MaoIphone pose={ip} sombra={[70, 110, 0.62]}>
        <Camera t={t} alvo={alvo} cliques={[clL, clF]} fps={fps} />
        {chat > 0 && <div style={{position: 'absolute', inset: 0, transform: `translateX(${(1 - chat) * 393}px)`, boxShadow: '-20px 0 40px rgba(0,0,0,.35)'}}><Chat t={t} q={q} /></div>}
      </MaoIphone>}
      {t >= V.equipe && t < V.celular + 0.24 && <MaoPapel pose={mE} sombra={[50, 60, 0.6]}><Receita marca={(i) => seg(t, P.itens - 0.16 + i * 0.17, P.itens + 0.02 + i * 0.17, 0, 1, 'whip')} /></MaoPapel>}
      {t >= V.celular && t < V.porta + 0.36 && <MaoIphone pose={ip2} sombra={[70, 100, 0.5]}><Chat t={t} q={q} hora="10:32" /></MaoIphone>}
      {t >= gt && t < V.volta + 0.24 && <Etiqueta x={540} y={gy - 90} s={1.36} r={11 * Math.exp(-(t - gt) * 2.4) * Math.cos((t - gt) * 7.5) + Math.sin(t * 2.4) * 0.7} fio={420} sombra={0.6}><Kraft s={104}>GOSTOU</Kraft><Kraft s={76}>DO</Kraft><Kraft s={126}>VALOR?</Kraft></Etiqueta>}
      {t >= V.porta && t < V.fim + 0.36 && <MaoSacola pose={sac} sombra={[60, 70, 0.6]} />}
      {t >= V.fim + 0.04 && <MaoPapel pose={mF} sombra={[60, 90, 0.42]}><Contato t={t} numero={P.numero - 0.12} fim={P.tela} /></MaoPapel>}
    </AbsoluteFill>
  );
};
/** A logo como placa redonda na parede de verdade: espessura, sombra do sol e um brilho que passa. */
const Placa: React.FC<{t: number}> = ({t}) => { const a = P.oti - 0.08, k = seg(t, a, a + 0.4, 0, 1, 'popOver'); if (t < a) return null; const s = 1.5 - 0.5 * Math.min(1.05, k * 1.02); return (
  <div style={{position: 'absolute', left: 742 - 290, top: 612, width: 580, height: 580, opacity: seg(t, a, a + 0.08), transform: `scale(${s})`}}>
    <div style={{position: 'absolute', inset: 6, borderRadius: 400, transform: `translate(${-26 - (s - 1) * 90}px,${34 + (s - 1) * 120}px)`, background: 'rgba(30,48,80,.42)', filter: 'blur(20px)'}} />
    <div style={{position: 'absolute', inset: 2, borderRadius: 400, transform: 'translate(-5px,8px)', background: 'linear-gradient(120deg,#9fb4cf,#33588f)'}} />
    <Img src={staticFile('img/logo-circulo.png')} style={{position: 'absolute', inset: 0, width: 580, height: 580}} />
    <div style={{position: 'absolute', inset: 4, borderRadius: 400, overflow: 'hidden'}}><div style={{position: 'absolute', top: -80, bottom: -80, width: 130, left: seg(t, a + 0.45, a + 1.15, -240, 720, 'softInOut'), transform: 'rotate(20deg)', background: 'linear-gradient(90deg,transparent,rgba(255,255,255,.55),transparent)'}} /></div>
  </div>); };
