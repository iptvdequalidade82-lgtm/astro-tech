import React from 'react';
import {Img, staticFile} from 'remotion';
import {Cam, Camada, COR, foto, Letreiro, Luz, Penumbra, seg, tremor, Tudo, Vinheta} from '../pecas/base';
import {WHATS_PATH} from '../marca/whats';
import {INSTAGRAM, WHATSAPP} from '../config';
import {fala, T} from '../tempos';
/** Moto real recortada; as rodas giram por cima da foto e a sombra fica no chão. */
export const Moto: React.FC<{x: number; y: number; e: number; t: number; giro: number; incl?: number}> = ({x, y, e, giro, incl = 0}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: 1700, height: 1450, transformOrigin: '0 0', transform: `translate(${x}px, ${y}px) scale(${e})`}}>
    <div style={{position: 'absolute', left: 300, top: 1195, width: 1180, height: 90, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(6,10,30,.85), rgba(6,10,30,.5) 55%, rgba(6,10,30,0))'}} />
    <div style={{position: 'absolute', inset: 0, transformOrigin: '460px 1230px', transform: `rotate(${incl}deg)`}}>
      <Img src={foto('moto.png')} style={{position: 'absolute', left: 0, top: 0}} />
      {[[459, 1080], [1273, 1083]].map(([cx, cy]) => <div key={cx} style={{position: 'absolute', left: cx - 118, top: cy - 118, width: 236, height: 236, borderRadius: '50%', opacity: 0.4, transform: `rotate(${giro}deg)`, background: 'conic-gradient(rgba(255,255,255,0) 0 8%, rgba(230,235,255,.75) 14%, rgba(255,255,255,0) 22% 41%, rgba(0,0,0,.6) 47%, rgba(255,255,255,0) 54% 74%, rgba(230,235,255,.6) 80%, rgba(255,255,255,0) 88%)', filter: 'blur(5px)', mixBlendMode: 'overlay'}} />)}
    </div>
  </div>
);
/** Rua passando de lado, com o borrão da velocidade. */
const Pan: React.FC<{d: number; style?: React.CSSProperties}> = ({d, style}) => {const L = 3750, x = -(((d % (2 * L)) + 2 * L) % (2 * L)); return <Tudo style={style}>{[0, 1, 2].map((i) => <Img key={i} src={foto('rua-pan.jpg')} style={{position: 'absolute', top: 0, left: 0, width: L + 2, height: 1922, maxWidth: 'none', transform: `translateX(${x + i * L}px) ${i % 2 ? `translateX(${L}px) scaleX(-1)` : ''}`, transformOrigin: '0 0'}} />)}</Tudo>;};
export const NaRua: React.FC<{t: number}> = ({t}) => {
  // a rua nasce dentro da tela do celular e toma o quadro
  const a = seg(t, T.moto - 0.3, T.moto + 0.06, 0, 1, 'crashOut'), sai = seg(t, T.casa - 0.3, T.casa + 0.02, 0, 1, 'crashOut'), tr = tremor(t, 5);
  const x = seg(t, T.moto - 0.22, T.moto + 0.42, -1250, -20, 'whip') + seg(t, T.moto + 0.4, T.casa - 0.3, 0, 50, 'cruise') + 1500 * sai;
  return (
    <Tudo style={{clipPath: a < 1 ? `inset(${(1 - a) * 560}px ${(1 - a) * 160}px ${(1 - a) * -60}px ${(1 - a) * 170}px round ${(1 - a) * 60}px)` : undefined}}>
      <Pan d={(t - 11) * 4300} />
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(20,34,90,0) 60%, rgba(20,26,50,.55) 100%)'}} />
      <Penumbra h={860} o={0.8} />
      <Letreiro t={t} sai={T.casa - 0.08} y={232} tam={236} linhas={[[{t: fala('receba') - 0.02, p: 'Receba', cor: COR.amarelo}], [{t: fala('conforto'), p: 'no conforto', tam: 170}]]} />
      <Moto t={t} x={x + tr.x} y={640 + tr.y} e={0.7} giro={t * 2300} incl={seg(t, T.moto, T.moto + 0.5, -5, 0, 'softLand')} />
      {/* riscos de vento */}
      {[0, 1, 2, 3, 4, 5].map((i) => {const p = ((t * (2.1 + i * 0.23) + i * 0.37) % 1); return <div key={i} style={{position: 'absolute', left: 1300 - p * 2600, top: 760 + ((i * 197) % 760), width: 420, height: 5 + (i % 3) * 3, borderRadius: 9, background: 'linear-gradient(90deg, rgba(255,255,255,.75), rgba(255,255,255,0))', filter: 'blur(2px)'}} />;})}
      <Vinheta />
    </Tudo>
  );
};
/** 13,5 a 17,4 s: a entrega chega na sala; depois o foco passa para o casal. */
export const Casa: React.FC<{t: number}> = ({t}) => {
  const e = seg(t, T.casa - 0.04, T.casa + 0.36, 1, 0, 'whip'), f = seg(t, T.casal - 0.12, T.casal + 0.36, 0, 1, 'softInOut'), p = seg(t, T.precisou - 0.03, T.precisou + 0.3, 0, 1, 'snapSettle');
  const z = 0.655 + 0.03 * f + seg(t, T.casa, T.precisou, 0, 0.03, 'cruise') + 0.12 * p + seg(t, T.precisou + 0.3, T.estudio, 0, 0.02, 'cruise');
  const cam: Cam = {x: 2230 + 260 * (1 - f) - 900 * e, y: Math.min(3060 - 960 / z, 1605 + 60 * p), z, dx: Math.sin(t * 1.4) * 10}, bl = (1 - f) * 7 + e * 20;
  const sai = seg(t, T.casal - 0.2, T.casal + 0.22, 0, 1, 'accelExit');
  return (
    <Tudo>
      <Camada src="casal-sala.jpg" w={3840} h={3060} cam={{...cam, x: cam.x * 0.94 + 130}} style={{filter: bl > 0.3 ? `blur(${(bl / z).toFixed(1)}px)` : undefined}} />
      <Penumbra h={900} o={0.8} />
      <Letreiro t={t} sai={T.casal + 0.02} y={236} tam={190} linhas={[[{t: fala('da'), p: 'da sua'}], [{t: fala('casa'), p: 'casa', cor: COR.amarelo, tam: 340}]]} />
      <Letreiro t={t} sai={T.precisou} y={232} tam={172} linhas={[[{t: fala('Agora'), p: 'Agora'}, {t: fala('você', 1), p: 'você'}], [{t: fala('já'), p: 'já'}, {t: fala('sabe'), p: 'sabe!', cor: COR.amarelo, tam: 250}]]} />
      <Letreiro t={t} y={250} tam={232} rot={-3} x={0} linhas={[[{t: fala('Precisou'), p: 'Precisou?', cor: COR.amarelo}]]} />
      <Camada src="casal-gente.png" w={3400} h={2160} ox={440} oy={900} cam={cam} par={1.4} style={{filter: bl > 0.3 ? `blur(${(bl / z).toFixed(1)}px)` : undefined}} />
      {sai < 1 && <div style={{position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: `translate(${120 + 1100 * e + 1250 * sai - 20 * (t - T.casa)}px, ${690 + Math.sin(t * 9) * 5 * (1 - seg(t, T.casa, T.casa + 1, 0, 1))}px) scale(.56)`, filter: 'drop-shadow(-30px 30px 70px rgba(8,14,50,.5))'}}><Img src={foto('entregador.png')} /></div>}
      <Luz x={250} y={500} o={0.3} />
      <Vinheta />
    </Tudo>
  );
};
const Whats: React.FC<{s: number}> = ({s}) => <svg width={s} height={s} viewBox="0 0 24 24"><path d={WHATS_PATH} fill="#fff" /></svg>;
/** 17,4 a 23,4 s: o entregador no estúdio amarelo; a moto corta o quadro e assina. */
export const Fim: React.FC<{t: number}> = ({t}) => {
  const k = seg(t, T.estudio, T.estudio + 0.42, 0, 1, 'snapSettle'), passa = seg(t, T.final - 0.36, T.final + 0.34, 0, 1, 'softInOut'), lim = -420 + passa * 2100;
  const chega = seg(t, T.final - 0.3, T.final + 0.62, 0, 1, 'whip'), mx = -1000 + 1160 * chega, L = seg(t, T.final + 0.06, T.final + 0.5, 0, 1, 'snapSettle'), W = seg(t, 21.02, 21.4, 0, 1, 'popOver'), pul = 1 + 0.035 * Math.max(0, Math.sin((t - 21.5) * 5.4)) * seg(t, 21.6, 21.9, 0, 1), zf = 1 + seg(t, T.final, T.fim, 0, 0.03, 'cruise');
  const b1 = seg(t, fala('Farmácia', 2) - 0.03, fala('Farmácia', 2) + 0.35, 0, 1, 'snapSettle'), b2 = seg(t, fala('Jeremias', 1) - 0.03, fala('Jeremias', 1) + 0.09, 0, 1, 'whip') - 0.6 * seg(t, fala('Jeremias', 1) + 0.09, fala('Jeremias', 1) + 0.5, 0, 1, 'popOver');
  return (
    <Tudo style={{background: '#FFD91C'}}>
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(900px 1100px at 52% 52%, #FFF08A 0%, #FFDD24 48%, #F2B90A 100%)'}} />
      <div style={{position: 'absolute', left: 120, right: 120, top: 210 - 160 * (1 - k), opacity: k, transform: `scale(${1.25 - 0.25 * k + 0.15 * b2}) rotate(${-2.5 * b2}deg)`, filter: 'drop-shadow(0 16px 34px rgba(120,80,0,.3))'}}><Img src={staticFile('img/logo.png')} style={{width: '100%'}} /></div>
      <div style={{position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: `translate(${-130 + 1100 * (1 - k) - 34 * (t - T.estudio) - 90 * b1}px, ${600 - 14 * (t - T.estudio) - 120 * b1}px) scale(${0.57 + 0.012 * (t - T.estudio) + 0.05 * b1})`, filter: 'drop-shadow(-26px 34px 60px rgba(130,80,0,.45))'}}><Img src={foto('entregador.png')} /></div>
      <Letreiro t={t} y={1300} tam={250} rot={-3} x={0} linhas={[[{t: fala('Chama'), p: 'Chama!', cor: '#fff'}]]} sombra="0 8px 0 rgba(20,34,79,.9), 0 14px 44px rgba(20,34,79,.7)" />
      {/* a moto passa e troca o fundo */}
      {passa > 0 && <Tudo style={{clipPath: `polygon(0 0, ${lim + 260}px 0, ${lim - 160}px 100%, 0 100%)`}}>
        <Tudo style={{transform: `scale(${zf})`}}>
          <Pan d={-400 + 1500 * chega + 26 * t} style={{filter: 'blur(5px) saturate(.9)'}} />
          <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(24,44,116,.94) 0%, rgba(33,60,146,.84) 45%, rgba(30,52,130,.5) 62%, rgba(14,24,70,.72) 78%, rgba(12,20,62,.96) 100%)'}} />
          <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(720px 520px at 50% 60%, rgba(120,160,255,.5), rgba(120,160,255,0))'}} />
        </Tudo>
        <div style={{position: 'absolute', left: 130, right: 130, top: 210, opacity: L, transform: `translateY(${(1 - L) * -90}px) scale(${1.12 - 0.12 * L})`, filter: 'drop-shadow(0 18px 40px rgba(4,10,40,.5))'}}><Img src={staticFile('img/logo.png')} style={{width: '100%'}} /></div>
        <Letreiro t={t} y={598} tam={112} x={0} linhas={[[{t: fala('Nosso') + 0.1, p: 'Nosso'}, {t: fala('delivery'), p: 'delivery', cor: COR.amarelo}], [{t: fala('facilita'), p: 'facilita'}, {t: fala('sua', 1), p: 'a sua'}, {t: fala('vida'), p: 'vida!'}]]} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 1346, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, opacity: Math.min(1, W * 1.5), transform: `translateY(${(1 - W) * 90}px)`}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 20, background: COR.whatsapp, borderRadius: 60, padding: '18px 44px 18px 34px', fontFamily: 'Titulo', fontWeight: 800, fontStretch: '80%', fontSize: 62, letterSpacing: '-0.02em', color: '#fff', boxShadow: '0 18px 44px rgba(4,10,40,.5)', transform: `scale(${pul})`}}><Whats s={68} />{WHATSAPP ?? 'Chama no WhatsApp!'}</div>
          <div style={{fontFamily: 'Titulo', fontWeight: 700, fontStretch: '88%', fontSize: 38, color: '#fff', textShadow: '0 2px 14px rgba(6,12,46,.8)'}}>{INSTAGRAM}</div>
        </div>
      </Tudo>}
      {passa > 0 && <Moto t={t} x={mx} y={742} e={0.44} giro={900 * chega * 4} incl={5 * (seg(t, T.final + 0.2, T.final + 0.45, 0, 1, 'whip') - seg(t, T.final + 0.45, T.final + 0.9, 0, 1, 'popOver'))} />}
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, pointerEvents: 'none'}}><Vinheta /></div>
    </Tudo>
  );
};
