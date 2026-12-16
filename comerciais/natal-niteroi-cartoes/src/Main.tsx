import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {BANDEIRAS, BODY, C, CARTOES_REAIS, DURATION, FECHA, INFO, N0, SANS, s, VOZ_FILE, W} from './config';
import {EASE, clamp01, lerp, pop, prog} from './lib/motion';
import {Foto, FundoAzul, Logo, Olho, Titulo} from './lib/fx';

/* v3 — acabamento de agência: Montserrat + Manrope, fotografia real (Unsplash, alta resolução),
   texto revelado por máscara no tempo da fala, câmera sempre em movimento lento,
   transição por cortina azul da marca. Sem cartões inventados: as bandeiras aparecem
   pelo nome até chegarem as imagens oficiais (CARTOES_REAIS em config.ts). */

type Cena = React.FC<{f: number; de: number; ate: number}>;

const Pin: React.FC<{size: number; cor?: string}> = ({size, cor = C.cyan}) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path d="M 50 96 C 50 96 16 58 16 36 A 34 34 0 0 1 84 36 C 84 58 50 96 50 96 Z" fill={cor} />
    <circle cx={50} cy={36} r={13} fill={C.deep} />
  </svg>
);

/* ================= 1 — Presidente Getúlio ================= */
const S1: Cena = ({f}) => {
  const pin = pop(f, W('Voce') - 4, {damping: 12, stiffness: 160});
  const fio = prog(f, W('Getulio') + 4, W('Getulio') + 40, EASE.inOut);
  return (
    <AbsoluteFill>
      <FundoAzul f={f} />
      {/* anéis finos de mapa, girando devagar */}
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: 0.5}}>
        {[220, 340, 470, 620, 790].map((r, i) => (
          <circle
            key={r}
            cx={760}
            cy={600}
            r={r * lerp(0.92, 1, prog(f, 0, 80, EASE.out))}
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity={0.07 - i * 0.008}
            strokeWidth={2}
            strokeDasharray={i % 2 ? '2 14' : undefined}
            transform={`rotate(${f * (i % 2 ? 0.08 : -0.05)} 760 600)`}
          />
        ))}
      </svg>
      <div style={{position: 'absolute', left: 760 - 30, top: 600 - 54, transform: `scale(${pin})`, transformOrigin: '50% 100%'}}>
        <Pin size={60} />
      </div>
      {[0, 1].map((i) => {
        const t = ((f - W('Voce') - i * 40) % 80) / 80;
        return f > W('Voce') ? (
          <div key={i} style={{position: 'absolute', left: 760 - 60, top: 600 - 24, width: 120, height: 48, borderRadius: '50%', border: `2px solid ${C.cyan}`, transform: `scale(${0.4 + t * 1.8})`, opacity: (1 - t) * 0.6}} />
        ) : null;
      })}
      <Olho f={f} at={W('Voce')} text="VOCÊ QUE MORA EM" top={900} />
      <Titulo f={f} palavras="Presidente" at={[W('Presidente')]} top={965} size={128} />
      <Titulo f={f} palavras="Getúlio," at={[W('Getulio')]} top={1105} size={128} cor={C.cyan} />
      <div style={{position: 'absolute', left: 96, top: 1268, width: 300 * fio, height: 3, background: `linear-gradient(90deg, ${C.gold}, ${C.gold}00)`}} />
    </AbsoluteFill>
  );
};

/* ================= 2 — seus cartões de benefícios (foto real de pagamento) ================= */
const S2: Cena = ({f, de, ate}) => (
  <AbsoluteFill>
    <Foto src="foto/pagamento.jpg" f={f} de={de - 20} ate={ate + 20} s0={1.12} s1={1.26} y0={30} y1={-40} origem="45% 40%" />
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${C.deep}00 30%, ${C.deep}B8 58%, ${C.deep}F5 80%)`}} />
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${C.deep}66 0%, transparent 18%)`}} />
    <Olho f={f} at={W('sabia')} text="SABIA QUE PODE UTILIZAR" top={1270} />
    <Titulo f={f} palavras="seus cartões" at={[W('seus'), W('cartoes')]} top={1330} size={112} />
    <Titulo f={f} palavras="de benefícios" at={[W('de'), W('beneficios')]} top={1460} size={112} cor={C.cyan} />
  </AbsoluteFill>
);

/* ================= 3 — aqui na Farmácia Niterói ================= */
const S3: Cena = ({f}) => (
  <AbsoluteFill>
    <FundoAzul f={f} tom="royal" />
    <Olho f={f} at={W('aqui')} text="AQUI NA" top={780} align="center" cor={C.white} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 850, display: 'flex', justifyContent: 'center'}}>
      <Logo w={860} f={f} at={W('Farmacia') - 4} />
    </div>
    <div style={{position: 'absolute', left: 540 - 160, top: 1150, width: 320, height: 3, background: `linear-gradient(90deg, ${C.gold}00, ${C.gold}, ${C.gold}00)`, transform: `scaleX(${prog(f, W('Niteroi'), W('Niteroi') + 30, EASE.out)})`}} />
  </AbsoluteFill>
);

/* ================= 4 — aceitamos (bandeiras pelo nome / imagem oficial quando houver) ================= */
const S4: Cena = ({f, de}) => {
  const drift = clamp01((f - de) / 360) * -60;
  const fim = W('e') - 6;
  return (
    <AbsoluteFill>
      <FundoAzul f={f} />
      <Olho f={f} at={W('Aceitamos')} text="ACEITAMOS" top={470} />
      <div style={{position: 'absolute', inset: 0, transform: `translateY(${drift}px)`}}>
        {BANDEIRAS.map((b, i) => {
          const at = W(b.key as 'Alelo') - 4;
          const ent = prog(f, at, at + 26, EASE.out);
          const ativo = f >= at && (i === 3 || f < W(BANDEIRAS[i + 1].key as 'Alelo') - 4) && f < fim;
          const top = 560 + i * 150;
          const img = CARTOES_REAIS[b.key as keyof typeof CARTOES_REAIS];
          if (f < at) return null;
          return (
            <div key={b.nome} style={{position: 'absolute', left: 96, top, display: 'flex', alignItems: 'center', gap: 34, opacity: lerp(0.5, 1, ativo ? 1 : 0) * Math.min(1, ent * 1.5)}}>
              <div style={{width: 10, height: 104, borderRadius: 5, background: b.cor, transform: `scaleY(${ent})`, transformOrigin: '50% 100%'}} />
              {img ? (
                <Img src={staticFile(img)} style={{height: 104, borderRadius: 8, transform: `translateX(${(1 - ent) * -40}px)`}} />
              ) : null}
              <div style={{overflow: 'hidden', padding: '0.12em 0', margin: '-0.12em 0'}}>
                <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 92, letterSpacing: '-0.02em', color: C.white, transform: `translateY(${(1 - ent) * 105}%)`}}>{b.nome}</div>
              </div>
              <div style={{width: 18, height: 18, borderRadius: 9, background: b.cor, opacity: ativo ? 1 : 0, transform: `scale(${ativo ? 1 : 0.3})`}} />
            </div>
          );
        })}
      </div>
      <Olho f={f} at={W('e')} text="E DIVERSOS OUTROS" top={1250} cor={C.white} />
      <Titulo f={f} palavras="cartões!" at={[W('cartoes2')]} top={1310} size={132} cor={C.cyan} />
    </AbsoluteFill>
  );
};

/* ================= 5 — presentes de Natal (foto real) ================= */
const S5: Cena = ({f, de, ate}) => (
  <AbsoluteFill style={{background: '#F4F6FA'}}>
    <Foto src="foto/presente.jpg" f={f} de={de - 20} ate={ate + 20} s0={1.0} s1={1.12} y0={140} y1={100} origem="50% 60%" />
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #F4F6FAF7 0%, #F4F6FAE6 24%, #F4F6FA00 42%)'}} />
    <Olho f={f} at={W('Aproveite')} text="APROVEITE PARA GARANTIR" top={190} cor={C.blue} />
    <Titulo f={f} palavras="seus presentes" at={[W('seus2'), W('presentes')]} top={250} size={104} cor={C.royal} />
    <Titulo f={f} palavras="de Natal," at={[W('de2'), W('Natal')]} top={375} size={104} cor={C.blue} />
    <div style={{position: 'absolute', left: 96, top: 515, width: 220 * prog(f, W('Natal') + 4, W('Natal') + 36, EASE.out), height: 4, background: C.gold, borderRadius: 2}} />
  </AbsoluteFill>
);

/* ================= 6 — beleza, cuidados pessoais, dia a dia (foto real) ================= */
const S6: Cena = ({f, de, ate}) => {
  const troca = W('e2') - 2;
  return (
    <AbsoluteFill style={{background: '#F2F2F2'}}>
      <Foto src="foto/cuidados.jpg" f={f} de={de - 20} ate={ate + 20} s0={1.14} s1={1.02} x0={-30} x1={10} y0={-120} y1={-150} origem="50% 40%" />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, #F2F2F200 50%, #F2F2F2E8 66%, #F2F2F2 80%)'}} />
      <Olho f={f} at={W('produtos')} out={troca} text="SEUS PRODUTOS DE" top={1300} cor={C.blue} />
      <Titulo f={f} palavras="beleza," at={[W('beleza')]} out={troca} top={1360} size={112} cor={C.royal} />
      <Titulo f={f} palavras="cuidados pessoais" at={[W('cuidados'), W('pessoais')]} out={troca} top={1495} size={80} cor={C.blue} peso={700} />
      <Olho f={f} at={W('tudo')} text="E TUDO O QUE VOCÊ PRECISA" top={1300} cor={C.blue} />
      <Titulo f={f} palavras="para o" at={[W('para2'), W('o2')]} top={1360} size={112} cor={C.royal} />
      <Titulo f={f} palavras="dia a dia." at={[W('dia'), W('a'), W('dia2')]} top={1490} size={112} cor={C.blue} />
    </AbsoluteFill>
  );
};

/* ================= 7 — variedade, economia e facilidade ================= */
const S7: Cena = ({f}) => {
  const itens = [
    {t: 'Variedade,', at: [W('variedade')]},
    {t: 'economia', at: [W('economia')]},
    {t: 'e facilidade', at: [W('e3'), W('facilidade')]},
  ];
  const ativo = itens.reduce((a, it, i) => (f >= it.at[0] - 2 ? i : a), -1);
  return (
    <AbsoluteFill>
      <FundoAzul f={f} tom="royal" />
      <Olho f={f} at={W('Aqui')} text="AQUI VOCÊ ENCONTRA" top={600} />
      {itens.map((it, i) => {
        const top = 670 + i * 150;
        const on = i === ativo && f < W('na2') - 4;
        const g = prog(f, it.at[0], it.at[0] + 30, EASE.out);
        return (
          <React.Fragment key={it.t}>
            <Titulo f={f} palavras={it.t} at={it.at} top={top} size={118} cor={on || f >= W('na2') - 4 ? C.white : 'rgba(255,255,255,0.45)'} />
            <div style={{position: 'absolute', left: 96, top: top + 136, height: 4, width: 140 * g, background: C.cyan, borderRadius: 2, opacity: on ? 1 : 0.35}} />
          </React.Fragment>
        );
      })}
      <Titulo f={f} palavras="na hora de pagar!" at={[W('na2'), W('hora'), W('de4'), W('pagar')]} top={1170} size={84} cor={C.cyan} peso={700} />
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

const S8: Cena = ({f}) => {
  const fim = prog(f, FECHA, FECHA + 26, EASE.inOut);
  const troca = W('Estamos') - 2;
  const insta = prog(f, FECHA + 10, FECHA + 34, EASE.out);
  const cid = prog(f, FECHA + 22, FECHA + 46, EASE.out);
  return (
    <AbsoluteFill>
      <FundoAzul f={f} />
      <AbsoluteFill style={{transform: `translateY(${-fim * 120}px)`}}>
        <Olho f={f} at={W('Venha')} text="VENHA PARA A" top={600} align="center" cor={C.white} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 668, display: 'flex', justifyContent: 'center'}}>
          <Logo w={820} f={f} at={W('Farmacia2') - 4} />
        </div>
        <Olho f={f} at={W('e4')} out={troca} text="E APROVEITE OS BENEFÍCIOS" top={1020} align="center" />
        <Titulo f={f} palavras="do seu cartão." at={[W('do'), W('seu'), W('cartao')]} out={troca} top={1080} size={96} align="center" />
        <Titulo f={f} palavras="Estamos esperando" at={[W('Estamos'), W('esperando')]} top={1010} size={74} align="center" peso={700} />
        <Titulo f={f} palavras="por você!" at={[W('por'), W('voce3')]} top={1110} size={118} align="center" cor={C.gold} />
      </AbsoluteFill>
      {f >= FECHA + 8 && (
        <>
          <div style={{position: 'absolute', left: 0, right: 0, top: 1300, display: 'flex', justifyContent: 'center', opacity: insta, transform: `translateY(${(1 - insta) * 30}px)`}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 16, padding: '18px 40px 18px 26px', borderRadius: 999, background: C.white, boxShadow: '0 20px 50px rgba(2,10,35,0.35)'}}>
              <IgIcone size={50} cor={C.royal} />
              <div style={{fontFamily: BODY, fontWeight: 800, fontSize: 44, color: C.royal}}>{INFO.insta}</div>
            </div>
          </div>
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 1430,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 12,
              fontFamily: BODY,
              fontWeight: 700,
              fontSize: 32,
              letterSpacing: '0.14em',
              color: C.white,
              opacity: cid,
            }}
          >
            <Pin size={38} />
            {INFO.cidade.toUpperCase()}
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};

/* ================= montagem: cortina azul diagonal + leve zoom ================= */
const CORTES = [W('sabia') - 6, W('aqui') - 8, W('Aceitamos') - 8, W('Aproveite') - 8, W('comprar') - 8, W('Aqui') - 8, W('Venha') - 8];
const CENAS: Cena[] = [S1, S2, S3, S4, S5, S6, S7, S8];
const T = 14;

const Palco: React.FC = () => {
  const f = useCurrentFrame();
  const lim = [0, ...CORTES, DURATION + 1];
  return (
    <AbsoluteFill style={{background: C.deep, overflow: 'hidden'}}>
      {CENAS.map((Comp, i) => {
        const de = lim[i];
        const ate = lim[i + 1];
        if (f < de || f >= ate) return null;
        const ent = i > 0 ? prog(f, de, de + 30, EASE.out) : 1;
        const vida = clamp01((f - de) / Math.max(1, ate - de));
        return (
          <AbsoluteFill key={i} style={{transform: `scale(${lerp(1.06, 1, ent) * (1 + vida * 0.025)})`}}>
            <Comp f={f} de={de} ate={ate} />
          </AbsoluteFill>
        );
      })}
      {/* cortina: painel azul da marca com borda ciano atravessa em diagonal; o corte acontece por trás */}
      {CORTES.map((c, i) => {
        const p = prog(f, c - T, c + T, EASE.inOut);
        if (p <= 0 || p >= 1) return null;
        const y = lerp(2300, -2600, p);
        return (
          <div key={i} style={{position: 'absolute', left: -400, top: y, width: 1880, height: 2400, transform: 'rotate(-12deg)', zIndex: 30}}>
            <div style={{position: 'absolute', inset: 0, background: `linear-gradient(180deg, ${C.cyan} 0px, ${C.blue} 26px, ${C.royal} 240px, ${C.royal} 2160px, ${C.blue} 2374px, ${C.cyan} 2400px)`}} />
          </div>
        );
      })}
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
          opacity: 0.035,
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
