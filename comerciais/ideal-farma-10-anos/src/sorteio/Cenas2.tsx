import React from 'react';
import {AbsoluteFill, Img, random, staticFile} from 'remotion';
import {TYPE} from '../config';
import {EASE, lerp, prog, settle, tw} from '../lib/motion';
import {f, T} from './cues';
import {Confete, Fenda, FundoNavy, Laco, P, popS} from './kit';

/* ---------------------------------------------------------------------------
 * CENA 3 — "a cada R$ 50,00 em compras, você ganha 1 cupom para concorrer a essa superpremiação!"
 * A nota sai da impressora; o canhoto destaca no picote e vira o cupom.
 * O cupom abre espaço para a moto (superpremiação).
 * ------------------------------------------------------------------------- */
const PW = 600;
const PX = 540 - PW / 2;
const SLOT = 1580;
const PICOTE = 745;
const PH = 985;

const Tracejado: React.FC<{y: number; cor?: string}> = ({y, cor = '#B9BFCC'}) => (
  <div style={{position: 'absolute', left: 36, right: 36, top: y, height: 0, borderTop: `3px dashed ${cor}`}} />
);

const Canhoto: React.FC = () => (
  <div style={{position: 'absolute', left: 0, top: 0, width: PW, height: PH - PICOTE, background: P.paper, borderRadius: '0 0 14px 14px'}}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 26, textAlign: 'center', ...TYPE.label, fontSize: 22, letterSpacing: 6, color: '#7C8699'}}>IDEAL FARMA · 10 ANOS</div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 58, textAlign: 'center', ...TYPE.display, color: P.navy, whiteSpace: 'nowrap', lineHeight: 1}}>
      <span style={{fontSize: 150, color: P.red, marginRight: 18}}>1</span>
      <span style={{fontSize: 118}}>CUPOM</span>
    </div>
    {/* faixa lateral azul */}
    <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: 22, background: P.blue, borderRadius: '0 0 0 14px'}} />
    <div style={{position: 'absolute', right: 0, top: 0, bottom: 0, width: 22, background: P.blue, borderRadius: '0 0 14px 0'}} />
  </div>
);

const Nota: React.FC = () => {
  const barras = new Array(5).fill(0).map((_, i) => ({a: 180 + random(`b${i}`) * 170, b: 70 + random(`c${i}`) * 50}));
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: PW, height: PICOTE, background: `linear-gradient(180deg, ${P.paper}, #F2F0EA)`}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 34, textAlign: 'center', ...TYPE.display, fontSize: 64, color: P.navy, letterSpacing: 1}}>IDEAL FARMA</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 108, textAlign: 'center', ...TYPE.label, fontSize: 24, letterSpacing: 8, color: '#7C8699'}}>10 ANOS</div>
      <Tracejado y={156} />
      {barras.map((b, i) => (
        <React.Fragment key={i}>
          <div style={{position: 'absolute', left: 48, top: 188 + i * 44, width: b.a, height: 16, borderRadius: 8, background: '#CDD2DC'}} />
          <div style={{position: 'absolute', right: 48, top: 188 + i * 44, width: b.b, height: 16, borderRadius: 8, background: '#CDD2DC'}} />
        </React.Fragment>
      ))}
      <Tracejado y={418} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 440, textAlign: 'center', ...TYPE.label, fontSize: 30, letterSpacing: 8, color: P.ink}}>A CADA</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 482, textAlign: 'center', ...TYPE.display, color: P.navy, whiteSpace: 'nowrap', lineHeight: 1}}>
        <span style={{fontSize: 78, color: P.red, marginRight: 10, verticalAlign: 'top', position: 'relative', top: 18}}>R$</span>
        <span style={{fontSize: 176, letterSpacing: -3}}>50,00</span>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 668, textAlign: 'center', ...TYPE.label, fontSize: 30, letterSpacing: 8, color: P.ink}}>EM COMPRAS</div>
      {/* picote */}
      <div style={{position: 'absolute', left: 18, right: 18, top: PICOTE - 3, borderTop: '4px dotted #9AA3B4'}} />
      <div style={{position: 'absolute', left: -14, top: PICOTE - 14, width: 28, height: 28, borderRadius: 14, background: P.navyDeep}} />
      <div style={{position: 'absolute', right: -14, top: PICOTE - 14, width: 28, height: 28, borderRadius: 14, background: P.navyDeep}} />
    </div>
  );
};

const MOTO_34 = {w: 667, h: 1153};

export const CenaCupom: React.FC<{F: number}> = ({F}) => {
  if (F < f(13.8) || F > f(19.5)) return null;
  const ent = prog(F, f(13.85), f(14.15), EASE.out);
  const sai = prog(F, f(19.05), f(19.4), EASE.in);
  const impressora = prog(F, f(13.85), f(14.2), EASE.snap) * (1 - prog(F, f(T.super) - 10, f(T.super) + 14, EASE.in));

  // altura visível da nota
  const hv = F < f(15.3) ? tw(F, f(T.cada), f(14.62), 0, 700, EASE.out) : tw(F, f(15.3), f(16.15), 700, PH, EASE.out);
  const tremor = hv > 0 && hv < PH && (F < f(14.62) || F > f(15.3)) ? Math.sin(F * 2.3) * 1.2 : 0;
  const rasga = prog(F, f(T.cupom) - 2, f(T.cupom) + 26, EASE.snap);
  const desce = prog(F, f(16.62), f(17.2), EASE.in);
  const vaiCanto = prog(F, f(T.super) - 4, f(T.super) + 24, EASE.inOut);

  // canhoto: posição quando preso → centro → canto
  const canhotoTopPreso = SLOT - hv + PICOTE;
  const cx0 = 540;
  const cy0 = canhotoTopPreso + (PH - PICOTE) / 2;
  const cx1 = 540;
  const cy1 = 930;
  const cx2 = 790;
  const cy2 = 1425;
  const cxA = lerp(lerp(cx0, cx1, rasga), cx2, vaiCanto);
  const cyA = lerp(lerp(cy0, cy1, rasga), cy2, vaiCanto) - Math.sin(rasga * Math.PI) * 120;
  const sc = lerp(lerp(1, 1.55, rasga), 0.82, vaiCanto);
  const rot = lerp(lerp(0, -5, rasga), -12, vaiCanto) + Math.sin(rasga * Math.PI) * -8;
  const flutua = rasga >= 1 ? Math.sin(F / 22) * 6 : 0;

  // moto (superpremiação)
  const mP = prog(F, f(T.super) - 2, f(T.super) + 30, EASE.snap);
  const MH = 760;
  const MW = (MH * MOTO_34.w) / MOTO_34.h;
  const raios = prog(F, f(T.super), f(T.super) + 24, EASE.out);

  return (
    <AbsoluteFill style={{opacity: ent, transform: `translateY(${-sai * 1920}px)`}}>
      <FundoNavy gy={58} glow={1 + raios * 0.3} />
      {/* raios dourados por trás da moto */}
      {raios > 0 && (
        <div
          style={{
            position: 'absolute',
            left: 540 - 900,
            top: 1060 - 900,
            width: 1800,
            height: 1800,
            borderRadius: '50%',
            opacity: raios * 0.5,
            transform: `rotate(${F * 0.25}deg) scale(${0.6 + raios * 0.4})`,
            background: `repeating-conic-gradient(rgba(201,165,90,0.32) 0deg 5deg, rgba(201,165,90,0) 5deg 15deg)`,
            maskImage: 'radial-gradient(circle, rgba(0,0,0,1) 8%, rgba(0,0,0,0) 62%)',
            WebkitMaskImage: 'radial-gradient(circle, rgba(0,0,0,1) 8%, rgba(0,0,0,0) 62%)',
          }}
        />
      )}
      {mP > 0 && (
        <div style={{position: 'absolute', left: 540 - MW / 2, top: 690, width: MW, height: MH, transform: `scale(${lerp(0.55, 1, mP)}) translateY(${(1 - mP) * 120}px)`, opacity: Math.min(1, mP * 2), transformOrigin: '50% 90%'}}>
          <div style={{position: 'absolute', left: -40, right: -40, bottom: -18, height: 50, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(0,3,14,0.7), rgba(0,3,14,0) 70%)'}} />
          <Img src={staticFile('moto/tres-quartos-frente-b.png')} style={{width: MW, height: MH, filter: 'drop-shadow(0 0 40px rgba(0,128,192,0.35))'}} />
        </div>
      )}

      {/* nota (recortada pela boca da impressora) */}
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: SLOT, overflow: 'hidden'}}>
        {hv > 0 && (
          <div style={{position: 'absolute', left: PX + tremor, top: SLOT - hv + desce * 1100, width: PW, height: PH, filter: 'drop-shadow(0 26px 30px rgba(0,6,24,0.5))'}}>
            <Nota />
            {rasga <= 0 && (
              <div style={{position: 'absolute', left: 0, top: PICOTE}}>
                <Canhoto />
              </div>
            )}
          </div>
        )}
      </div>
      {/* impressora */}
      <div style={{position: 'absolute', left: 150, width: 780, top: SLOT - 10 + (1 - impressora) * 420, height: 150, borderRadius: '30px 30px 0 0', background: 'linear-gradient(180deg, #1B3C7A 0%, #0B214E 45%, #06132E 100%)', boxShadow: '0 -10px 40px rgba(0,8,30,0.5), inset 0 2px 0 rgba(255,255,255,0.18)'}}>
        <div style={{position: 'absolute', left: 80, right: 80, top: 0, height: 14, borderRadius: 7, background: '#020818'}} />
        <div style={{position: 'absolute', right: 60, top: 56, width: 16, height: 16, borderRadius: 8, background: '#3BE07A', boxShadow: '0 0 14px #3BE07A'}} />
      </div>

      {/* canhoto destacado = cupom */}
      {rasga > 0 && (
        <div style={{position: 'absolute', left: cxA - PW / 2, top: cyA - (PH - PICOTE) / 2 + flutua, width: PW, height: PH - PICOTE, transform: `rotate(${rot}deg) scale(${sc})`, filter: 'drop-shadow(0 30px 34px rgba(0,6,24,0.55))'}}>
          <Canhoto />
          {/* brilho passando */}
          <div style={{position: 'absolute', inset: 0, borderRadius: '0 0 14px 14px', background: `linear-gradient(110deg, rgba(255,255,255,0) ${tw(F, f(16.7), f(17.4), -20, 120) - 10}%, rgba(255,255,255,0.7) ${tw(F, f(16.7), f(17.4), -20, 120)}%, rgba(255,255,255,0) ${tw(F, f(16.7), f(17.4), -20, 120) + 10}%)`, mixBlendMode: 'overlay'}} />
        </div>
      )}

      <Fenda f={F} a={f(T.concorrer)} out={f(T.super) - 8} txt="PARA CONCORRER A ESSA" y={330} fs={46} estilo="label" cor="#9CC9E8" />
      <Fenda f={F} a={f(T.super) - 6} txt="SUPER" y={300} fs={196} />
      <Fenda f={F} a={f(T.super) + 6} txt="PREMIAÇÃO!" y={500} fs={196} cor="#FFFFFF" />
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------------------
 * CENA 4 — "Anote na agenda: 30/12!"  Página de agenda de dezembro; o 30 é circulado.
 * ------------------------------------------------------------------------- */
const CAL = {x: 120, y: 470, w: 840, h: 720};
const SEMANAS: (number | null)[][] = [
  [null, null, 1, 2, 3, 4, 5],
  [6, 7, 8, 9, 10, 11, 12],
  [13, 14, 15, 16, 17, 18, 19],
  [20, 21, 22, 23, 24, 25, 26],
  [27, 28, 29, 30, 31, null, null],
];
export const ALVO30 = {x: CAL.x + 3 * 120 + 60, y: CAL.y + 205 + 4 * 100 + 50};

export const CenaAgenda: React.FC<{F: number}> = ({F}) => {
  if (F < f(18.95) || F > f(22.0)) return null;
  const sobe = settle(F, f(19.0), 110);
  const marca = prog(F, f(19.9), f(20.4), EASE.inOut);
  const push = prog(F, f(19.2), f(21.6), EASE.soft);
  return (
    <AbsoluteFill>
      <FundoNavy gy={40} />
      <Fenda f={F} a={f(T.anote) - 2} txt="ANOTE NA AGENDA:" y={318} fs={50} estilo="label" cor="#9CC9E8" />
      <div style={{position: 'absolute', inset: 0, perspective: 1600}}>
        <div
          style={{
            position: 'absolute',
            left: CAL.x,
            top: CAL.y,
            width: CAL.w,
            height: CAL.h,
            transformOrigin: '50% 100%',
            transform: `translateY(${(1 - sobe) * 1500}px) rotateX(${(1 - sobe) * 30 + 4 * (1 - push)}deg) scale(${1 + push * 0.03})`,
            borderRadius: 34,
            background: P.white,
            overflow: 'hidden',
            boxShadow: '0 50px 80px rgba(0,6,24,0.55)',
          }}
        >
          <div style={{position: 'absolute', left: 0, top: 0, right: 0, height: 130, background: `linear-gradient(90deg, ${P.navy}, ${P.blueMid})`}}>
            <div style={{position: 'absolute', left: 48, top: 18, ...TYPE.display, fontSize: 92, color: P.white, letterSpacing: 1}}>DEZEMBRO</div>
            {/* argolas */}
            {[150, 690].map((x) => (
              <div key={x} style={{position: 'absolute', left: x, top: -20, width: 24, height: 50, borderRadius: 12, background: 'linear-gradient(90deg,#9AA3B4,#E8ECF2,#9AA3B4)'}} />
            ))}
          </div>
          {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((d, i) => (
            <div key={i} style={{position: 'absolute', left: i * 120, width: 120, top: 150, textAlign: 'center', ...TYPE.label, fontSize: 28, letterSpacing: 2, color: i === 0 ? P.red : '#7C8699'}}>
              {d}
            </div>
          ))}
          {SEMANAS.map((sem, r) =>
            sem.map((d, c) => {
              if (d === null) return null;
              const e30 = d === 30;
              const ap = prog(F, f(19.1) + (r * 7 + c) * 0.6, f(19.1) + (r * 7 + c) * 0.6 + 14, EASE.out);
              return (
                <div
                  key={`${r}-${c}`}
                  style={{
                    position: 'absolute',
                    left: c * 120,
                    width: 120,
                    top: 205 + r * 100,
                    height: 100,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    ...TYPE.text,
                    fontWeight: e30 ? 900 : 600,
                    fontSize: e30 ? lerp(50, 60, marca) : 50,
                    color: e30 && marca > 0.3 ? P.red : c === 0 ? P.red : P.ink,
                    opacity: ap,
                    transform: `translateY(${(1 - ap) * 16}px)`,
                    borderTop: '1px solid #E6E9EF',
                  }}
                >
                  {d}
                </div>
              );
            }),
          )}
          {/* marcador */}
          {marca > 0 && (
            <svg width={CAL.w} height={CAL.h} style={{position: 'absolute', left: 0, top: 0}}>
              {(() => {
                const cx = 3 * 120 + 60;
                const cy = 205 + 4 * 100 + 50;
                const pts: string[] = [];
                for (let i = 0; i <= 70; i++) {
                  const t = (i / 70) * Math.PI * 2 * 1.15 - Math.PI * 0.7;
                  const k = 1 + 0.06 * Math.sin(t * 2.7) + (i / 70) * 0.08;
                  pts.push(`${(cx + Math.cos(t) * 70 * k).toFixed(1)},${(cy + Math.sin(t) * 50 * k).toFixed(1)}`);
                }
                const L = 560;
                return <path d={`M${pts.join(' L')}`} fill="none" stroke={P.red} strokeWidth={9} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - marca)} />;
              })()}
            </svg>
          )}
        </div>
      </div>
      <Fenda f={F} a={f(T.trintaDoze) - 4} txt="30/12" y={1225} fs={270} />
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------------------
 * CENA 5 — "Venha fazer suas compras na Ideal Farma, participe e prepare-se para celebrar
 * esse momento especial com a gente!"  Farmácia ao fundo (desfocada), revelada a partir do 30.
 * ------------------------------------------------------------------------- */
export const CenaLoja: React.FC<{F: number}> = ({F}) => {
  if (F < f(21.3) || F > f(28.2)) return null;
  const abre = prog(F, f(21.32), f(21.85), EASE.inOut);
  const R = abre * 2300;
  const push = prog(F, f(21.3), f(28), EASE.soft);
  const logoS = popS(F, f(T.idealF) - 4) * (1 - prog(F, f(23.5), f(23.75), EASE.in));
  const pill = popS(F, f(T.participe) - 2) * (1 - prog(F, f(24.45), f(24.65), EASE.in));
  return (
    <AbsoluteFill style={{clipPath: `circle(${R}px at ${ALVO30.x}px ${ALVO30.y}px)`}}>
      <AbsoluteFill style={{transform: `scale(${1.16 - push * 0.12}) translateX(${-20 + push * 40}px)`}}>
        <Img src={staticFile('fundo/farmacia-corredor.jpg')} style={{width: 1080, height: 1920, filter: 'blur(5px) saturate(0.9)'}} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: `linear-gradient(180deg, rgba(0,20,63,0.82) 0%, rgba(0,32,96,0.55) 35%, rgba(0,32,96,0.55) 62%, rgba(0,11,38,0.9) 100%)`}} />

      <Fenda f={F} a={f(T.venha)} out={f(22.7)} txt="VENHA FAZER" y={760} fs={150} />
      <Fenda f={F} a={f(T.venha) + 26} out={f(22.7)} txt="SUAS COMPRAS" y={930} fs={150} />
      {logoS > 0.01 && (
        <Img src={staticFile('brand/logo-ideal-farma.png')} style={{position: 'absolute', left: 540 - 200, top: 760, width: 400, height: 400, transform: `scale(${logoS})`, filter: 'drop-shadow(0 26px 40px rgba(0,6,24,0.6))'}} />
      )}
      {pill > 0.01 && (
        <div style={{position: 'absolute', left: 540 - 390, top: 840, width: 780, height: 210, borderRadius: 105, background: `linear-gradient(180deg, #F0262B, ${P.redDeep})`, transform: `scale(${pill}) rotate(${-3 - (1 - Math.min(1, pill)) * 8}deg)`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 30px 50px rgba(60,0,0,0.45), inset 0 3px 0 rgba(255,255,255,0.3)'}}>
          <div style={{...TYPE.display, fontSize: 160, color: P.white, letterSpacing: 2, lineHeight: 1}}>PARTICIPE</div>
        </div>
      )}
      <Fenda f={F} a={f(T.prepare)} out={f(25.62)} txt="PREPARE-SE PARA" y={730} fs={112} />
      <Fenda f={F} a={f(T.celebrar) - 4} out={f(25.62)} txt="CELEBRAR" y={860} fs={236} />
      <Confete f={F} a={f(T.celebrar)} n={90} ox={540} oy={1000} seed="cel" />
      <Fenda f={F} a={f(T.momento)} out={f(27.68)} txt="ESSE MOMENTO ESPECIAL" y={775} fs={96} />
      <Fenda f={F} a={f(T.gente) - 4} out={f(27.68)} txt="COM A GENTE!" y={905} fs={172} />
      <Confete f={F} a={f(T.celebrar)} n={90} ox={540} oy={1000} seed="cel" frente />
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------------------
 * CENA 6 — "Dez anos de história, muitos motivos para comemorar e um presentão esperando por você!"
 * O 10 volta (agora em volume), confete cai, e a moto chega com laço de presente. Assinatura.
 * ------------------------------------------------------------------------- */
const MOTO_F = {w: 662, h: 1307};

export const CenaFinal: React.FC<{F: number}> = ({F}) => {
  if (F < f(27.6)) return null;
  const cobre = prog(F, f(27.62), f(27.95), EASE.inOut);
  const dez = popS(F, f(T.dezAnos) - 2);
  const dezGira = prog(F, f(T.dezAnos) - 2, f(T.dezAnos) + 30, EASE.out);
  const dezSobe = prog(F, f(T.motivos) - 6, f(T.motivos) + 20, EASE.inOut);
  const dezSai = prog(F, f(30.95), f(31.3), EASE.in);
  const DH = lerp(600, 300, dezSobe);
  const DW = (DH * 649) / 848;
  const dTop = lerp(400, 250, dezSobe) - dezSai * 700;

  const motoP = prog(F, f(T.um) + 2, f(T.um) + 40, EASE.snap);
  const MH = 760;
  const MW = (MH * MOTO_F.w) / MOTO_F.h;
  const MTOP = 690;
  const laco = popS(F, f(T.presentao) - 2);
  const brilho = tw(F, f(T.presentao) + 10, f(34.6), -0.2, 1.3, EASE.soft);
  const rodape = prog(F, f(32.1), f(32.6), EASE.snap);
  const logo = popS(F, f(T.um) - 4);
  const push = prog(F, f(31.0), f(35), EASE.soft);

  return (
    <AbsoluteFill style={{clipPath: `inset(${(1 - cobre) * 100}% 0 0 0)`}}>
      <FundoNavy gy={44} glow={1.1} />
      <div style={{position: 'absolute', left: 0, right: 0, top: (1 - cobre) * 1920 - 6, height: 6, background: P.blue}} />
      <Confete f={F} a={f(T.motivos) - 10} n={70} chuva seed="ch" />

      {/* o 10 */}
      {dez > 0.01 && dezSai < 1 && (
        <div style={{position: 'absolute', left: 540 - DW / 2, top: dTop, width: DW, height: DH, perspective: 1200}}>
          <Img src={staticFile('flow/numero-10.png')} style={{width: DW, height: DH, transform: `scale(${dez}) rotateY(${(1 - dezGira) * -50}deg)`, filter: 'drop-shadow(0 30px 40px rgba(0,6,24,0.6))'}} />
        </div>
      )}
      <Fenda f={F} a={f(T.dezAnos) + 14} out={f(T.motivos) - 8} txt="ANOS DE HISTÓRIA" y={1030} fs={62} estilo="label" />
      <Fenda f={F} a={f(T.motivos) - 2} out={f(30.92)} txt="MUITOS MOTIVOS" y={760} fs={150} />
      <Fenda f={F} a={f(T.comemorar) - 4} out={f(30.92)} txt="PARA COMEMORAR" y={930} fs={150} />

      {/* assinatura */}
      <AbsoluteFill style={{transform: `scale(${1 + push * 0.025})`}}>
        {logo > 0.01 && (
          <Img src={staticFile('brand/logo-ideal-farma.png')} style={{position: 'absolute', left: 540 - 105, top: 150, width: 210, height: 210, transform: `scale(${logo})`, filter: 'drop-shadow(0 16px 26px rgba(0,6,24,0.55))'}} />
        )}
        <Fenda f={F} a={f(T.um)} txt="UM PRESENTÃO" y={385} fs={156} />
        <Fenda f={F} a={f(T.esperando) - 4} txt="ESPERANDO POR VOCÊ!" y={555} fs={92} cor="#CFE6F7" />
        {motoP > 0 && (
          <>
            <div style={{position: 'absolute', left: 540 - 260, top: MTOP + MH - 30, width: 520, height: 60, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(0,3,14,0.75), rgba(0,3,14,0) 70%)', opacity: motoP}} />
            <div style={{position: 'absolute', left: 540 - MW / 2, top: MTOP, width: MW, height: MH, transform: `translateY(${(1 - motoP) * 900}px) scale(${lerp(0.8, 1, motoP)})`, transformOrigin: '50% 100%'}}>
              <Img src={staticFile('moto/frente.png')} style={{width: MW, height: MH, filter: 'drop-shadow(0 0 36px rgba(0,128,192,0.35))'}} />
            </div>
            <Laco cx={540} cy={MTOP + MH * 0.3 + (1 - motoP) * 900} w={250} s={laco} rot={(1 - Math.min(1, laco)) * -14} brilho={brilho} />
          </>
        )}
        {/* rodapé */}
        {rodape > 0 && (
          <div style={{position: 'absolute', left: 60, right: 60, top: 1478 + (1 - rodape) * 60, height: 140, opacity: rodape, borderRadius: 28, background: 'rgba(0,11,38,0.72)', border: '1.5px solid rgba(120,190,240,0.25)', display: 'flex', alignItems: 'center'}}>
            <div style={{width: 330, textAlign: 'center', ...TYPE.display, fontSize: 112, color: P.white, lineHeight: 1}}>30/12</div>
            <div style={{width: 2, height: 84, background: 'rgba(120,190,240,0.35)'}} />
            <div style={{flex: 1, paddingLeft: 34, ...TYPE.text, fontWeight: 700, fontSize: 34, lineHeight: '44px', color: '#DCEBF7'}}>
              A cada <span style={{color: P.white, fontWeight: 900}}>R$ 50,00</span> em compras,
              <br />
              <span style={{color: P.white, fontWeight: 900}}>1 cupom</span> para concorrer
            </div>
          </div>
        )}
      </AbsoluteFill>
      <Confete f={F} a={f(T.motivos) - 10} n={70} chuva seed="ch" frente />
    </AbsoluteFill>
  );
};

