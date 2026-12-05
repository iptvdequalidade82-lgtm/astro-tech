import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {C, FONT, INFO} from '../config';
import {clamp01, lerp, pop, prog, settle} from '../lib/motion';
import {Type3D} from '../components/Type3D';
import {Pill, RedStage} from '../components/Decor';

/** ASSINATURA — logo oficial, evento, datas, loja, cidade e telefone. Limpa e legível. */
export const S8_Assinatura: React.FC<{a: number}> = ({a}) => {
  const f = useCurrentFrame();
  const inn = prog(f, a, a + 18);
  const logo = pop(f, a + 2, {stiffness: 120, mass: 1});
  const sheen = prog(f, a + 30, a + 80);
  const dt = pop(f, a + 40, {stiffness: 180});
  const loja = settle(f, a + 52, 140);
  const tel = pop(f, a + 62, {stiffness: 170});

  return (
    <AbsoluteFill style={{opacity: inn}}>
      <RedStage cy={560} glow={1.3} />
      {/* logotipo oficial (selo) */}
      <div style={{position: 'absolute', left: 540 - 200, top: 80, width: 400, height: 400, perspective: 1400}}>
        <div style={{width: '100%', height: '100%', position: 'relative', opacity: clamp01(logo * 2), transform: `scale(${lerp(0.7, 1, logo)})`}}>
          <div style={{position: 'absolute', inset: 6, borderRadius: '50%', boxShadow: '0 24px 40px rgba(40,0,4,0.55)'}} />
          <Img src={staticFile('brand/logo-ultra-popular-uruana.png')} style={{width: '100%', height: '100%', position: 'relative'}} />
          <div style={{position: 'absolute', inset: 0, borderRadius: '50%', overflow: 'hidden', WebkitMaskImage: `url(${staticFile('brand/logo-ultra-popular-uruana.png')})`, WebkitMaskSize: 'contain', background: `linear-gradient(110deg, rgba(255,255,255,0) ${lerp(-20, 120, sheen) - 12}%, rgba(255,255,255,0.55) ${lerp(-20, 120, sheen)}%, rgba(255,255,255,0) ${lerp(-20, 120, sheen) + 12}%)`, mixBlendMode: 'screen'}} />
        </div>
      </div>

      <Type3D text="FEIRÃO" size={150} face="yellow" f={f} start={a + 14} stagger={2} style={{top: 500}} rx={6} />
      <Type3D text="DO LEITE E FRALDAS" size={84} face="white" f={f} start={a + 24} stagger={1.1} style={{top: 664}} rx={6} />

      <div style={{position: 'absolute', left: 0, right: 0, top: 800, display: 'flex', justifyContent: 'center'}}>
        <div style={{opacity: clamp01(dt * 2), transform: `translateY(${(1 - dt) * 40}px) scale(${lerp(0.85, 1, dt)})`}}>
          <Pill size={96} tone="yellow">7 E 8 DE DEZEMBRO</Pill>
        </div>
      </div>

      <div style={{position: 'absolute', left: 0, right: 0, top: 990, textAlign: 'center', opacity: loja, transform: `translateY(${(1 - loja) * 40}px)`}}>
        <div style={{fontFamily: FONT.round, fontWeight: 900, fontSize: 54, color: C.white, lineHeight: 1.05, letterSpacing: 2, textShadow: '0 6px 16px rgba(40,0,4,0.45)'}}>{INFO.loja.toUpperCase()}</div>
        <div style={{display: 'inline-flex', alignItems: 'center', gap: 14, marginTop: 10, fontFamily: FONT.round, fontWeight: 800, fontSize: 46, color: C.yellow, letterSpacing: 6, textShadow: '0 6px 16px rgba(40,0,4,0.45)'}}>
          <svg width={40} height={50} viewBox="0 0 24 30">
            <path d="M12 0C5.4 0 0 5.2 0 11.7 0 20.4 12 30 12 30s12-9.6 12-18.3C24 5.2 18.6 0 12 0z" fill={C.yellow} stroke={C.maroon} strokeWidth={1.6} />
            <circle cx="12" cy="11.5" r="4.6" fill={C.red} />
          </svg>
          {INFO.cidade.toUpperCase()}
        </div>
      </div>

      <div style={{position: 'absolute', left: 0, right: 0, top: 1196, textAlign: 'center', opacity: clamp01(tel * 2), transform: `translateY(${(1 - tel) * 30}px)`, fontFamily: FONT.round, fontWeight: 800, fontSize: 46, color: C.yellow, letterSpacing: 4, textShadow: '0 6px 16px rgba(40,0,4,0.45)'}}>
        PEÇA PELO WHATSAPP
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1276, display: 'flex', justifyContent: 'center'}}>
        <div style={{opacity: clamp01(tel * 2), transform: `translateY(${(1 - tel) * 40}px) scale(${lerp(0.85, 1, tel)})`}}>
          <Pill size={100} tone="white" style={{gap: 26, paddingLeft: 40}}>
            <svg width={92} height={92} viewBox="0 0 48 48">
              <path d="M24 2.5C12.1 2.5 2.5 12 2.5 23.6c0 4 1.1 7.7 3.1 10.9L3 45.5l11.4-3c3 1.6 6.3 2.4 9.6 2.4 11.9 0 21.5-9.5 21.5-21.2S35.9 2.5 24 2.5z" fill="#25B04A" />
              <path d="M17.5 13.5c.6-.6 1.6-.6 2.1.1l2.6 3.4c.4.6.4 1.4-.1 1.9l-1.7 1.8c1.2 2.6 3.2 4.6 5.8 5.8l1.8-1.7c.5-.5 1.3-.5 1.9-.1l3.4 2.6c.7.5.7 1.5.1 2.1l-1.9 1.9c-1.2 1.2-3 1.6-4.6 1C20.6 30.3 17.7 27.4 15.6 21.3c-.6-1.6-.2-3.4 1-4.6z" fill="#fff" />
            </svg>
            {INFO.telefone}
          </Pill>
        </div>
      </div>
    </AbsoluteFill>
  );
};
