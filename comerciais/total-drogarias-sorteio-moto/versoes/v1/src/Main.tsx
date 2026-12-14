import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {CameraMotionBlur} from '@remotion/motion-blur';
import {C, DURATION, HEAVY, N0, s, UI, VOZ_FILE, W} from './config';
import {Bloco, Cupom, FundoChapado, FundoVermelho, Grao, Icone, Legal, Moto, Peca, Rolo, Words} from './kit';
import {EASE, lerp, pop, prog, settle} from './lib/motion';

/* ---------------- cortes entre cenas ---------------- */
type Tipo = 'x' | 'y' | 'circ' | 'corte';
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
const HALF = 9;

const Cena: React.FC<{
  f: number;
  ini: number;
  fim: number;
  tin?: Tipo;
  tout?: Tipo;
  fundo: React.ReactNode;
  children: React.ReactNode;
}> = ({f, ini, fim, tin = 'x', tout = 'x', fundo, children}) => {
  if (f < ini - HALF || f > fim + HALF) return null;
  let tx = 0;
  let ty = 0;
  let clip: string | undefined;
  let esc = 1 + 0.025 * prog(f, ini, fim, EASE.soft);
  if (ini > 0) {
    const p = prog(f, ini - HALF, ini + HALF, EASE.inOut);
    if (tin === 'x') tx = (1 - p) * 1080;
    if (tin === 'y') ty = (1 - p) * 1920;
    if (tin === 'circ') clip = `circle(${p * 1150}px at 540px 960px)`;
    if (tin === 'corte' && f < ini) return null;
  }
  if (fim < DURATION) {
    const q = prog(f, fim - HALF, fim + HALF, EASE.inOut);
    if (tout === 'x') tx -= q * 1080;
    if (tout === 'y') ty -= q * 1920;
    if (tout === 'circ') esc *= 1 - 0.08 * q;
    if (tout === 'corte' && f >= fim) return null;
  }
  return (
    <AbsoluteFill style={{transform: `translate(${tx}px, ${ty}px)`, clipPath: clip, overflow: 'hidden'}}>
      {fundo}
      <AbsoluteFill style={{transform: `scale(${esc})`}}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

const abs = (top: number, extra: React.CSSProperties = {}): React.CSSProperties => ({position: 'absolute', left: 0, width: 1080, top, ...extra});
const centro = (top: number, extra: React.CSSProperties = {}): React.CSSProperties => ({
  position: 'absolute',
  left: 0,
  width: 1080,
  top,
  display: 'flex',
  justifyContent: 'center',
  ...extra,
});

/* =====================================================================
 * 1 · "Já imaginou começar 2027 de moto zero-quilômetro?"
 * ===================================================================== */
const Cena1: React.FC<{f: number}> = ({f}) => {
  const tm = W('moto');
  const sobe = prog(f, tm - 6, tm + 22, EASE.inOut);
  const moto = prog(f, tm - 4, tm + 24, EASE.out);
  const km = pop(f, W('zero') + 2, {damping: 12});
  return (
    <Cena f={f} ini={0} fim={T.c2} tout="x" fundo={<FundoVermelho f={f} />}>
      <div style={abs(lerp(560, 420, sobe), {opacity: 1 - sobe})}>
        <Words f={f} text="Já imaginou começar" at={[W('Ja'), W('imaginou'), W('comecar')]} size={66} heavy={false} />
      </div>
      <div style={abs(lerp(680, 330, sobe), {transform: `scale(${lerp(1, 0.6, sobe)})`, transformOrigin: '50% 0%'})}>
        <Rolo f={f} text="2026" at={W('dois') - 8} dur={44} size={340} troca={[[W('sete') - 2, 3, 7]]} />
      </div>
      <div style={centro(640, {transform: `translateX(${(1 - moto) * 1250}px)`})}>
        <Moto width={900} />
      </div>
      {f >= W('zero') && (
        <div style={abs(1290, {transform: `scale(${km})`, transformOrigin: '50% 50%'})}>
          <div style={{textAlign: 'center', fontFamily: HEAVY, fontWeight: 900, fontSize: 210, lineHeight: 1, color: C.cyan, letterSpacing: '-0.035em'}}>
            0 KM
          </div>
        </div>
      )}
      <Legal text="Imagem meramente ilustrativa." top={1530} opacity={prog(f, tm + 10, tm + 30)} />
    </Cena>
  );
};

/* =====================================================================
 * 2 · "Na Total Drogarias, esse sonho pode se tornar realidade!"
 * ===================================================================== */
const Cena2: React.FC<{f: number}> = ({f}) => {
  const cai = settle(f, W('Na') - 2, 150);
  const sobe = prog(f, W('esse') - 8, W('esse') + 18, EASE.inOut);
  const dy = -250 * sobe;
  return (
    <Cena f={f} ini={T.c2} fim={T.c3} tin="x" tout="y" fundo={<FundoVermelho f={f} />}>
      <div style={centro(590 + dy - (1 - cai) * 420, {opacity: Math.min(1, cai * 2)})}>
        <Peca nome="capsulas" width={300} />
      </div>
      <div style={centro(840 + dy)}>
        <Peca nome="wordmark" width={900} reveal={prog(f, W('Total') - 4, W('Drogarias') + 14, EASE.inOut)} />
      </div>
      <Bloco
        f={f}
        top={890}
        linhas={[
          {text: 'esse sonho', at: [W('esse'), W('sonho')], size: 120},
          {text: 'pode se tornar', at: [W('pode'), W('se'), W('tornar')], size: 70, heavy: false},
          {text: 'realidade!', at: W('realidade'), size: 166, color: C.cyan},
        ]}
      />
    </Cena>
  );
};

/* =====================================================================
 * 3 · "A cada 50 reais em compras de produtos não medicamentosos"
 * ===================================================================== */
const Cena3: React.FC<{f: number}> = ({f}) => (
  <Cena f={f} ini={T.c3} fim={T.c4} tin="y" tout="x" fundo={<FundoVermelho f={f} deep />}>
    <div style={abs(520)}>
      <Words f={f} text="A cada" at={[W('A'), W('cada')]} size={70} heavy={false} />
    </div>
    <div style={abs(620)}>
      <Rolo f={f} text="R$ 50" at={W('cinquenta') - 6} dur={40} size={300} />
    </div>
    <Bloco
      f={f}
      top={1000}
      linhas={[
        {text: 'em compras de', at: [W('em'), W('compras'), W('de2')], size: 62, heavy: false},
        {text: 'produtos não', at: [W('produtos'), W('nao')], size: 104},
        {text: 'medicamentosos', at: W('medicamentosos'), size: 104, color: C.cyan},
      ]}
    />
  </Cena>
);

/* =====================================================================
 * 4 · "você ganha um cupom para concorrer a uma Honda CG 160 FAN novinha!"
 * ===================================================================== */
const Cena4: React.FC<{f: number}> = ({f}) => {
  const th = W('Honda');
  const troca = prog(f, th - 10, th + 16, EASE.inOut);
  const cup = pop(f, W('cupom') - 4, {damping: 13});
  const moto = prog(f, th - 8, th + 22, EASE.out);
  const pill = pop(f, W('novinha'), {damping: 11});
  const sai = prog(f, th - 12, th + 2, EASE.in);
  return (
    <Cena f={f} ini={T.c4} fim={T.c5} tin="x" tout="circ" fundo={<FundoVermelho f={f} />}>
      {f < th + 4 && (
        <div style={{opacity: 1 - sai, transform: `translateY(${-sai * 80}px)`}}>
          <div style={abs(500)}>
            <Words f={f} text="você ganha um cupom" at={[W('voce'), W('ganha'), W('um'), W('cupom')]} size={66} heavy={false} />
          </div>
          <div style={abs(1110)}>
            <Words f={f} text="para concorrer a uma" at={[W('para'), W('concorrer'), W('a'), W('uma')]} size={62} heavy={false} />
          </div>
        </div>
      )}
      {f >= W('cupom') - 5 && (
        <div
          style={centro(lerp(640, 300, troca), {
            transform: `scale(${cup * lerp(1, 0.46, troca)}) rotate(${lerp(-4, -6, troca)}deg)`,
            transformOrigin: '50% 0%',
          })}
        >
          <Cupom w={820}>
            <div style={{fontFamily: HEAVY, fontWeight: 900, fontSize: 96, color: C.red, letterSpacing: '-0.035em', lineHeight: 1, marginLeft: -10}}>1 CUPOM</div>
          </Cupom>
        </div>
      )}
      <div style={centro(560, {transform: `translateX(${(moto - 1) * 1250}px)`})}>
        <Moto width={980} />
      </div>
      <div style={abs(1250)}>
        <Words f={f} text="HONDA CG 160 FAN" at={[W('Honda'), W('CG'), W('cento'), W('Fan')]} size={84} colors={{3: C.cyan}} />
      </div>
      {f >= W('novinha') && (
        <div style={centro(1370, {transform: `scale(${pill}) rotate(-4deg)`})}>
          <div
            style={{
              background: C.cyan,
              color: C.redInk,
              fontFamily: HEAVY,
              fontWeight: 900,
              fontSize: 70,
              letterSpacing: '-0.03em',
              lineHeight: 1,
              padding: '16px 40px 20px',
              borderRadius: 999,
            }}
          >
            novinha!
          </div>
        </div>
      )}
      <Legal text="Imagem meramente ilustrativa." top={1530} opacity={prog(f, th + 10, th + 30)} />
    </Cena>
  );
};

/* =====================================================================
 * 5 · "Participar é muito fácil! Faça suas compras, preencha seu cupom
 *      e deposite na urna da loja."
 * ===================================================================== */
const Passo: React.FC<{f: number; at: number; n: number; icone: 'sacola' | 'caneta' | 'urna'; linhas: string[]; top: number}> = ({
  f,
  at,
  n,
  icone,
  linhas,
  top,
}) => {
  const p = pop(f, at - 6, {damping: 14});
  if (f < at - 7) return null;
  return (
    <div style={{position: 'absolute', left: 180, top, display: 'flex', alignItems: 'center', gap: 44}}>
      <div style={{position: 'relative', width: 190, height: 190, transform: `scale(${p})`}}>
        <div style={{position: 'absolute', inset: 0, borderRadius: '50%', background: C.red}} />
        <div style={{position: 'absolute', left: 37, top: 35}}>
          <Icone f={f} at={at - 2} nome={icone} size={116} cor={C.white} stroke={9} />
        </div>
        <div
          style={{
            position: 'absolute',
            right: -10,
            top: -10,
            width: 58,
            height: 58,
            borderRadius: '50%',
            background: C.cyan,
            color: C.redInk,
            fontFamily: HEAVY,
            fontWeight: 900,
            fontSize: 34,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {n}
        </div>
      </div>
      <div style={{display: 'flex', flexDirection: 'column', gap: 12}}>
        {linhas.map((l, i) => (
          <Words key={i} f={f} text={l} at={at + i * 8} size={i === 0 ? 82 : 60} heavy={i === 0} color={i === 0 ? C.redInk : '#5A1A1A'} align="left" />
        ))}
      </div>
    </div>
  );
};

const Cena5: React.FC<{f: number}> = ({f}) => (
  <Cena f={f} ini={T.c5} fim={T.c6} tin="circ" tout="y" fundo={<FundoChapado cor={C.off} />}>
    <Bloco
      f={f}
      top={400}
      linhas={[
        {text: 'Participar é', at: [W('Participar'), W('e4')], size: 96, color: C.redInk},
        {text: 'muito fácil!', at: [W('muito'), W('facil')], size: 128, color: C.red},
      ]}
    />
    <Passo f={f} at={W('Faca')} n={1} icone="sacola" linhas={['Faça suas', 'compras']} top={790} />
    <Passo f={f} at={W('preencha')} n={2} icone="caneta" linhas={['Preencha', 'seu cupom']} top={1040} />
    <Passo f={f} at={W('deposite')} n={3} icone="urna" linhas={['Deposite', 'na urna da loja']} top={1290} />
  </Cena>
);

/* =====================================================================
 * 6 · "Mas não deixe para a última hora! O grande sorteio acontece
 *      no dia 31 de dezembro de 2026!"
 * ===================================================================== */
const Cena6: React.FC<{f: number}> = ({f}) => {
  const tO = W('O');
  const fora = tO - 10;
  const barra = 1 - prog(f, W('Mas'), tO, EASE.soft);
  const sai = prog(f, fora, fora + 14, EASE.in);
  return (
    <Cena f={f} ini={T.c6} fim={T.c7} tin="y" tout="x" fundo={<FundoVermelho f={f} deep />}>
      {f < fora + 16 && (
        <>
          <div style={centro(440, {opacity: 1 - sai})}>
            <Icone f={f} at={W('Mas')} nome="relogio" size={150} cor={C.white} stroke={9} />
          </div>
          <Bloco
            f={f}
            top={660}
            out={fora}
            linhas={[
              {text: 'Mas não deixe para', at: [W('Mas'), W('nao2'), W('deixe'), W('para2')], size: 64, heavy: false},
              {text: 'a última', at: [W('a2'), W('ultima')], size: 150},
              {text: 'hora!', at: W('hora'), size: 230, color: C.cyan},
            ]}
          />
          <div style={centro(1230, {opacity: 1 - sai})}>
            <div style={{width: 640, height: 14, borderRadius: 7, background: 'rgba(255,255,255,0.18)', overflow: 'hidden'}}>
              <div style={{width: `${barra * 100}%`, height: '100%', background: C.white, borderRadius: 7}} />
            </div>
          </div>
        </>
      )}
      <Bloco
        f={f}
        top={410}
        linhas={[
          {text: 'O grande sorteio', at: [W('O'), W('grande'), W('sorteio')], size: 104},
          {text: 'acontece no dia', at: [W('acontece'), W('no'), W('dia')], size: 58, heavy: false},
        ]}
      />
      <div style={abs(640)}>
        <Rolo f={f} text="31" at={W('trinta') - 6} dur={36} size={400} color={C.cyan} />
      </div>
      <div style={abs(1060)}>
        <Words f={f} text="de dezembro" at={[W('de3'), W('dezembro')]} size={124} />
      </div>
      <div style={abs(1200)}>
        <Rolo f={f} text="de 2026" at={W('de4') - 4} dur={36} size={124} stagger={4} />
      </div>
    </Cena>
  );
};

/* =====================================================================
 * 7 · "Promoção válida nas unidades de Sena Madureira, Manoel Urbano,
 *      Bujari e Plácido de Castro."
 * ===================================================================== */
const CIDADES: [string, number][] = [
  ['Sena Madureira', W('Sena')],
  ['Manoel Urbano', W('Manoel')],
  ['Bujari', W('Bujari')],
  ['Plácido de Castro', W('Placido')],
];
const Cena7: React.FC<{f: number}> = ({f}) => {
  const Y0 = 790;
  const DY = 175;
  const linha = prog(f, W('Sena') - 6, W('Placido') + 6, EASE.soft);
  return (
    <Cena f={f} ini={T.c7} fim={T.c8} tin="x" tout="y" fundo={<FundoVermelho f={f} />}>
      <Bloco
        f={f}
        top={430}
        linhas={[
          {text: 'Promoção válida', at: [W('Promocao'), W('valida')], size: 100},
          {text: 'nas unidades de', at: [W('nas'), W('unidades'), W('de5')], size: 58, heavy: false},
        ]}
      />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <line x1={150} y1={Y0 + 45} x2={150} y2={Y0 + 45 + 3 * DY} stroke="rgba(255,255,255,0.35)" strokeWidth={6} strokeDasharray="2 18" strokeLinecap="round" pathLength={1} />
        <line
          x1={150}
          y1={Y0 + 45}
          x2={150}
          y2={Y0 + 45 + 3 * DY * linha}
          stroke={C.cyan}
          strokeWidth={6}
          strokeLinecap="round"
          opacity={linha > 0.001 ? 1 : 0}
        />
      </svg>
      {CIDADES.map(([nome, at], i) => {
        const p = pop(f, at - 6, {damping: 12});
        if (f < at - 7) return null;
        return (
          <React.Fragment key={nome}>
            <div style={{position: 'absolute', left: 150 - 48, top: Y0 + i * DY - 10, transform: `translateY(${(1 - p) * -60}px) scale(${p})`, transformOrigin: '50% 100%'}}>
              <svg width={96} height={96} viewBox="0 0 120 120">
                <path d="M60 112 C 60 112 20 72 20 46 A 40 40 0 0 1 100 46 C 100 72 60 112 60 112 Z" fill={C.cyan} />
                <circle cx={60} cy={46} r={15} fill={C.redDeep} />
              </svg>
            </div>
            <div style={{position: 'absolute', left: 240, top: Y0 + i * DY + 6}}>
              <Words f={f} text={nome} at={at} size={76} align="left" />
            </div>
          </React.Fragment>
        );
      })}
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
    <Cena f={f} ini={T.c8} fim={T.c9} tin="y" tout="corte" fundo={<FundoVermelho f={f} deep />}>
      <Bloco
        f={f}
        top={380}
        linhas={[
          {text: 'Quanto mais', at: [W('Quanto'), W('mais')], size: 124},
          {text: 'você compra,', at: [W('voce2'), W('compra')], size: 72, heavy: false},
        ]}
      />
      {Array.from({length: N}, (_, i) => {
        const at = Math.round(lerp(a - 10, b, i / (N - 1)));
        const p = pop(f, at, {damping: 13});
        if (f < at) return null;
        const ang = (i - (N - 1) / 2) * 9;
        return (
          <div key={i} style={centro(840, {transform: `translateY(${(1 - p) * 220}px) rotate(${ang * p}deg) scale(${0.6 + 0.4 * p})`, transformOrigin: '50% 140%'})}>
            <Cupom w={520} style={{filter: 'drop-shadow(0 18px 30px rgba(60,0,0,0.35))'}}>
              <div style={{fontFamily: HEAVY, fontWeight: 900, fontSize: 70, color: C.red, letterSpacing: '-0.035em', lineHeight: 1}}>CUPOM</div>
            </Cupom>
          </div>
        );
      })}
      <Bloco
        f={f}
        top={1250}
        linhas={[
          {text: 'mais chances', at: [W('mais2'), W('chances')], size: 112, color: C.cyan},
          {text: 'tem de ganhar!', at: [W('tem'), W('de7'), W('ganhar')], size: 100},
        ]}
      />
    </Cena>
  );
};

/* =====================================================================
 * 9 · "Corra para a Total Drogarias, aproveite, economize e concorra!"
 * ===================================================================== */
const Punch: React.FC<{f: number; at: number; texto: string; size: number; cor: string}> = ({f, at, texto, size, cor}) => {
  const p = settle(f, at, 240);
  return (
    <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${lerp(1.18, 1, p)})`}}>
      <div style={{fontFamily: HEAVY, fontWeight: 900, fontSize: size, color: cor, letterSpacing: '-0.04em', lineHeight: 1, transform: 'translateY(-20px)'}}>{texto}</div>
    </div>
  );
};

const Cena9: React.FC<{f: number}> = ({f}) => {
  const tA = W('aproveite') - 2;
  const tE = W('economize') - 2;
  const tC = W('e10') - 2;
  let fundo: React.ReactNode = <FundoVermelho f={f} />;
  if (f >= tA && f < tE) fundo = <FundoChapado cor={C.off} />;
  else if (f >= tE && f < tC) fundo = <FundoChapado cor={C.cyan} />;
  return (
    <Cena f={f} ini={T.c9} fim={T.c10} tin="corte" tout="circ" fundo={fundo}>
      {f < tA && (
        <>
          <div style={abs(780)}>
            <Words f={f} text="Corra para a" at={[W('Corra'), W('para3'), W('a3')]} size={100} />
          </div>
          <div style={centro(930)}>
            <Peca nome="wordmark" width={900} reveal={prog(f, W('Total2') - 4, W('Drogarias2') + 12, EASE.inOut)} />
          </div>
        </>
      )}
      {f >= tA && f < tE && <Punch f={f} at={tA} texto="aproveite," size={150} cor={C.red} />}
      {f >= tE && f < tC && <Punch f={f} at={tE} texto="economize" size={140} cor={C.redInk} />}
      {f >= tC && <Punch f={f} at={tC} texto="e concorra!" size={128} cor={C.white} />}
    </Cena>
  );
};

/* =====================================================================
 * 10 · "Seu próximo ano pode começar sobre duas rodas!" + assinatura
 * ===================================================================== */
const Cena10: React.FC<{f: number}> = ({f}) => {
  const moto = prog(f, W('Seu') + 6, W('Seu') + 40, EASE.out);
  const assina = W('duas');
  return (
    <Cena f={f} ini={T.c10} fim={DURATION + 100} tin="circ" fundo={<FundoVermelho f={f} />}>
      <Bloco
        f={f}
        top={300}
        linhas={[
          {text: 'Seu próximo ano', at: [W('Seu'), W('proximo'), W('ano')], size: 66, heavy: false},
          {text: 'pode começar', at: [W('pode2'), W('comecar2')], size: 110},
          {text: 'sobre duas rodas!', at: [W('sobre'), W('duas'), W('rodas')], size: 92, color: C.cyan},
        ]}
      />
      <div style={centro(660, {transform: `translateX(${(moto - 1) * 1250}px)`})}>
        <Moto width={860} />
      </div>
      <div style={centro(1268, {opacity: prog(f, assina, assina + 14), transform: `translateY(${(1 - settle(f, assina, 150)) * 40}px)`})}>
        <Peca nome="capsulas" width={140} />
      </div>
      <div style={centro(1380)}>
        <Peca nome="wordmark" width={640} reveal={prog(f, assina + 6, assina + 34, EASE.inOut)} />
      </div>
      <div style={centro(1496, {opacity: prog(f, assina + 26, assina + 46)})}>
        <Peca nome="slogan" width={600} />
      </div>
      <Legal text="Imagem meramente ilustrativa." top={1560} opacity={prog(f, W('Seu') + 30, W('Seu') + 50) * 0.9} />
    </Cena>
  );
};

/* ---------------- trechos rápidos com motion blur ---------------- */
const BLUR: [number, number][] = [
  [T.c2 - 11, T.c2 + 11],
  [T.c3 - 11, T.c3 + 11],
  [T.c4 - 11, T.c4 + 11],
  [T.c6 - 11, T.c6 + 11],
  [T.c7 - 11, T.c7 + 11],
  [T.c8 - 11, T.c8 + 11],
  [W('moto') - 4, W('moto') + 22],
  [W('Honda') - 8, W('Honda') + 18],
  [W('Seu') + 6, W('Seu') + 34],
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
