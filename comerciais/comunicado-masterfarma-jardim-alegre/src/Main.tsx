import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {C, DURATION, NUM1, NUM2, VOZ_FILE, q} from './config';
import {Grain, Vinheta} from './lib/fx';
import {EASE, clamp01, lerp, pop, prog} from './lib/motion';
import {Cena, Check, Compartilhar, Linha, Logo, Pin, Script, Wa, WaGlyph} from './marca';
import {Gig, SKEW, Tag, css} from './texto';
import {Brilho, Contato, FiltroTinta, GLOSS, TINTA, bisel, elev, material, tom} from './luz';

/* ---------- cortes ---------- */
const K = {
  c2: q('masterfarma') - 8,
  c3: q('devido') - 10,
  c4: q('apartir') - 10,
  c5: q('n1') - 16,
  c6: q('salve') - 10,
  c7: q('master2') - 10,
};

/* ---------- 1. Moradores do Jardim Alegre, em Telêmaco Borba ---------- */
const Moradores: React.FC = () => {
  const f = useCurrentFrame();
  const pinS = pop(f, q('telemaco') - 4, {damping: 10, stiffness: 200});
  return (
    <>
      <Tag a={q('moradores')} txt="MORADORES DO" y={720} size={56} fundo={C.gray} />
      <Script a={q('jardim') - 8} y={940} w={940} />
      {f >= q('telemaco') - 4 && (
        <div style={{position: 'absolute', left: 540 - 60, top: 1090, width: 120, height: 120, transform: `translateY(${(1 - Math.min(1, pinS)) * -120}px) scale(${pinS})`}}>
          <Pin size={120} />
        </div>
      )}
      <Gig a={q('telemaco') + 2} txt="TELÊMACO BORBA" y={1310} cor={C.gray} larg={900} max={118} peso="r900" />
    </>
  );
};

/* ---------- 2. A Masterfarma tem um comunicado importante para vocês! ---------- */
const Pulso: React.FC<{a: number; y: number}> = ({a, y}) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  const aneis = [0, 1, 2].map((i) => {
    const t = ((f - a - i * 22) % 66) / 66;
    if (f - a - i * 22 < 0) return null;
    return (
      <div key={i} style={{position: 'absolute', left: 540 - 300, top: y - 300, width: 600, height: 600, borderRadius: '50%', border: '6px solid rgba(255,255,255,0.55)',
        transform: `scale(${lerp(0.5, 1.9, t)})`, opacity: (1 - t) * 0.8}} />
    );
  });
  return <>{aneis}</>;
};
const Comunicado: React.FC = () => {
  const f = useCurrentFrame();
  const imp = q('importante') - 2;
  const st = f >= imp ? pop(f, imp, {damping: 9, stiffness: 260}) : 0;
  return (
    <>
      <Logo a={K.c2 + 10} y={470} w={700} card />
      <Pulso a={q('comunicado')} y={1000} />
      <Gig a={q('comunicado') - 3} txt="COMUNICADO" y={940} modo="slam" max={190} larg={960} />
      {f >= imp && (
        <div style={{position: 'absolute', left: 540 - 400, top: 1050, width: 800, height: 170, transform: `rotate(-3deg) scale(${lerp(1.8, 1, Math.min(1, st))}) skewX(${SKEW}deg)`, opacity: Math.min(1, st * 3)}}>
          {/* placa amarela com espessura: lateral escura (baixo-direita), face com luz de cima-esquerda, gloss e bisel */}
          <div style={{position: 'absolute', inset: 0, borderRadius: 26, transform: 'translate(4px, 11px)', background: `linear-gradient(180deg, ${tom(C.yellow, -0.3)}, ${tom(C.yellow, -0.48)})`, boxShadow: elev(3, TINTA.vermelho, 1.5)}} />
          <div style={{position: 'absolute', inset: 0, background: material(C.yellow, 0.3, -0.1), borderRadius: 26, boxShadow: bisel(0.75, 0.14, 0.1)}} />
          <div style={{position: 'absolute', inset: 0, borderRadius: 26, background: GLOSS, opacity: 0.8}} />
          <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', ...css('r900'), fontSize: 122, color: C.ink, letterSpacing: '-0.01em',
            textShadow: '0 2px 0 rgba(255,255,255,0.45), 0 -1px 0 rgba(120,70,0,0.25)'}}>IMPORTANTE</div>
          <Brilho f={f} a={imp + 10} dur={34} raio={26} op={0.75} />
        </div>
      )}
      <Linha a={q('voces') - 4} txt="PARA VOCÊS!" y={1340} size={78} cor={C.white} peso="r900" />
    </>
  );
};

/* ---------- 3. Restrição no WhatsApp: número anterior indisponível ---------- */
const Problema: React.FC = () => {
  const f = useCurrentFrame();
  const ant = q('anterior') - 8;
  const ind = q('indisponivel') - 2;
  const glitch = f >= ind && f < ind + 24 ? Math.sin(f * 2.7) * 18 * (1 - (f - ind) / 24) : 0;
  const cardP = f >= ant ? pop(f, ant, {damping: 14, stiffness: 160}) : 0;
  const cinza = prog(f, ind, ind + 20);
  const st = f >= ind ? pop(f, ind, {damping: 9, stiffness: 280}) : 0;
  return (
    <>
      <Tag a={q('devido')} b={ant - 6} txt="DEVIDO A UMA" y={600} fundo={C.red} size={52} />
      <Gig a={q('restricao') - 3} b={ant - 6} txt="RESTRIÇÃO" y={760} max={176} />
      <Wa a={q('whatsapp1') - 6} b={ant - 6} x={540} y={1060} size={250} />
      <Linha a={q('whatsapp1') + 4} b={ant - 6} txt="NO WHATSAPP" y={1290} size={92} cor={C.white} peso="r900" />

      {f >= ant && (
        <div style={{position: 'absolute', left: 90, top: 700, width: 900, height: 330, transform: `translateX(${glitch}px) scale(${lerp(0.8, 1, Math.min(1, cardP))})`, opacity: Math.min(1, cardP * 2)}}>
          <Contato w={860} h={60} left={40} top={300} t={TINTA.escuro} op={0.7} />
          <div style={{position: 'absolute', inset: 0, borderRadius: 44, background: 'linear-gradient(155deg, #444447 0%, #303032 48%, #242426 100%)',
            boxShadow: `${elev(3, TINTA.escuro, 2.4)}, ${bisel(0.16, 0.3, 0.22)}`}} />
          <div style={{position: 'absolute', inset: 0, borderRadius: 44, background: GLOSS, opacity: 0.35}} />
          <div style={{position: 'absolute', left: 60, top: 85, width: 160, height: 160, borderRadius: '50%', background: C.wa, filter: `grayscale(${cinza})`, opacity: lerp(1, 0.55, cinza)}}>
            <div style={{position: 'absolute', inset: 30}}><WaGlyph size={100} /></div>
          </div>
          <div style={{position: 'absolute', left: 250, top: 96, ...css('r800'), fontSize: 40, color: 'rgba(255,255,255,0.6)', letterSpacing: '0.04em', transform: `skewX(${SKEW}deg)`}}>NOSSO</div>
          <div style={{position: 'absolute', left: 248, top: 140, ...css('r900'), fontSize: 66, color: lerp(1, 0.5, cinza) > 0.7 ? C.white : '#8A8A8D', transform: `skewX(${SKEW}deg)`, whiteSpace: 'nowrap'}}>
            NÚMERO ANTERIOR
          </div>
          {/* risco */}
          <div style={{position: 'absolute', left: 250, top: 186, height: 10, width: 560 * prog(f, ind + 4, ind + 18, EASE.snap), background: C.red, borderRadius: 5, transform: 'rotate(-2deg)'}} />
        </div>
      )}
      {f >= ind && (
        <div style={{position: 'absolute', left: 540 - 380, top: 1060, width: 760, height: 160, transform: `rotate(-6deg) scale(${lerp(2, 1, Math.min(1, st))})`, opacity: Math.min(1, st * 3)}}>
          {/* carimbo de tinta: falhas, densidade irregular e borda comida; leve brilho de tinta úmida */}
          <FiltroTinta id="tinta-indisp" seed={11} />
          <div style={{position: 'absolute', inset: 0, filter: 'url(#tinta-indisp)'}}>
            <div style={{position: 'absolute', inset: 0, border: `10px solid ${C.red}`, borderRadius: 28, background: 'rgba(215,55,67,0.16)'}} />
            <div style={{position: 'absolute', inset: 16, border: `3px solid ${C.red}`, borderRadius: 18, opacity: 0.85}} />
            <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', ...css('r900'), fontSize: 104, color: C.redHot, letterSpacing: '0.02em', transform: `skewX(${SKEW}deg)`}}>INDISPONÍVEL</div>
          </div>
        </div>
      )}
      <Linha a={q('atendimento') - 4} txt="PARA ATENDIMENTO" y={1360} size={64} cor="rgba(255,255,255,0.75)" />
    </>
  );
};

/* ---------- 4. A partir de agora... exclusivamente pelos seguintes números ---------- */
const Setas: React.FC<{a: number; y: number}> = ({a, y}) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  return (
    <>
      {[0, 1, 2].map((i) => {
        const t = ((f - a) / 40 + i / 3) % 1;
        return (
          <svg key={i} width={120} height={70} viewBox="0 0 24 14" style={{position: 'absolute', left: 480, top: y + t * 90 - 35, opacity: Math.sin(t * Math.PI) * prog(f, a, a + 12)}}>
            <path d="M2 2l10 10L22 2" fill="none" stroke={C.red} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        );
      })}
    </>
  );
};
const Virada: React.FC = () => (
  <>
    <Tag a={q('apartir') - 2} txt="A PARTIR DE AGORA" y={560} fundo={C.yellow} cor={C.ink} size={58} peso="r900" />
    <Wa a={q('agora') + 14} x={540} y={790} size={190} />
    <Gig a={q('agora') + 22} txt="ATENDIMENTOS" y={990} cor={C.gray} max={140} />
    <Gig a={q('whatsapp2') - 4} txt="PELO WHATSAPP" y={1125} cor={C.red} max={120} dir={-1} />
    <ExclusivoBox />
    <Linha a={q('seguintes') - 4} txt="PELOS SEGUINTES NÚMEROS:" y={1450} size={62} cor={C.gray} peso="r800" />
    <Setas a={q('numeros')} y={1580} />
  </>
);
const ExclusivoBox: React.FC = () => {
  const f = useCurrentFrame();
  const a = q('exclusivamente') - 3;
  if (f < a) return null;
  const st = pop(f, a, {damping: 10, stiffness: 240});
  return (
    <div style={{position: 'absolute', left: 540 - 470, top: 1215, width: 940, height: 140, transform: `rotate(-2deg) scale(${lerp(1.7, 1, Math.min(1, st))}) skewX(${SKEW}deg)`, opacity: Math.min(1, st * 3)}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: 24, transform: 'translate(4px, 10px)', background: `linear-gradient(180deg, ${C.redDeep}, ${tom(C.redDeep, -0.35)})`, boxShadow: elev(3, TINTA.papel, 1.2)}} />
      <div style={{position: 'absolute', inset: 0, background: material(C.red, 0.16, -0.12), borderRadius: 24, boxShadow: bisel(0.45, 0.18, 0.12)}} />
      <div style={{position: 'absolute', inset: 0, borderRadius: 24, background: GLOSS, opacity: 0.7}} />
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', ...css('r900'), fontSize: 88, color: C.white,
        textShadow: '1px 3px 0 rgba(110,0,18,0.45), 3px 8px 14px rgba(80,0,12,0.3)'}}>EXCLUSIVAMENTE</div>
      <Brilho f={f} a={a + 12} dur={32} raio={24} op={0.55} />
    </div>
  );
};

/* ---------- 5. Os dois números ---------- */
const Digito: React.FC<{a: number; ch: string; size: number; cor: string}> = ({a, ch, size, cor}) => {
  const f = useCurrentFrame();
  const vis = f >= a;
  const p = vis ? prog(f, a, a + 10, EASE.snap) : 0;
  return (
    <span style={{display: 'inline-block', position: 'relative', opacity: vis ? 1 : 0.12, color: vis ? cor : '#B9B4B0',
      transform: `translateY(${(1 - p) * -24}px) scale(${lerp(1.35, 1, p)})`, filter: p < 1 && vis ? `blur(${(1 - p) * 5}px)` : undefined}}>{ch}</span>
  );
};
const Cartao: React.FC<{a: number; tA: number; tB: number; tFim: number; y: number; n: typeof NUM1; idx: number}> = ({a, tA, tB, tFim, y, n, idx}) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  const s = pop(f, a, {damping: 15, stiffness: 150});
  const fs = 132;
  const da = Math.max(6, (tB - tA) / n.a.length);
  const db = Math.max(6, (tFim - tB) / n.b.length);
  const btn = tFim + 2;
  const press = tFim + 16;
  const bp = f >= btn ? pop(f, btn, {damping: 13, stiffness: 200}) : 0;
  const pr = f >= press ? prog(f, press, press + 6) * (1 - prog(f, press + 6, press + 16)) : 0;
  const salvo = prog(f, press + 4, press + 18, EASE.snap);
  const sobe = 1 + 0.02 * clamp01((f - a) / 300);
  return (
    <div style={{position: 'absolute', left: 70, top: y - 230, width: 940, height: 460, transform: `translateY(${(1 - Math.min(1, s)) * 220}px) scale(${lerp(0.9, 1, Math.min(1, s)) * sobe})`, opacity: Math.min(1, s * 2.2)}}>
      <Contato w={880} h={56} left={50} top={432} op={0.34} />
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(155deg, #FFFFFF 0%, #FCFAF8 45%, #F0EAE6 100%)', borderRadius: 48,
        boxShadow: `${elev(3, TINTA.papel, 1.1)}, ${bisel(1, 0.07, 0.18)}, inset 0 0 0 1px rgba(255,255,255,0.7)`}} />
      <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: 22, background: `linear-gradient(180deg, ${C.redHot}, ${C.red} 50%, ${C.redDeep})`, borderRadius: '48px 0 0 48px',
        boxShadow: 'inset -2px 0 3px rgba(90,0,14,0.25), inset 0 2px 0 rgba(255,255,255,0.35)'}} />
      <div style={{position: 'absolute', left: 70, top: 46, width: 110, height: 110, borderRadius: '50%', background: C.wa}}>
        <div style={{position: 'absolute', inset: 20}}><WaGlyph size={70} /></div>
      </div>
      <div style={{position: 'absolute', left: 205, top: 58, ...css('r800'), fontSize: 38, color: '#8C8784', letterSpacing: '0.06em'}}>WHATSAPP {idx}</div>
      <div style={{position: 'absolute', left: 203, top: 98, ...css('r900'), fontSize: 50, color: C.red, transform: `skewX(${SKEW}deg)`}}>
        {[...n.ddd].map((c, i) => <Digito key={i} a={a + 6 + i * 2} ch={c} size={50} cor={C.red} />)}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 168, textAlign: 'center', ...css('r900'), fontSize: fs, lineHeight: `${fs * 1.1}px`, letterSpacing: '-0.01em', transform: `skewX(${SKEW}deg)`, whiteSpace: 'nowrap'}}>
        {[...n.a].map((c, i) => <Digito key={`a${i}`} a={tA + Math.round(i * da)} ch={c} size={fs} cor={C.ink} />)}
        <Digito a={tB - 4} ch="-" size={fs} cor={C.red} />
        {[...n.b].map((c, i) => <Digito key={`b${i}`} a={tB + Math.round(i * db)} ch={c} size={fs} cor={C.ink} />)}
      </div>
      {/* botão salvar */}
      {f >= btn && (
        <div style={{position: 'absolute', left: 470 - 230, top: 336, width: 460, height: 88, transform: `scale(${Math.min(1, bp) * (1 - pr * 0.08)})`}}>
          <div style={{position: 'absolute', inset: 0, borderRadius: 44, background: material(salvo > 0.5 ? C.waDeep : C.red, 0.16, -0.14),
            boxShadow: `${elev(1, TINTA.papel, 1.3 - pr)}, ${bisel(0.4, 0.2, 0.1)}`}} />
          <div style={{position: 'absolute', inset: 0, borderRadius: 44, background: GLOSS, opacity: 0.6}} />
          <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, ...css('r800'), fontSize: 38, color: C.white, letterSpacing: '0.05em'}}>
            {salvo > 0.5 ? <><Check size={44} p={prog(f, press + 8, press + 22)} /> CONTATO SALVO</> : <>+ SALVAR CONTATO</>}
          </div>
          {/* dedo/tap: onda */}
          {f >= press && f < press + 30 && (
            <div style={{position: 'absolute', left: 230 - 60, top: 44 - 60, width: 120, height: 120, borderRadius: '50%', background: 'rgba(255,255,255,0.5)',
              transform: `scale(${lerp(0.2, 3, prog(f, press, press + 30))})`, opacity: 1 - prog(f, press, press + 30)}} />
          )}
        </div>
      )}
      {/* número completo: varredura de luz no cartão */}
      <Brilho f={f} a={tFim - 2} dur={36} raio={48} op={0.5} larg={12} />
    </div>
  );
};
const Numeros: React.FC = () => (
  <>
    <Logo a={K.c5 + 14} y={330} w={460} />
    <Cartao a={q('n1') - 10} tA={q('n1b')} tB={q('n1c')} tFim={q('n1fim')} y={790} n={NUM1} idx={1} />
    <Cartao a={q('n2') - 10} tA={q('n2b')} tB={q('n2c')} tFim={q('n2fim')} y={1310} n={NUM2} idx={2} />
  </>
);

/* ---------- 6. Salve e compartilhe ---------- */
const Bolhas: React.FC<{a: number; y: number}> = ({a, y}) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  const alvos = [[-370, -60], [-250, 110], [340, -80], [390, 90], [-170, -130], [200, 130]];
  return (
    <>
      {alvos.map(([dx, dy], i) => {
        const p = prog(f, a + i * 5, a + i * 5 + 26, EASE.snap);
        const fl = Math.sin((f - a) / 20 + i) * 8;
        return (
          <div key={i} style={{position: 'absolute', left: 540 - 55 + dx * p, top: y - 45 + dy * p + fl, width: 110, height: 90, transform: `scale(${p})`, opacity: p}}>
            <div style={{position: 'absolute', inset: 0, borderRadius: 26, background: C.white, boxShadow: '0 14px 28px rgba(60,0,10,0.3)'}} />
            <div style={{position: 'absolute', left: 33, top: 23}}><WaGlyph size={44} color={C.wa} /></div>
          </div>
        );
      })}
    </>
  );
};
const Salve: React.FC = () => {
  const f = useCurrentFrame();
  const comp = q('compartilhe') - 4;
  const ic = f >= comp ? pop(f, comp + 6, {damping: 11, stiffness: 200}) : 0;
  return (
    <>
      <Gig a={q('salve') - 3} txt="SALVE" y={560} modo="slam" max={230} />
      <Gig a={q('contatos') - 3} txt="NOSSOS CONTATOS" y={740} cor={C.yellow} max={110} dir={-1} sombra={'0 6px 0 rgba(90,0,12,0.35), 0 16px 34px rgba(30,0,6,0.3)'} />
      <Gig a={comp} txt="E COMPARTILHE" y={900} max={112} />
      <Bolhas a={comp + 10} y={1190} />
      {f >= comp && (
        <div style={{position: 'absolute', left: 540 - 110, top: 1190 - 110, width: 220, height: 220, borderRadius: '50%', background: C.white, transform: `scale(${ic})`, boxShadow: '0 26px 50px rgba(60,0,10,0.35)'}}>
          <div style={{position: 'absolute', left: 45, top: 45}}><Compartilhar size={130} cor={C.red} /></div>
        </div>
      )}
      <Linha a={q('amigos') - 4} txt="COM SEUS AMIGOS" y={1470} size={84} cor={C.white} peso="r900" />
      <Linha a={q('familiares') - 2} txt="E FAMILIARES!" y={1580} size={84} cor={C.yellow} peso="r900" />
    </>
  );
};

/* ---------- 7. Assinatura ---------- */
const Pilula: React.FC<{a: number; y: number; n: typeof NUM1}> = ({a, y, n}) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  const p = prog(f, a, a + 18, EASE.snap);
  return (
    <div style={{position: 'absolute', left: 540 - 400, top: y - 62, width: 800, height: 124, transform: `translateX(${(1 - p) * 300}px)`, opacity: p}}>
      <Contato w={760} h={40} left={30} top={104} op={0.36} />
      <div style={{position: 'absolute', inset: 0, borderRadius: 62, background: material(C.gray, 0.14, -0.22), boxShadow: `${elev(2, TINTA.papel, 1.2)}, ${bisel(0.22, 0.3, 0.2)}`}} />
      <div style={{position: 'absolute', inset: 0, borderRadius: 62, background: GLOSS, opacity: 0.5}} />
      <Brilho f={f} a={a + 14} dur={34} raio={62} op={0.35} />
      <div style={{position: 'absolute', left: 16, top: 16, width: 92, height: 92, borderRadius: '50%', background: C.wa}}><div style={{position: 'absolute', inset: 16}}><WaGlyph size={60} /></div></div>
      <div style={{position: 'absolute', left: 120, right: 20, top: 0, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', ...css('r900'), fontSize: 68, color: C.white, textShadow: '1px 3px 0 rgba(0,0,0,0.35)', transform: `skewX(${SKEW}deg)`, whiteSpace: 'nowrap'}}>
        <span style={{color: C.yellow, marginRight: 16}}>{n.ddd}</span>{n.a}-{n.b}
      </div>
    </div>
  );
};
const Final: React.FC = () => (
  <>
    <Logo a={q('master2') - 4} y={600} w={900} />
    <Gig a={q('sempre') - 4} txt="SEMPRE PERTO" y={930} cor={C.gray} max={130} />
    <Gig a={q('perto') + 4} txt="DE VOCÊ!" y={1080} cor={C.red} max={150} modo="slam" />
    <Pilula a={q('perto') + 22} y={1320} n={NUM1} />
    <Pilula a={q('perto') + 32} y={1470} n={NUM2} />
  </>
);

export const Main: React.FC = () => {
  const f = useCurrentFrame();
  const fim = DURATION;
  return (
    <AbsoluteFill style={{background: C.paper}}>
      <Cena a={0} b={K.c2} entrada="corte" fundo="papel"><Moradores /></Cena>
      <Cena a={K.c2} b={K.c3} entrada="cruz" fundo="vermelho"><Comunicado /></Cena>
      <Cena a={K.c3} b={K.c4} entrada="whip" fundo="escuro"><Problema /></Cena>
      <Cena a={K.c4} b={K.c5} entrada="cruz" fundo="papel" saida="sobe"><Virada /></Cena>
      <Cena a={K.c5} b={K.c6} entrada="sobe" fundo="papel"><Numeros /></Cena>
      <Cena a={K.c6} b={K.c7} entrada="cruz" fundo="vermelho"><Salve /></Cena>
      <Cena a={K.c7} b={fim} entrada="cruz" fundo="papel"><Final /></Cena>
      {f >= K.c3 - 2 && f < K.c4 + 24 && <Vinheta op={0.55} cor="0,0,0" />}
      <Grain op={0.05} />
      <Audio src={staticFile(VOZ_FILE)} />
    </AbsoluteFill>
  );
};
