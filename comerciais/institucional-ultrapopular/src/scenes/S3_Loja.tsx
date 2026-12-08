import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {C, s, shadowFor, T, TYPE} from '../config';
import {clamp01, EASE, lerp, pop, prog} from '../lib/motion';
import {Type3D} from '../components/Type3D';
import {RedStage} from '../components/Decor';
import {YellowStage} from '../components/Extra';

/**
 * CENA 03 — "venha para a Ultra Popular! O melhor preço da cidade é aqui!"
 * Fundo amarelo herdado do disco da cena 02; o selo da loja entra com duas ondas.
 * No "melhor preço", o vermelho se abre a partir do selo, que sobe para o topo (elemento contínuo),
 * e a etiqueta "É AQUI!" cai pendurada e balança até assentar.
 */
const LOGO = 'brand/logo-ultra-popular-uruana.png';

export const S3_Loja: React.FC<{a: number}> = ({a}) => {
  const f = useCurrentFrame();
  const logoIn = pop(f, s(T.ultra) - 10, {stiffness: 150, mass: 1});
  const mv = prog(f, s(T.melhor) - 16, s(T.melhor) + 6, EASE.inOut);
  const size = lerp(640, 360, mv);
  const cy = lerp(930, 330, mv);
  const reveal = prog(f, s(T.melhor) - 16, s(T.melhor) + 4, EASE.in);
  const sheen = prog(f, s(T.popular), s(T.popular) + 36);

  // ondas no impacto do selo
  const ring = (d: number) => {
    const t = prog(f, s(T.ultra) - 4 + d, s(T.ultra) + 30 + d, EASE.out);
    return t > 0 && t < 1 ? (
      <div key={d} style={{position: 'absolute', left: 540 - 360, top: 930 - 360, width: 720, height: 720, borderRadius: '50%', border: `${lerp(26, 2, t)}px solid ${C.red}`, opacity: (1 - t) * (1 - mv), transform: `scale(${lerp(0.9, 1.7, t)})`}} />
    ) : null;
  };

  // etiqueta pendurada
  const tagT = f - (s(T.aqui) - 8);
  const tagIn = pop(f, s(T.aqui) - 8, {stiffness: 190});
  const swing = tagT > 0 ? 16 * Math.exp(-tagT / 16) * Math.cos(tagT * 0.3) : 0;

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <YellowStage cy={930} />
      {/* vermelho abrindo a partir do selo */}
      <div style={{position: 'absolute', inset: 0, clipPath: `circle(${reveal * 2200}px at 540px ${cy}px)`}}>
        <RedStage cy={420} glow={1.2} />
      </div>

      <Type3D text="VENHA PARA A" size={120} face="red" shadow="#B8860B" f={f} start={a + 2} stagger={1.8} style={{top: 300, opacity: 1 - prog(f, s(T.melhor) - 18, s(T.melhor) - 8)}} />

      {ring(0)}
      {ring(8)}
      <div style={{position: 'absolute', left: 540 - size / 2, top: cy - size / 2, width: size, height: size, opacity: clamp01(logoIn * 2.5), transform: `scale(${lerp(0.45, 1, logoIn)})`}}>
        <div style={{position: 'absolute', inset: '3%', borderRadius: '50%', boxShadow: '0 26px 50px rgba(60,0,6,0.45)'}} />
        <Img src={staticFile(LOGO)} style={{position: 'relative', width: '100%', height: '100%'}} />
        <div style={{position: 'absolute', inset: 0, WebkitMaskImage: `url(${staticFile(LOGO)})`, WebkitMaskSize: 'contain', background: `linear-gradient(110deg, rgba(255,255,255,0) ${lerp(-20, 120, sheen) - 12}%, rgba(255,255,255,0.55) ${lerp(-20, 120, sheen)}%, rgba(255,255,255,0) ${lerp(-20, 120, sheen) + 12}%)`, mixBlendMode: 'screen'}} />
      </div>

      <Type3D text="O MELHOR PREÇO" size={124} face="white" f={f} start={s(T.melhor) - 2} stagger={1.6} style={{top: 570}} />
      <Type3D text="DA CIDADE" size={190} face="yellow" f={f} start={s(T.cidade) - 6} stagger={2} style={{top: 720}} />

      {/* etiqueta "É AQUI!" */}
      <div style={{position: 'absolute', left: 540, top: 985, width: 0, height: 0, opacity: clamp01(tagIn * 3), transform: `translateY(${(1 - tagIn) * -180}px) rotate(${swing}deg)`, transformOrigin: '0 0'}}>
        <div style={{position: 'absolute', left: -3, top: 0, width: 6, height: 70, background: C.cream, borderRadius: 3, boxShadow: '0 4px 8px rgba(40,0,4,0.35)'}} />
        <div style={{position: 'absolute', left: -370, top: 58, width: 740, height: 380, filter: 'drop-shadow(0 26px 34px rgba(40,0,4,0.5))'}}>
          <div style={{position: 'absolute', inset: 0, background: `linear-gradient(180deg, ${C.yellowHot} 0%, ${C.yellow} 55%, #F4BC10 100%)`, clipPath: 'polygon(14% 0, 86% 0, 100% 16%, 100% 100%, 0 100%, 0 16%)'}}>
            <div style={{position: 'absolute', left: 370 - 22, top: 26, width: 44, height: 44, borderRadius: '50%', background: C.redDeep, boxShadow: 'inset 0 4px 6px rgba(0,0,0,0.35)'}} />
            <div style={{position: 'absolute', left: 0, right: 0, top: 110, textAlign: 'center', whiteSpace: 'nowrap', ...TYPE.head, fontSize: 196, lineHeight: 1, color: C.red, textShadow: shadowFor(196, '#B8860B')}}>É AQUI!</div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
