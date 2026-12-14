/**
 * v2 — direção editorial: grid à esquerda (margem 96), escala tipográfica curta,
 * número gigante atrás da moto (profundidade), transições em cortina com parallax.
 * Marca (logo) sempre centralizada; informação sempre à esquerda.
 */
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {CameraMotionBlur} from '@remotion/motion-blur';
import {C, DURATION, HEAVY, N0, s, UI, VOZ_FILE, W} from './config';
import {Bloco, Cupom, Fantasma, FundoChapado, FundoVermelho, Grao, Icone, M, Moto, Peca, Rolo, Words} from './kit';
import {EASE, lerp, pop, prog, settle} from './lib/motion';

/* ---------------- cortes ---------------- */
type Tipo = 'up' | 'left' | 'corte';
const T = {
  c2: W('Na') - 8,
  c3: W('A') - 6,
  c4: W('voce') - 6,
  c5: W('Participar') - 6,
  c6: W('Mas') - 6,
  c7: W('Promocao') - 6,
  c8: W('Quanto') - 6,
  c9: W('Corra') - 6,
  c10: W('Seu') - 6,
};
const DUR_T = 18; // duração da cortina (termina no corte)

/** Cortina: a cena nova é revelada por uma borda com filete ciano; a antiga recua com parallax. */
const Cena: React.FC<{
  f: number;
  ini: number;
  fim: number;
  tin?: Tipo;
  tout?: Tipo;
  fundo: React.ReactNode;
  children: React.ReactNode;
}> = ({f, ini, fim, tin = 'up', tout = 'up', fundo, children}) => {
  const a = ini - DUR_T;
  if (f < (tin === 'corte' ? ini : a) || f >= fim + (tout === 'corte' ? 0 : 1)) return null;
  let clip: string | undefined;
  let tx = 0;
  let ty = 0;
  let dim = 0;
  let borda: React.ReactNode = null;
  if (ini > 0 && tin !== 'corte' && f < ini) {
    const p = prog(f, a, ini, EASE.inOut);
    if (tin === 'up') {
      const y = (1 - p) * 1920;
      clip = `inset(${y}px 0 0 0)`;
      borda = <div style={{position: 'absolute', left: 0, width: 1080, top: y - 10, height: 10, background: C.cyan}} />;
    } else {
      const x = (1 - p) * 1080;
      clip = `inset(0 0 0 ${x}px)`;
      borda = <div style={{position: 'absolute', top: 0, height: 1920, left: x - 10, width: 10, background: C.cyan}} />;
    }
  }
  if (fim < DURATION && tout !== 'corte') {
    const q = prog(f, fim - DUR_T, fim, EASE.inOut);
    if (tout === 'up') ty = -q * 420;
    else tx = -q * 300;
    dim = q * 0.45;
  }
  const esc = 1 + 0.02 * prog(f, ini, fim, EASE.soft);
  return (
    <>
      <AbsoluteFill style={{clipPath: clip, overflow: 'hidden'}}>
        <AbsoluteFill style={{transform: `translate(${tx}px, ${ty}px)`}}>
          {fundo}
          <AbsoluteFill style={{transform: `scale(${esc})`, transformOrigin: '30% 50%'}}>{children}</AbsoluteFill>
        </AbsoluteFill>
        {dim > 0 && <AbsoluteFill style={{background: `rgba(30,0,2,${dim})`}} />}
      </AbsoluteFill>
      {borda}
    </>
  );
};

const esq = (top: number, extra: React.CSSProperties = {}): React.CSSProperties => ({position: 'absolute', left: M, width: 1080 - 2 * M, top, ...extra});
const centro = (top: number, extra: React.CSSProperties = {}): React.CSSProperties => ({
  position: 'absolute',
  left: 0,
  width: 1080,
  top,
  display: 'flex',
  justifyContent: 'center',
  ...extra,
});

const Legal: React.FC<{top: number; opacity: number; color?: string}> = ({top, opacity, color = 'rgba(255,255,255,0.7)'}) => (
  <div style={{...esq(top), fontFamily: UI, fontWeight: 500, fontSize: 24, color, opacity, letterSpacing: '0.01em'}}>Imagem meramente ilustrativa.</div>
);

/** filete fino que se desenha da esquerda (régua do grid) */
const Regua: React.FC<{f: number; at: number; top: number; cor?: string; w?: number}> = ({f, at, top, cor = C.rule, w = 1080 - 2 * M}) => (
  <div style={{position: 'absolute', left: M, top, width: w * prog(f, at, at + 26, EASE.inOut), height: 2, background: cor}} />
);

/* =====================================================================
 * 1 · "Já imaginou começar 2027 de moto zero-quilômetro?"
 * ===================================================================== */
const Cena1: React.FC<{f: number}> = ({f}) => {
  const tm = W('moto');
  const moto = prog(f, tm - 4, tm + 26, EASE.out);
  const km = settle(f, W('zero') - 2, 220);
  return (
    <Cena f={f} ini={0} fim={T.c2} tout="up" fundo={<FundoVermelho f={f} />}>
      <div style={esq(380)}>
        <Words f={f} text="Já imaginou começar" at={[W('Ja'), W('imaginou'), W('comecar')]} size={54} heavy={false} align="left" />
      </div>
      <div style={esq(470)}>
        <Rolo f={f} text="2026" at={W('dois') - 8} dur={44} size={350} troca={[[W('sete') - 2, 3, 7]]} align="left" />
      </div>
      {/* a moto passa NA FRENTE do ano */}
      <div style={centro(700, {transform: `translateX(${(1 - moto) * 1300}px)`})}>
        <Moto width={960} />
      </div>
      <div style={esq(1370)}>
        <Words f={f} text="de moto" at={[W('de'), W('moto')]} size={54} heavy={false} align="left" />
      </div>
      {f >= W('zero') - 3 && (
        <div style={esq(1440, {overflow: 'hidden', height: 200})}>
          <div style={{fontFamily: HEAVY, fontWeight: 900, fontSize: 190, lineHeight: 1, color: C.cyan, letterSpacing: '-0.04em', transform: `translateY(${(1 - km) * 105}%)`}}>
            0 KM
          </div>
        </div>
      )}
      <Legal top={1650} opacity={prog(f, tm + 10, tm + 30)} />
    </Cena>
  );
};

/* =====================================================================
 * 2 · "Na Total Drogarias, esse sonho pode se tornar realidade!"
 * ===================================================================== */
const Cena2: React.FC<{f: number}> = ({f}) => {
  const cai = settle(f, W('Na') - 2, 150);
  const sai = prog(f, W('esse') - 10, W('esse') + 8, EASE.in);
  return (
    <Cena f={f} ini={T.c2} fim={T.c3} tin="up" tout="left" fundo={<FundoVermelho f={f} />}>
      {sai < 1 && (
        <div style={{opacity: 1 - sai, transform: `translateY(${-sai * 140}px) scale(${1 - 0.06 * sai})`}}>
          <div style={centro(660 - (1 - cai) * 380, {opacity: Math.min(1, cai * 2)})}>
            <Peca nome="capsulas" width={300} />
          </div>
          <div style={centro(910)}>
            <Peca nome="wordmark" width={900} reveal={prog(f, W('Total') - 4, W('Drogarias') + 14, EASE.inOut)} />
          </div>
        </div>
      )}
      <Bloco
        f={f}
        top={700}
        linhas={[
          {text: 'esse sonho', at: [W('esse'), W('sonho')], size: 140},
          {text: 'pode se tornar', at: [W('pode'), W('se'), W('tornar')], size: 104},
          {text: 'realidade!', at: W('realidade'), size: 160, color: C.cyan},
        ]}
      />
    </Cena>
  );
};

/* =====================================================================
 * 3 · "A cada 50 reais em compras de produtos não medicamentosos"  (fundo branco)
 * ===================================================================== */
const Cena3: React.FC<{f: number}> = ({f}) => (
  <Cena f={f} ini={T.c3} fim={T.c4} tin="left" tout="up" fundo={<FundoChapado cor={C.off} />}>
    <div style={esq(470)}>
      <Words f={f} text="A cada" at={[W('A'), W('cada')]} size={54} heavy={false} color={C.ink} align="left" />
    </div>
    <div style={esq(550)}>
      <Rolo f={f} text="R$ 50" at={W('cinquenta') - 6} dur={40} size={300} color={C.red} align="left" />
    </div>
    <Regua f={f} at={W('reais')} top={900} cor={C.ruleInk} />
    <Bloco
      f={f}
      top={950}
      linhas={[
        {text: 'em compras de', at: [W('em'), W('compras'), W('de2')], size: 96, color: C.ink},
        {text: 'produtos não', at: [W('produtos'), W('nao')], size: 96, color: C.ink},
        {text: 'medicamentosos', at: W('medicamentosos'), size: 92, color: C.red},
      ]}
    />
  </Cena>
);

/* =====================================================================
 * 4 · "você ganha um cupom para concorrer a uma Honda CG 160 FAN novinha!"
 * ===================================================================== */
const Cena4: React.FC<{f: number}> = ({f}) => {
  const th = W('Honda');
  const sai = prog(f, th - 14, th, EASE.in);
  const cup = settle(f, W('cupom') - 6, 170);
  const moto = prog(f, th - 6, th + 24, EASE.out);
  const fant = prog(f, th - 4, th + 30, EASE.out);
  const pill = pop(f, W('novinha'), {damping: 13});
  return (
    <Cena f={f} ini={T.c4} fim={T.c5} tin="up" tout="left" fundo={<FundoVermelho f={f} />}>
      {sai < 1 && (
        <div style={{opacity: 1 - sai, transform: `translateY(${-sai * 120}px)`}}>
          <Bloco
            f={f}
            top={430}
            linhas={[
              {text: 'você ganha', at: [W('voce'), W('ganha')], size: 140},
              {text: 'um cupom', at: [W('um'), W('cupom')], size: 140, color: C.cyan},
            ]}
          />
          {f >= W('cupom') - 6 && (
            <div style={esq(790, {transform: `translateX(${(1 - cup) * 700}px) rotate(${-5 + (1 - cup) * 12}deg)`, transformOrigin: '0% 50%'})}>
              <Cupom w={760}>
                <div style={{fontFamily: HEAVY, fontWeight: 900, fontSize: 92, color: C.red, letterSpacing: '-0.04em', lineHeight: 1, marginLeft: -10}}>
                  1 CUPOM
                </div>
              </Cupom>
            </div>
          )}
          <div style={esq(1220)}>
            <Words f={f} text="para concorrer a uma" at={[W('para'), W('concorrer'), W('a'), W('uma')]} size={54} heavy={false} align="left" />
          </div>
        </div>
      )}
      {/* 160 gigante atrás da moto */}
      <Fantasma text="160" size={640} top={430} opacity={0.13 * fant} dx={(1 - fant) * -160} />
      <div style={centro(560, {transform: `translateX(${(moto - 1) * 1300}px)`})}>
        <Moto width={1000} />
      </div>
      <Bloco
        f={f}
        top={1250}
        linhas={[
          {text: 'Honda', at: W('Honda'), size: 64, heavy: false},
          {text: 'CG 160 FAN', at: [W('CG'), W('cento'), W('Fan')], size: 124, colors: {2: C.cyan}},
        ]}
      />
      {f >= W('novinha') && (
        <div style={{position: 'absolute', left: M, top: 1490, transform: `scale(${pill}) rotate(-3deg)`, transformOrigin: '0% 50%'}}>
          <div style={{background: C.white, color: C.red, fontFamily: HEAVY, fontWeight: 900, fontSize: 64, letterSpacing: '-0.03em', lineHeight: 1, padding: '14px 34px 18px', borderRadius: 999}}>
            novinha!
          </div>
        </div>
      )}
      <Legal top={1650} opacity={prog(f, th + 10, th + 30)} />
    </Cena>
  );
};

/* =====================================================================
 * 5 · "Participar é muito fácil! Faça suas compras, preencha seu cupom
 *      e deposite na urna da loja."  (fundo branco, lista editorial)
 * ===================================================================== */
const Passo: React.FC<{f: number; at: number; n: string; icone: 'sacola' | 'caneta' | 'urna'; linhas: [string, string]; top: number}> = ({
  f,
  at,
  n,
  icone,
  linhas,
  top,
}) => {
  if (f < at - 12) return null;
  const p = settle(f, at - 6, 220);
  return (
    <>
      <Regua f={f} at={at - 10} top={top - 34} cor={C.ruleInk} />
      <div style={{position: 'absolute', left: M, top, display: 'flex', alignItems: 'flex-start', gap: 36}}>
        <div style={{overflow: 'hidden', height: 104, width: 150}}>
          <div style={{fontFamily: HEAVY, fontWeight: 900, fontSize: 104, lineHeight: 1, color: C.red, letterSpacing: '-0.05em', transform: `translateY(${(1 - p) * 105}%)`}}>{n}</div>
        </div>
        <div style={{display: 'flex', flexDirection: 'column', gap: 8, paddingTop: 2}}>
          <Words f={f} text={linhas[0]} at={at} size={72} color={C.ink} align="left" />
          <Words f={f} text={linhas[1]} at={at + 8} size={46} heavy={false} color="rgba(42,3,6,0.72)" align="left" />
        </div>
      </div>
      <div style={{position: 'absolute', left: 1080 - M - 96, top: top + 4}}>
        <Icone f={f} at={at + 4} nome={icone} size={96} cor={C.red} stroke={7} />
      </div>
    </>
  );
};

const Cena5: React.FC<{f: number}> = ({f}) => (
  <Cena f={f} ini={T.c5} fim={T.c6} tin="left" tout="up" fundo={<FundoChapado cor={C.off} />}>
    <Bloco
      f={f}
      top={380}
      linhas={[
        {text: 'Participar é', at: [W('Participar'), W('e4')], size: 120, color: C.ink},
        {text: 'muito fácil!', at: [W('muito'), W('facil')], size: 120, color: C.red},
      ]}
    />
    <Passo f={f} at={W('Faca')} n="01" icone="sacola" linhas={['Faça suas', 'compras']} top={810} />
    <Passo f={f} at={W('preencha')} n="02" icone="caneta" linhas={['Preencha', 'seu cupom']} top={1060} />
    <Passo f={f} at={W('deposite')} n="03" icone="urna" linhas={['Deposite', 'na urna da loja']} top={1310} />
  </Cena>
);

/* =====================================================================
 * 6 · "Mas não deixe para a última hora! O grande sorteio acontece
 *      no dia 31 de dezembro de 2026!"
 * ===================================================================== */
const Cena6: React.FC<{f: number}> = ({f}) => {
  const tO = W('O');
  const fora = tO - 12;
  const barra = 1 - prog(f, W('Mas'), tO - 6, EASE.soft);
  const sai = prog(f, fora, fora + 14, EASE.in);
  const fant = prog(f, W('trinta') - 6, W('trinta') + 40, EASE.out);
  return (
    <Cena f={f} ini={T.c6} fim={T.c7} tin="up" tout="left" fundo={<FundoVermelho f={f} deep />}>
      {f < fora + 16 && (
        <>
          <Bloco
            f={f}
            top={600}
            out={fora}
            linhas={[
              {text: 'Mas não deixe', at: [W('Mas'), W('nao2'), W('deixe')], size: 110},
              {text: 'para a', at: [W('para2'), W('a2')], size: 110},
              {text: 'última hora!', at: [W('ultima'), W('hora')], size: 130, color: C.cyan},
            ]}
          />
          <div style={{position: 'absolute', left: M, top: 1040, width: 1080 - 2 * M, height: 8, background: 'rgba(255,255,255,0.16)', opacity: 1 - sai}}>
            <div style={{width: `${barra * 100}%`, height: '100%', background: C.white}} />
          </div>
        </>
      )}
      <Fantasma text="2026" size={560} top={1260} opacity={0.08 * fant} dx={(1 - fant) * 140} />
      <Bloco
        f={f}
        top={380}
        linhas={[
          {text: 'O grande sorteio', at: [W('O'), W('grande'), W('sorteio')], size: 96},
          {text: 'acontece no dia', at: [W('acontece'), W('no'), W('dia')], size: 54, heavy: false},
        ]}
      />
      <div style={esq(560, {marginLeft: -18})}>
        <Rolo f={f} text="31" at={W('trinta') - 6} dur={36} size={560} color={C.cyan} align="left" track={-0.06} />
      </div>
      <Bloco f={f} top={1130} linhas={[{text: 'de dezembro', at: [W('de3'), W('dezembro')], size: 120}]} />
      <div style={esq(1260)}>
        <Rolo f={f} text="de 2026" at={W('de4') - 4} dur={36} size={120} stagger={4} align="left" />
      </div>
    </Cena>
  );
};

/* =====================================================================
 * 7 · cidades — lista editorial com réguas
 * ===================================================================== */
const CIDADES: [string, number][] = [
  ['Sena Madureira', W('Sena')],
  ['Manoel Urbano', W('Manoel')],
  ['Bujari', W('Bujari')],
  ['Plácido de Castro', W('Placido')],
];
const Cena7: React.FC<{f: number}> = ({f}) => {
  const Y0 = 800;
  const DY = 170;
  return (
    <Cena f={f} ini={T.c7} fim={T.c8} tin="left" tout="up" fundo={<FundoVermelho f={f} />}>
      <Bloco
        f={f}
        top={420}
        linhas={[
          {text: 'Promoção válida', at: [W('Promocao'), W('valida')], size: 104},
          {text: 'nas unidades de', at: [W('nas'), W('unidades'), W('de5')], size: 54, heavy: false},
        ]}
      />
      {CIDADES.map(([nome, at], i) => {
        if (f < at - 12) return null;
        const p = pop(f, at - 6, {damping: 14});
        const top = Y0 + i * DY;
        return (
          <React.Fragment key={nome}>
            <Regua f={f} at={at - 12} top={top - 40} />
            <div style={{position: 'absolute', left: M - 6, top: top + 6, transform: `translateY(${(1 - p) * -40}px) scale(${p})`, transformOrigin: '50% 100%'}}>
              <svg width={64} height={64} viewBox="0 0 120 120">
                <path d="M60 112 C 60 112 20 72 20 46 A 40 40 0 0 1 100 46 C 100 72 60 112 60 112 Z" fill={C.cyan} />
                <circle cx={60} cy={46} r={15} fill="#C2040C" />
              </svg>
            </div>
            <div style={{position: 'absolute', left: M + 84, top}}>
              <Words f={f} text={nome} at={at} size={80} align="left" />
            </div>
          </React.Fragment>
        );
      })}
      {f >= W('Placido') - 12 && <Regua f={f} at={W('Placido') + 4} top={Y0 + 4 * DY - 40} />}
    </Cena>
  );
};

/* =====================================================================
 * 8 · "Quanto mais você compra, mais chances tem de ganhar!"
 * ===================================================================== */
const Cena8: React.FC<{f: number}> = ({f}) => {
  const a = W('compra');
  const b = W('ganhar');
  const N = 5;
  return (
    <Cena f={f} ini={T.c8} fim={T.c9} tin="up" tout="corte" fundo={<FundoVermelho f={f} deep />}>
      <Bloco
        f={f}
        top={360}
        linhas={[
          {text: 'Quanto mais', at: [W('Quanto'), W('mais')], size: 130},
          {text: 'você compra,', at: [W('voce2'), W('compra')], size: 120},
        ]}
      />
      {Array.from({length: N}, (_, i) => {
        const at = Math.round(lerp(a - 10, b, i / (N - 1)));
        const p = settle(f, at, 200);
        if (f < at) return null;
        const ang = -14 + i * 7;
        return (
          <div
            key={i}
            style={{position: 'absolute', left: 300 + i * 26, top: 830 - i * 22, transform: `translateX(${(1 - p) * 900}px) rotate(${ang}deg)`, transformOrigin: '50% 50%'}}
          >
            <Cupom w={560} style={{filter: 'drop-shadow(0 16px 26px rgba(40,0,0,0.35))'}}>
              <div style={{fontFamily: HEAVY, fontWeight: 900, fontSize: 74, color: C.red, letterSpacing: '-0.04em', lineHeight: 1}}>CUPOM</div>
            </Cupom>
          </div>
        );
      })}
      <Bloco
        f={f}
        top={1250}
        linhas={[
          {text: 'mais chances', at: [W('mais2'), W('chances')], size: 120, color: C.cyan},
          {text: 'tem de ganhar!', at: [W('tem'), W('de7'), W('ganhar')], size: 104},
        ]}
      />
    </Cena>
  );
};

/* =====================================================================
 * 9 · "Corra para a Total Drogarias, aproveite, economize e concorra!"
 *     As três palavras se empilham; a atual acende, as anteriores apagam.
 * ===================================================================== */
const Cena9: React.FC<{f: number}> = ({f}) => {
  const tA = W('aproveite') - 2;
  const tE = W('economize') - 2;
  const tC = W('e10') - 2;
  const PALAVRAS: [string, number][] = [
    ['aproveite,', tA],
    ['economize', tE],
    ['e concorra!', tC],
  ];
  const sai = prog(f, tA - 12, tA + 2, EASE.in);
  const fundo = f >= tC ? <FundoChapado cor={C.cyan} /> : <FundoVermelho f={f} deep />;
  return (
    <Cena f={f} ini={T.c9} fim={T.c10} tin="corte" tout="up" fundo={fundo}>
      {sai < 1 && (
        <div style={{opacity: 1 - sai, transform: `translateY(${-sai * 100}px)`}}>
          <div style={esq(800)}>
            <Words f={f} text="Corra para a" at={[W('Corra'), W('para3'), W('a3')]} size={130} align="left" />
          </div>
          <div style={esq(960)}>
            <Peca nome="wordmark" width={888} reveal={prog(f, W('Total2') - 4, W('Drogarias2') + 12, EASE.inOut)} />
          </div>
        </div>
      )}
      {PALAVRAS.map(([txt, at], i) => {
        if (f < at) return null;
        const p = settle(f, at, 260);
        const ativa = i === PALAVRAS.length - 1 || f < PALAVRAS[i + 1][1];
        const naCiano = f >= tC;
        const cor = ativa ? (naCiano ? C.redInk : C.white) : naCiano ? 'rgba(255,255,255,0.6)' : 'rgba(255,255,255,0.28)';
        return (
          <div key={txt} style={esq(690 + i * 175, {overflow: 'hidden', height: 175})}>
            <div style={{fontFamily: HEAVY, fontWeight: 900, fontSize: 150, lineHeight: 1.1, color: cor, letterSpacing: '-0.045em', transform: `translateY(${(1 - p) * 105}%)`}}>
              {txt}
            </div>
          </div>
        );
      })}
    </Cena>
  );
};

/* =====================================================================
 * 10 · "Seu próximo ano pode começar sobre duas rodas!" + assinatura
 * ===================================================================== */
const Cena10: React.FC<{f: number}> = ({f}) => {
  const moto = prog(f, W('Seu') + 6, W('Seu') + 40, EASE.out);
  const fant = prog(f, W('Seu'), W('Seu') + 60, EASE.out);
  const fecha = W('rodas') + 14;
  const sai = prog(f, fecha - 6, fecha + 10, EASE.in);
  const sobeMoto = prog(f, fecha - 6, fecha + 26, EASE.inOut);
  return (
    <Cena f={f} ini={T.c10} fim={DURATION + 100} tin="up" fundo={<FundoVermelho f={f} />}>
      <Fantasma text="2027" size={560} top={lerp(700, 500, sobeMoto)} opacity={0.12 * fant * (1 - 0.4 * sobeMoto)} dx={(1 - fant) * -160} />
      {sai < 1 && (
        <div style={{opacity: 1 - sai, transform: `translateY(${-sai * 80}px)`}}>
          <Bloco
            f={f}
            top={340}
            linhas={[
              {text: 'Seu próximo ano', at: [W('Seu'), W('proximo'), W('ano')], size: 54, heavy: false},
              {text: 'pode começar', at: [W('pode2'), W('comecar2')], size: 116},
              {text: 'sobre duas rodas!', at: [W('sobre'), W('duas'), W('rodas')], size: 92, color: C.cyan},
            ]}
          />
        </div>
      )}
      <div style={centro(lerp(760, 470, sobeMoto), {transform: `translateX(${(moto - 1) * 1300}px) scale(${lerp(1, 0.86, sobeMoto)})`})}>
        <Moto width={940} />
      </div>
      {/* assinatura centralizada */}
      <div style={centro(1080, {opacity: prog(f, fecha + 6, fecha + 20), transform: `translateY(${(1 - settle(f, fecha + 6, 150)) * 40}px)`})}>
        <Peca nome="capsulas" width={150} />
      </div>
      <div style={centro(1210)}>
        <Peca nome="wordmark" width={760} reveal={prog(f, fecha + 12, fecha + 40, EASE.inOut)} />
      </div>
      <div style={centro(1350, {opacity: prog(f, fecha + 30, fecha + 50)})}>
        <Peca nome="slogan" width={700} />
      </div>
      <div style={{position: 'absolute', left: 0, width: 1080, top: 1650, textAlign: 'center', fontFamily: UI, fontWeight: 500, fontSize: 24, color: 'rgba(255,255,255,0.7)', opacity: prog(f, W('Seu') + 30, W('Seu') + 50)}}>
        Imagem meramente ilustrativa.
      </div>
    </Cena>
  );
};

/* ---------------- motion blur só nos trechos rápidos ---------------- */
const BLUR: [number, number][] = [
  ...Object.values(T).map((t) => [t - DUR_T - 1, t + 1] as [number, number]),
  [W('moto') - 4, W('moto') + 22],
  [W('Honda') - 8, W('Honda') + 20],
  [W('Seu') + 6, W('Seu') + 34],
  [W('cupom') - 6, W('cupom') + 16],
];

const Quadro: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Cena1 f={f} />
      <Cena2 f={f} />
      <Cena3 f={f} />
      <Cena4 f={f} />
      <Cena5 f={f} />
      <Cena6 f={f} />
      <Cena7 f={f} />
      <Cena8 f={f} />
      <Cena9 f={f} />
      <Cena10 f={f} />
      <Grao f={f} />
    </AbsoluteFill>
  );
};

export const Main: React.FC = () => {
  const f = useCurrentFrame();
  const rapido = BLUR.some(([a, b]) => f >= a && f <= b);
  return (
    <AbsoluteFill style={{background: C.redDeep, fontFamily: UI}}>
      {rapido ? (
        <CameraMotionBlur samples={6} shutterAngle={180}>
          <Quadro />
        </CameraMotionBlur>
      ) : (
        <Quadro />
      )}
      <Sequence from={s(N0)}>
        <Audio src={staticFile(VOZ_FILE)} />
      </Sequence>
    </AbsoluteFill>
  );
};
