import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {C, FONT, INFO, s, T} from '../config';
import {clamp01, EASE, lerp, pop, prog, settle} from '../lib/motion';
import {Pill, RedStage} from '../components/Decor';
import {Aviso, PinIcon, WhatsIcon} from '../components/Extra';

/**
 * CENA 07 — Assinatura: selo, loja, cidade e o WhatsApp.
 * Os dígitos do telefone aparecem exatamente quando a locutora fala cada um (largura fixa: nada pula).
 * Depois, o selo "ENTREGAMOS EM CASA" fecha a ideia da peça.
 */
const LOGO = 'brand/logo-ultra-popular-uruana.png';

export const S7_Contato: React.FC<{a: number}> = ({a}) => {
  const f = useCurrentFrame();
  const inn = prog(f, a, a + 12);
  const logo = pop(f, a + 2, {stiffness: 130, mass: 1});
  const sheen = (prog(f, a + 24, a + 70) + prog(f, s(T.fimVoz) + 30, s(T.fimVoz) + 76)) % 1.0001;
  const loja = settle(f, a + 8, 140);
  const zap = pop(f, s(T.ddd) - 14, {stiffness: 170});
  const ent = pop(f, s(T.d9) + 12, {stiffness: 170});
  const push = prog(f, a, a + 600, (x) => x);
  const pulse = f > s(T.fimVoz) ? 1 + 0.018 * Math.sin((f - s(T.fimVoz)) / 9) : 1;

  // telefone: cada caractere com o seu instante de fala
  const chars = INFO.telefone.split('');
  const at = [T.ddd, T.ddd, T.ddd, T.ddd, T.ddd, T.d1, T.d2, T.d3, T.d4, T.d5, T.d6, T.d6, T.d7, T.d8, T.d9].map((t) => s(t) - 3);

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

        <div style={{position: 'absolute', left: 0, right: 0, top: 960, textAlign: 'center', opacity: clamp01(zap * 2), transform: `translateY(${(1 - zap) * 30}px)`, fontFamily: FONT.round, fontWeight: 800, fontSize: 46, color: C.yellow, letterSpacing: 4, textShadow: '0 6px 16px rgba(40,0,4,0.45)'}}>
          PEÇA PELO WHATSAPP
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 1040, display: 'flex', justifyContent: 'center'}}>
          <div style={{opacity: clamp01(zap * 2), transform: `translateY(${(1 - zap) * 40}px) scale(${lerp(0.85, 1, zap) * pulse})`}}>
            <Pill size={104} tone="white" style={{gap: 26, paddingLeft: 40}}>
              <WhatsIcon size={94} />
              <span style={{display: 'inline-flex'}}>
                {chars.map((ch, i) => {
                  const p = pop(f, at[i], {stiffness: 260, mass: 0.7});
                  const hot = 1 - prog(f, at[i] + 2, at[i] + 16);
                  return (
                    <span key={i} style={{display: 'inline-block', whiteSpace: 'pre', opacity: clamp01(p * 3), transform: `translateY(${(1 - p) * -34}px) scale(${lerp(1.5, 1, p)})`, color: hot > 0.5 && f >= at[i] ? C.redHot : C.red}}>
                      {ch}
                    </span>
                  );
                })}
              </span>
            </Pill>
          </div>
        </div>

        <div style={{position: 'absolute', left: 0, right: 0, top: 1290, display: 'flex', justifyContent: 'center'}}>
          <div style={{opacity: clamp01(ent * 2), transform: `translateY(${(1 - ent) * 30}px) scale(${lerp(0.85, 1, ent)}) rotate(-2deg)`}}>
            <Pill size={70} tone="yellow" style={{gap: 22, paddingLeft: 26}}>
              <Img src={staticFile('img/moto.png')} style={{height: 80, width: 80 * (970 / 697), filter: 'drop-shadow(0 4px 4px rgba(90,20,0,0.35))'}} />
              ENTREGAMOS EM CASA
            </Pill>
          </div>
        </div>
      </AbsoluteFill>
      <Aviso f={f} start={a + 16} med />
    </AbsoluteFill>
  );
};
