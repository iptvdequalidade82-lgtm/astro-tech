import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {C, FONT, INFO, s, T} from '../config';
import {clamp01, EASE, lerp, pop, prog, settle} from '../lib/motion';
import {Pill, RedStage} from '../components/Decor';
import {PinIcon, WhatsIcon} from '../components/Extra';

/**
 * CENA 07 — Assinatura: selo, loja, cidade e o WhatsApp.
 * O telefone NÃO é narrado (pedido do cliente). A locutora chama "Compre pelo nosso WhatsApp! Entregamos na sua casa!":
 * o telefone entra na palavra "WhatsApp" e o selo "ENTREGAMOS NA SUA CASA" na palavra "Entregamos".
 * Sem textos legais no rodapé (pedido do cliente).
 */
const LOGO = 'brand/logo-ultra-popular-uruana.png';

export const S7_Contato: React.FC<{a: number}> = ({a}) => {
  const f = useCurrentFrame();
  const inn = prog(f, a, a + 12);
  const logo = pop(f, a + 2, {stiffness: 130, mass: 1});
  const sheen = (prog(f, a + 24, a + 70) + prog(f, a + 150, a + 196)) % 1.0001;
  const loja = settle(f, a + 8, 140);
  const zapTxt = pop(f, s(T.whats) + 2, {stiffness: 170}); // "Compre pelo nosso WhatsApp"
  const zap = pop(f, s(T.whats + 0.96) - 6, {stiffness: 170}); // telefone, na palavra "WhatsApp"
  const ent = pop(f, s(T.whats + 1.84) - 6, {stiffness: 170}); // na palavra "Entregamos"
  const push = prog(f, a, a + 600, (x) => x);
  const pulse = f > s(T.whats + 3.8) ? 1 + 0.018 * Math.sin((f - s(T.whats + 3.8)) / 9) : 1;

  return (
    <AbsoluteFill style={{opacity: inn}}>
      <RedStage cy={560} glow={1.3} />
      <AbsoluteFill style={{transform: `scale(${1 + push * 0.03})`}}>
        {/* selo oficial */}
        <div style={{position: 'absolute', left: 540 - 220, top: 200, width: 440, height: 440, opacity: clamp01(logo * 2), transform: `scale(${lerp(0.6, 1, logo)})`}}>
          <div style={{position: 'absolute', inset: 6, borderRadius: '50%', boxShadow: '0 24px 40px rgba(40,0,4,0.55)'}} />
          <Img src={staticFile(LOGO)} style={{width: '100%', height: '100%', position: 'relative'}} />
          <div style={{position: 'absolute', inset: 0, WebkitMaskImage: `url(${staticFile(LOGO)})`, WebkitMaskSize: 'contain', background: `linear-gradient(110deg, rgba(255,255,255,0) ${lerp(-20, 120, sheen) - 12}%, rgba(255,255,255,0.55) ${lerp(-20, 120, sheen)}%, rgba(255,255,255,0) ${lerp(-20, 120, sheen) + 12}%)`, mixBlendMode: 'screen'}} />
        </div>

        <div style={{position: 'absolute', left: 0, right: 0, top: 700, textAlign: 'center', opacity: loja, transform: `translateY(${(1 - loja) * 40}px)`}}>
          <div style={{fontFamily: FONT.round, fontWeight: 900, fontSize: 56, color: C.white, lineHeight: 1.05, letterSpacing: 2, textShadow: '0 6px 16px rgba(40,0,4,0.45)'}}>{INFO.loja.toUpperCase()}</div>
          <div style={{display: 'inline-flex', alignItems: 'center', gap: 14, marginTop: 12, fontFamily: FONT.round, fontWeight: 800, fontSize: 48, color: C.yellow, letterSpacing: 6, textShadow: '0 6px 16px rgba(40,0,4,0.45)'}}>
            <PinIcon w={40} fill={C.yellow} dot={C.red} />
            {INFO.cidade.toUpperCase()}
          </div>
        </div>

        <div style={{position: 'absolute', left: 0, right: 0, top: 960, textAlign: 'center', opacity: clamp01(zapTxt * 2), transform: `translateY(${(1 - zapTxt) * 30}px)`, fontFamily: FONT.round, fontWeight: 800, fontSize: 46, color: C.yellow, letterSpacing: 4, textShadow: '0 6px 16px rgba(40,0,4,0.45)'}}>
          COMPRE PELO NOSSO WHATSAPP
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 1040, display: 'flex', justifyContent: 'center'}}>
          <div style={{opacity: clamp01(zap * 2), transform: `translateY(${(1 - zap) * 40}px) scale(${lerp(0.85, 1, zap) * pulse})`}}>
            <Pill size={104} tone="white" style={{gap: 26, paddingLeft: 40}}>
              <WhatsIcon size={94} />
              <span style={{color: C.red}}>{INFO.telefone}</span>
            </Pill>
          </div>
        </div>

        <div style={{position: 'absolute', left: 0, right: 0, top: 1290, display: 'flex', justifyContent: 'center'}}>
          <div style={{opacity: clamp01(ent * 2), transform: `translateY(${(1 - ent) * 30}px) scale(${lerp(0.85, 1, ent)}) rotate(-2deg)`}}>
            <Pill size={70} tone="yellow" style={{gap: 22, paddingLeft: 26}}>
              <Img src={staticFile('img/moto.png')} style={{height: 80, width: 80 * (970 / 697), filter: 'drop-shadow(0 4px 4px rgba(90,20,0,0.35))'}} />
              ENTREGAMOS NA SUA CASA
            </Pill>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
