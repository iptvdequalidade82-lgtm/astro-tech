import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {BANDEIRAS, C, CARTOES_REAIS, DURATION, FECHA, INFO, N0, SANS, s, VOZ_FILE, W} from './config';
import {EASE, clamp01, lerp, pop, prog} from './lib/motion';
import {Anel, Aprox, Bokeh, Foto, FundoAzul, Icone3D, Mega, Tag, fit, punch} from './lib/fx';

/* v4 — energia das referências (Zuno / Nomad) com acabamento da v3:
   palavra gigante por batida com rastro + RGB, herói 3D (o ícone da própria marca),
   anel HUD, chicotes com desfoque, mergulho no ícone, flashes de cor.
   Fotografia real; nenhum cartão inventado. Texto = roteiro. */

type Cena = React.FC<{f: number; de: number; ate: number}>;

/* câmera viva: respiração + leve giro + punch nas batidas */
const Cam: React.FC<{f: number; de: number; ate: number; batidas?: number[]; children: React.ReactNode}> = ({f, de, ate, batidas = [], children}) => {
  const vida = clamp01((f - de) / Math.max(1, ate - de));
  const sc = 1 + vida * 0.035 + punch(f, batidas, 0.028);
  return <AbsoluteFill style={{transform: `scale(${sc}) rotate(${Math.sin(f * 0.012) * 0.5}deg)`}}>{children}</AbsoluteFill>;
};

const Pin: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{overflow: 'visible'}}>
    <defs>
      <linearGradient id="pinG" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#7FE3FF" />
        <stop offset="0.5" stopColor={C.cyan} />
        <stop offset="1" stopColor="#0E8EC4" />
      </linearGradient>
    </defs>
    <path d="M 50 97 C 50 97 15 58 15 35 A 35 35 0 0 1 85 35 C 85 58 50 97 50 97 Z" fill="url(#pinG)" />
    <path d="M 26 26 A 26 26 0 0 1 50 10" fill="none" stroke="#FFFFFF" strokeOpacity={0.6} strokeWidth={4} strokeLinecap="round" />
    <circle cx={50} cy={35} r={13} fill={C.deep} />
  </svg>
);

/* ================= 1 — Presidente Getúlio ================= */
const S1: Cena = ({f, de, ate}) => {
  const cai = pop(f, W('Voce') - 6, {damping: 11, stiffness: 140});
  const y = lerp(-900, 0, cai);
  const chao = clamp01(cai);
  return (
    <AbsoluteFill>
      <FundoAzul f={f} />
      <Bokeh f={f} n={14} cor={C.cyan} op={0.35} seed={2} />
      <Cam f={f} de={de} ate={ate} batidas={[W('Presidente'), W('Getulio')]}>
        {[0, 1, 2].map((i) => {
          const t = ((((f - W('Voce') - i * 26) % 78) + 78) % 78) / 78;
          return f > W('Voce') + 6 ? (
            <div key={i} style={{position: 'absolute', left: 540 - 200, top: 1085 - 50, width: 400, height: 100, borderRadius: '50%', border: `3px solid ${C.cyan}`, transform: `scale(${0.3 + t * 1.6})`, opacity: (1 - t) * 0.7}} />
          ) : null;
        })}
        <div style={{position: 'absolute', left: 540 - 110, top: 1085 - 22, width: 220, height: 44, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(0,6,25,0.6), transparent)', transform: `scale(${0.4 + chao * 0.6})`}} />
        <div style={{position: 'absolute', left: 540 - 130, top: 830 + y, transform: `rotate(${Math.sin(f * 0.05) * 3}deg)`, transformOrigin: '50% 100%', filter: `drop-shadow(0 30px 40px rgba(0,8,30,0.5)) drop-shadow(0 0 40px ${C.cyan}66)`}}>
          <Pin size={260} />
        </div>
        <Tag f={f} text="VOCÊ QUE MORA EM" at={W('Voce')} top={330} />
        <Mega f={f} text="PRESIDENTE" at={W('Presidente')} top={420} max={170} />
        <Mega f={f} text="GETÚLIO," at={W('Getulio')} top={1250} max={170} color={C.cyan} seed={3} dir={-1} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= 2 — seus cartões de benefícios (foto real) ================= */
const S2: Cena = ({f, de, ate}) => {
  const fim = W('aqui') - 8;
  const mac = prog(f, fim - 22, fim + 2, EASE.in);
  return (
    <AbsoluteFill>
      <Foto src="foto/pagamento.jpg" f={f} de={de - 20} ate={ate + 20} s0={1.12} s1={1.3} y0={40} y1={-50} origem="40% 35%" />
      <AbsoluteFill style={{background: `linear-gradient(180deg, ${C.deep}55 0%, transparent 22%, ${C.deep}00 40%, ${C.deep}D0 62%, ${C.deep}F7 84%)`}} />
      <Cam f={f} de={de} ate={ate} batidas={[W('cartoes'), W('beneficios')]}>
        <Tag f={f} text="SABIA QUE PODE UTILIZAR" at={W('sabia')} top={1170} />
        <Mega f={f} text="SEUS CARTÕES" at={W('seus')} top={1250} size={112} />
        <Mega f={f} text="DE BENEFÍCIOS" at={W('de')} top={1405} size={112} color={C.cyan} seed={4} dir={-1} />
      </Cam>
      {mac > 0 && (
        <AbsoluteFill style={{display: 'flex', alignItems: 'center', justifyContent: 'center', background: `rgba(255,255,255,${mac * mac})`}}>
          <div style={{transform: `scale(${lerp(0.6, 14, mac * mac)})`, opacity: clamp01(mac * 4)}}>
            <Aprox size={240} cor={mac > 0.5 ? C.royal : C.white} sw={7} prog={clamp01(mac * 3)} />
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/* ================= 3 — aqui na Farmácia Niterói (ícone 3D + marca) ================= */
const S3: Cena = ({f, de, ate}) => {
  const gira = prog(f, W('aqui') - 4, W('Farmacia') + 6, EASE.out);
  const sobe = prog(f, W('Farmacia') - 2, W('Farmacia') + 22, EASE.inOut);
  const nome = prog(f, W('Farmacia') + 2, W('Niteroi') + 6, EASE.out);
  const fim = W('Aceitamos') - 8;
  const dive = prog(f, fim - 16, fim, EASE.in);
  const fl = Math.sin(f * 0.06);
  return (
    <AbsoluteFill>
      <FundoAzul f={f} tom="royal" />
      <AbsoluteFill style={{transform: `scale(${1 + dive * dive * 9})`, transformOrigin: '540px 760px', filter: dive > 0.05 ? `blur(${dive * 10}px)` : undefined}}>
        <Cam f={f} de={de} ate={ate} batidas={[W('Farmacia'), W('Niteroi')]}>
          <div style={{position: 'absolute', left: 540, top: lerp(880, 760, sobe), transform: 'translate(-50%,-50%)'}}>
            <Anel f={f} r={lerp(330, 270, sobe)} desenho={gira} op={0.9} />
          </div>
          <div style={{position: 'absolute', left: 540, top: lerp(880, 760, sobe), transform: `translate(-50%,-50%) scale(${lerp(0.2, 1, gira)}) translateY(${fl * 8}px)`}}>
            <Icone3D size={lerp(420, 330, sobe)} ry={lerp(720, 0, gira) + fl * 10} rx={fl * 4} rz={lerp(-25, 0, gira)} brilho={sobe} reflexo={false} />
          </div>
          <div style={{position: 'absolute', left: 540 - 380, top: 1040, width: 760, clipPath: `inset(-10% ${(1 - nome) * 100}% -10% 0)`, transform: `translateY(${(1 - nome) * 30}px)`}}>
            <Img src={staticFile('img/nome-niteroi.png')} style={{width: 760, display: 'block'}} />
          </div>
          <Tag f={f} text="AQUI NA" at={W('aqui')} top={380} color={C.white} />
        </Cam>
      </AbsoluteFill>
      {dive > 0 && <AbsoluteFill style={{background: C.cyan, opacity: clamp01((dive - 0.6) * 2.5)}} />}
    </AbsoluteFill>
  );
};

/* ================= 4 — aceitamos: troca de bandeira no mesmo lugar ================= */
const S4: Cena = ({f, de, ate}) => {
  const keys = BANDEIRAS.map((b) => W(b.key as 'Alelo'));
  const fimNomes = W('e') - 2;
  const lista = prog(f, W('e') - 4, W('e') + 22, EASE.out);
  const atual = keys.reduce((a, k, i) => (f >= k - 2 ? i : a), -1);
  const cor = atual >= 0 ? BANDEIRAS[atual].cor : C.cyan;
  const ent = prog(f, W('Aceitamos') - 10, W('Aceitamos') + 4, EASE.out);
  return (
    <AbsoluteFill>
      <FundoAzul f={f} />
      <AbsoluteFill style={{background: C.cyan, opacity: 1 - ent}} />
      <div style={{position: 'absolute', left: 540 - 650, top: 960 - 650, width: 1300, height: 1300, borderRadius: '50%', background: `radial-gradient(circle, ${cor}55 0%, transparent 62%)`, opacity: 1 - lista}} />
      <Cam f={f} de={de} ate={ate} batidas={[W('Aceitamos'), ...keys, W('cartoes2')]}>
        <div style={{position: 'absolute', left: 540, top: 960, transform: `translate(-50%,-50%) scale(${1 - lista * 0.3})`, opacity: 1 - lista}}>
          <Anel f={f} r={400} cor={cor} desenho={prog(f, W('Aceitamos'), W('Alelo'), EASE.out)} seed={atual + 1} />
        </div>
        <Tag f={f} text="ACEITAMOS" at={W('Alelo') - 2} out={fimNomes} top={720} color={C.white} />
        <Mega f={f} text="ACEITAMOS" at={W('Aceitamos')} out={keys[0] - 2} top={870} max={175} />
        {BANDEIRAS.map((b, i) => {
          const img = CARTOES_REAIS[b.key as keyof typeof CARTOES_REAIS];
          const at = keys[i] - 2;
          const out = i < 3 ? keys[i + 1] - 2 : fimNomes;
          const bar = prog(f, at + 4, at + 22, EASE.out) * (1 - prog(f, out - 6, out, EASE.in));
          return (
            <React.Fragment key={b.key}>
              {img && f >= at && f < out && <Img src={staticFile(img)} style={{position: 'absolute', left: 540 - 300, top: 420, width: 600}} />}
              <Mega f={f} text={b.nome.toUpperCase()} at={at} out={out} top={890} max={175} w={860} seed={i + 9} dir={i % 2 ? -1 : 1} />
              {f >= at && f < out && <div style={{position: 'absolute', left: 540 - 160 * bar, top: 1130, width: 320 * bar, height: 12, borderRadius: 6, background: b.cor, boxShadow: `0 0 30px ${b.cor}`}} />}
            </React.Fragment>
          );
        })}
        {f >= W('e') - 4 &&
          BANDEIRAS.map((b, i) => {
            const p = prog(f, W('e') - 4 + i * 4, W('e') + 20 + i * 4, EASE.out);
            const col = i % 2;
            const row = Math.floor(i / 2);
            return (
              <div
                key={`l${b.key}`}
                style={{
                  position: 'absolute',
                  left: col ? 570 : 110,
                  top: 560 + row * 120,
                  width: 420,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 20,
                  opacity: p,
                  transform: `translateY(${(1 - p) * 60}px)`,
                  filter: p < 0.98 ? `blur(${(1 - p) * 8}px)` : undefined,
                }}
              >
                <div style={{width: 10, height: 64, borderRadius: 5, background: b.cor}} />
                <div style={{fontFamily: SANS, fontWeight: 800, fontSize: Math.min(64, fit(b.nome.toUpperCase(), 360)), letterSpacing: '-0.02em', color: C.white, whiteSpace: 'nowrap'}}>
                  {b.nome.toUpperCase()}
                </div>
              </div>
            );
          })}
        <Mega f={f} text="E DIVERSOS OUTROS" at={W('diversos')} top={930} w={860} max={96} seed={21} />
        <Mega f={f} text="CARTÕES!" at={W('cartoes2')} top={1050} max={190} color={C.cyan} seed={22} dir={-1} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= 5 — presentes de Natal (foto real) ================= */
const S5: Cena = ({f, de, ate}) => {
  const lin = prog(f, W('Natal') + 4, W('Natal') + 30, EASE.out);
  return (
    <AbsoluteFill style={{background: '#F4F6FA'}}>
      <Foto src="foto/presente.jpg" f={f} de={de - 20} ate={ate + 20} s0={1.04} s1={1.18} y0={160} y1={110} origem="50% 62%" />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, #F4F6FAFA 0%, #F4F6FAE0 26%, #F4F6FA00 44%)'}} />
      <Bokeh f={f} n={18} cor={C.gold} op={0.8} seed={5} />
      <Cam f={f} de={de} ate={ate} batidas={[W('presentes'), W('Natal')]}>
        <Tag f={f} text="APROVEITE PARA GARANTIR" at={W('Aproveite')} top={200} color={C.blue} blend="multiply" />
        <Mega f={f} text="SEUS PRESENTES" at={W('seus2')} top={268} w={860} max={150} color={C.royal} blend="multiply" seed={31} />
        <Mega f={f} text="DE NATAL," at={W('de2')} top={420} max={170} color={C.blue} blend="multiply" seed={32} dir={-1} />
        <div style={{position: 'absolute', left: 540 - 140 * lin, top: 610, width: 280 * lin, height: 8, borderRadius: 4, background: C.gold}} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= 6 — beleza, cuidados, dia a dia: troca no mesmo lugar ================= */
const S6: Cena = ({f, de, ate}) => {
  const L1: [string, number, number | undefined][] = [
    ['BELEZA,', W('beleza'), W('cuidados')],
    ['CUIDADOS', W('cuidados'), W('e2')],
    ['E TUDO O QUE', W('e2'), W('para2')],
    ['PARA O', W('para2'), undefined],
  ];
  const L2: [string, number, number | undefined][] = [
    ['PESSOAIS', W('pessoais'), W('e2')],
    ['VOCÊ PRECISA', W('voce'), W('para2')],
    ['DIA A DIA.', W('dia'), undefined],
  ];
  return (
    <AbsoluteFill style={{background: '#F2F2F2'}}>
      <Foto src="foto/cuidados.jpg" f={f} de={de - 20} ate={ate + 20} s0={1.18} s1={1.04} x0={-40} x1={10} y0={-150} y1={-170} origem="50% 40%" />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, #F2F2F200 46%, #F2F2F2E6 62%, #F2F2F2 76%)'}} />
      <Cam f={f} de={de} ate={ate} batidas={[...L1.map((l) => l[1]), ...L2.map((l) => l[1])]}>
        <Tag f={f} text="COMPRAR SEUS PRODUTOS DE" at={W('comprar')} out={W('e2')} top={1260} color={C.blue} blend="multiply" />
        {L1.map(([t, a, o], i) => (
          <Mega key={t} f={f} text={t} at={a} out={o} top={1340} w={860} max={170} color={C.royal} blend="multiply" seed={40 + i} dir={i % 2 ? -1 : 1} />
        ))}
        {L2.map(([t, a, o], i) => (
          <Mega key={t} f={f} text={t} at={a} out={o} top={1530} w={860} max={170} color={C.blue} blend="multiply" seed={50 + i} dir={i % 2 ? 1 : -1} />
        ))}
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= 7 — variedade, economia e facilidade (herói + palavras emoldurando) ================= */
const S7: Cena = ({f, de, ate}) => {
  const beats = [W('variedade'), W('economia'), W('facilidade'), W('pagar')];
  const giro = beats.reduce((a, b) => a + 360 * prog(f, b - 4, b + 22, EASE.inOut), 0);
  const ent = pop(f, W('Aqui') - 6, {damping: 14, stiffness: 120});
  const cores = [C.cyan, C.white, C.gold, C.cyan];
  const idx = beats.reduce((a, b, i) => (f >= b - 2 ? i : a), 0);
  const fl = Math.sin(f * 0.05);
  return (
    <AbsoluteFill>
      <FundoAzul f={f} />
      <Bokeh f={f} n={12} cor={C.cyan} op={0.3} seed={7} />
      <Cam f={f} de={de} ate={ate} batidas={beats}>
        <div style={{position: 'absolute', left: 540, top: 880, transform: `translate(-50%,-50%) scale(${ent})`}}>
          <Anel f={f} r={330} cor={cores[idx]} desenho={prog(f, W('Aqui'), W('variedade'), EASE.out)} seed={idx} />
        </div>
        <div style={{position: 'absolute', left: 540, top: 880, transform: `translate(-50%,-50%) scale(${ent}) translateY(${fl * 12}px)`}}>
          <Icone3D size={360} ry={giro + fl * 12} rx={6 + fl * 3} rz={-6} brilho={(giro % 360) / 360} />
        </div>
        <Tag f={f} text="AQUI VOCÊ ENCONTRA" at={W('Aqui')} top={300} />
        <Mega f={f} text="VARIEDADE," at={W('variedade')} out={W('e3')} top={380} max={180} seed={61} />
        <Mega f={f} text="E FACILIDADE" at={W('e3')} top={380} w={860} max={180} seed={62} dir={-1} />
        <Mega f={f} text="ECONOMIA" at={W('economia')} out={W('na2')} top={1340} max={180} seed={63} dir={-1} />
        <Mega f={f} text="NA HORA DE PAGAR!" at={W('na2')} top={1350} w={860} max={140} color={C.cyan} seed={64} />
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= 8 — venha + fechamento ================= */
const IgIcone: React.FC<{size: number; cor: string}> = ({size, cor}) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" fill="none" stroke={cor} strokeWidth="2.2" />
    <circle cx="12" cy="12" r="4.4" fill="none" stroke={cor} strokeWidth="2.2" />
    <circle cx="17.4" cy="6.6" r="1.4" fill={cor} />
  </svg>
);

const S8: Cena = ({f, de, ate}) => {
  const gira = prog(f, W('Venha') - 2, W('Farmacia2') + 8, EASE.out);
  const nome = prog(f, W('Farmacia2'), W('Niteroi2') + 8, EASE.out);
  const fim = prog(f, FECHA, FECHA + 28, EASE.inOut);
  const troca = W('Estamos') - 2;
  const insta = prog(f, FECHA + 10, FECHA + 32, EASE.out);
  const cid = prog(f, FECHA + 20, FECHA + 42, EASE.out);
  const fl = Math.sin(f * 0.05);
  return (
    <AbsoluteFill>
      <FundoAzul f={f} tom="royal" />
      <Bokeh f={f} n={20} cor={C.gold} op={0.55} seed={9} />
      <Cam f={f} de={de} ate={ate} batidas={[W('Farmacia2'), W('cartao'), W('por')]}>
        <AbsoluteFill style={{transform: `translateY(${-fim * 150}px)`}}>
          <Tag f={f} text="VENHA PARA A" at={W('Venha')} top={300} color={C.white} />
          <div style={{position: 'absolute', left: 540, top: 560, transform: `translate(-50%,-50%) scale(${lerp(0.15, 1, gira)}) translateY(${fl * 6}px)`}}>
            <Icone3D size={290} ry={lerp(540, 0, gira) + fl * 8} rx={fl * 3} brilho={nome} reflexo={false} />
          </div>
          <div style={{position: 'absolute', left: 540 - 340, top: 760, width: 680, clipPath: `inset(-10% ${(1 - nome) * 100}% -10% 0)`}}>
            <Img src={staticFile('img/nome-niteroi.png')} style={{width: 680, display: 'block'}} />
          </div>
          <Tag f={f} text="E APROVEITE OS BENEFÍCIOS" at={W('e4')} out={troca} top={1130} />
          <Mega f={f} text="DO SEU CARTÃO." at={W('do')} out={troca} top={1200} w={860} max={140} seed={71} />
          <Mega f={f} text="ESTAMOS ESPERANDO" at={W('Estamos')} top={1140} w={840} max={96} seed={72} dir={-1} />
          <Mega f={f} text="POR VOCÊ!" at={W('por')} top={1260} max={175} color={C.gold} seed={73} />
        </AbsoluteFill>
        {f >= FECHA + 8 && (
          <>
            <div style={{position: 'absolute', left: 0, right: 0, top: 1450, display: 'flex', justifyContent: 'center', opacity: insta, transform: `translateY(${(1 - insta) * 40}px) scale(${lerp(0.9, 1, insta)})`}}>
              <div style={{display: 'flex', alignItems: 'center', gap: 16, padding: '20px 44px 20px 28px', borderRadius: 999, background: C.white, boxShadow: '0 20px 50px rgba(2,10,35,0.4)'}}>
                <IgIcone size={52} cor={C.royal} />
                <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 46, letterSpacing: '-0.01em', color: C.royal}}>{INFO.insta}</div>
              </div>
            </div>
            <div style={{position: 'absolute', left: 0, right: 0, top: 1590, textAlign: 'center', fontFamily: SANS, fontWeight: 700, fontSize: 32, letterSpacing: '0.2em', color: C.white, opacity: cid}}>
              {INFO.cidade.toUpperCase()}
            </div>
          </>
        )}
      </Cam>
    </AbsoluteFill>
  );
};

/* ================= montagem: chicotes com desfoque, flashes, mergulho ================= */
type Tipo = 'chicoteX' | 'chicoteY' | 'flash';
const CORTES: {at: number; tipo: Tipo; cor?: string}[] = [
  {at: W('sabia') - 6, tipo: 'chicoteY'},
  {at: W('aqui') - 8, tipo: 'flash', cor: '#FFFFFF'},
  {at: W('Aceitamos') - 8, tipo: 'flash', cor: C.cyan},
  {at: W('Aproveite') - 6, tipo: 'flash', cor: '#FFFFFF'},
  {at: W('comprar') - 8, tipo: 'chicoteX'},
  {at: W('Aqui') - 8, tipo: 'chicoteY'},
  {at: W('Venha') - 8, tipo: 'chicoteX'},
];
const CENAS: Cena[] = [S1, S2, S3, S4, S5, S6, S7, S8];
const T = 9;

const Palco: React.FC = () => {
  const f = useCurrentFrame();
  const lim = [0, ...CORTES.map((c) => c.at), DURATION + 1];
  return (
    <AbsoluteFill style={{background: C.deep, overflow: 'hidden'}}>
      {CENAS.map((Comp, i) => {
        const de = lim[i];
        const ate = lim[i + 1];
        const cin = i > 0 ? CORTES[i - 1] : null;
        const cout = i < CORTES.length ? CORTES[i] : null;
        const tin = cin && cin.tipo !== 'flash' ? T : 0;
        const tout = cout && cout.tipo !== 'flash' ? T : 0;
        if (f < de - tin || f >= ate + tout) return null;
        let tf = '';
        let blur = 0;
        if (cin && tin && f < de + tin) {
          const p = prog(f, de - tin, de + tin, EASE.inOut);
          tf = cin.tipo === 'chicoteX' ? `translateX(${(1 - p) * 1150}px)` : `translateY(${(1 - p) * 2000}px)`;
          blur = (1 - p) * 28;
        }
        if (cout && tout && f >= ate - tout) {
          const p = prog(f, ate - tout, ate + tout, EASE.inOut);
          tf = cout.tipo === 'chicoteX' ? `translateX(${-p * 1150}px)` : `translateY(${-p * 2000}px)`;
          blur = p * 28;
        }
        if (cin && cin.tipo === 'flash' && f < de + 16) {
          const p = prog(f, de, de + 16, EASE.out);
          tf = `scale(${lerp(1.14, 1, p)}) ${tf}`;
        }
        return (
          <AbsoluteFill key={i} style={{transform: tf || undefined, filter: blur > 0.3 ? `blur(${blur}px)` : undefined, zIndex: i}}>
            <Comp f={f} de={de} ate={ate} />
          </AbsoluteFill>
        );
      })}
      {CORTES.map((c, i) => {
        if (c.tipo === 'flash') return null;
        const p = clamp01((f - (c.at - 10)) / 20);
        if (p <= 0 || p >= 1) return null;
        const hor = c.tipo === 'chicoteX';
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: hor ? lerp(1300, -500, p) : -200,
              top: hor ? -200 : lerp(2100, -400, p),
              width: hor ? 240 : 1480,
              height: hor ? 2320 : 220,
              background: `linear-gradient(${hor ? 90 : 180}deg, transparent, ${C.cyan}66 40%, #FFFFFFCC 50%, ${C.cyan}66 60%, transparent)`,
              filter: 'blur(16px)',
              zIndex: 20,
            }}
          />
        );
      })}
      {CORTES.map((c, i) =>
        c.tipo === 'flash' ? <AbsoluteFill key={`fl${i}`} style={{background: c.cor, zIndex: 21, opacity: Math.max(0, 1 - Math.abs(f - c.at) / 9) * 0.95}} /> : null,
      )}
    </AbsoluteFill>
  );
};

export const Main: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: C.deep}}>
      <Palco />
      <AbsoluteFill
        style={{
          backgroundImage: `url(${staticFile('img/grain.png')})`,
          backgroundPosition: `${(f * 37) % 300}px ${(f * 53) % 300}px`,
          opacity: 0.04,
          mixBlendMode: 'overlay',
          pointerEvents: 'none',
        }}
      />
      <Sequence from={s(N0)}>
        <Audio src={staticFile(VOZ_FILE)} />
      </Sequence>
    </AbsoluteFill>
  );
};
