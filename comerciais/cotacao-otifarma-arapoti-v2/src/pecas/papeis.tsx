import React from 'react';
import {Img, staticFile} from 'remotion';
import {COR, WHATSAPP} from '../config';
import {seg} from '../lib/tempo';
import {real} from './base';
const TINTA = '#23327A';
/** Letra de médico: garrancho cursivo, sem nome de remédio (não inventamos medicamento). */
const Garrancho: React.FC<{x: number; y: number; s?: number; r?: number; children: string}> = ({x, y, s = 74, r = -1.5, children}) => <text x={x} y={y} fontFamily="Garrancho" fontSize={s} fill={TINTA} stroke={TINTA} strokeWidth={0.9} transform={`rotate(${r} ${x} ${y})`}>{children}</text>;
const Risco: React.FC<{x: number; y: number; k: number; s?: number}> = ({x, y, k, s = 1}) => (k <= 0 ? null : <path d={`M${x} ${y} l${20 * s} ${24 * s} q${16 * s} ${-44 * s} ${50 * s} ${-70 * s}`} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} fill="none" stroke="#17A35B" strokeWidth={13 * s} strokeLinecap="round" strokeLinejoin="round" />);
/** Receita, 678 x 957. `marca(i)` = quanto do visto do item i já foi riscado. */
export const Receita: React.FC<{marca?: (i: number) => number}> = ({marca = () => 0}) => (
  <svg width={678} height={957} viewBox="0 0 678 957" style={{display: 'block'}}>
    <g fontFamily="Arc" fill="#2B4B8C"><text x={48} y={92} fontSize={42} fontWeight={800} style={{fontStretch: '90%'}}>RECEITUÁRIO</text><text x={48} y={124} fontSize={19} fontWeight={500}>Receita médica</text></g>
    <g stroke="#2B4B8C" strokeWidth={5} fill="none"><path d="M588 50v62M557 81h62" strokeWidth={15} opacity={0.85} /><path d="M48 150H630" strokeWidth={3} /></g>
    <g fontFamily="Arc" fontSize={21} fontWeight={500} fill="#5B6A88"><text x={48} y={202}>Paciente:</text><text x={48} y={252}>Uso:</text></g>
    <path d="M146 208H630M100 258H420" stroke="#B8C2D6" strokeWidth={2} />
    <Garrancho x={158} y={200} s={62}>Nome do paciente</Garrancho><Garrancho x={108} y={252} s={56}>uso conforme consulta</Garrancho>
    {[0, 1, 2].map((i) => { const y = 350 + i * 142; return <g key={i}><text x={62} y={y} fontFamily="Letra" fontSize={34} fill={TINTA}>{i + 1})</text><Garrancho x={118} y={y + 4} s={84}>{['conforme orientação', 'segundo item da lista', 'terceiro item anotado'][i]}</Garrancho><Garrancho x={136} y={y + 62} s={64} r={-0.6}>{['seguir o que foi combinado', 'manter até o retorno', 'voltar na data marcada'][i]}</Garrancho><Risco x={548} y={y - 6} k={marca(i)} s={1.25} /></g>; })}
    <path d="M330 838H624" stroke="#7C8AA8" strokeWidth={2} /><text x={350} y={828} fontFamily="Garrancho" fontSize={104} fill={TINTA}>Amsil</text><text x={398} y={866} fontFamily="Arc" fontSize={18} fontWeight={500} fill="#5B6A88">Assinatura e carimbo</text>
    <text x={48} y={866} fontFamily="Arc" fontSize={18} fontWeight={500} fill="#5B6A88">Data ____/____/____</text>
  </svg>
);
export const Lista: React.FC = () => (
  <div style={{width: 560, height: 790, position: 'relative', fontFamily: 'Letra', color: TINTA, background: 'repeating-linear-gradient(transparent 0 76px, #9DB9E0 76px 79px)', backgroundPosition: '0 70px'}}>
    <div style={{position: 'absolute', left: 62, top: 0, bottom: 0, width: 3, background: '#E69A9A'}} />
    {['Farmácia:', 'fralda', 'shampoo', 'algodão', 'protetor solar', 'pasta de dente'].map((l, i) => <div key={l} style={{position: 'absolute', left: 84 + (i ? 26 : 0), top: 84 + i * 79, fontSize: i ? 40 : 44, lineHeight: '60px', whiteSpace: 'nowrap'}}>{i ? '- ' : ''}{l}</div>)}
  </div>
);
export const Zap: React.FC<{s: number; cor?: string}> = ({s, cor = '#25D366'}) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill={cor} style={{display: 'block', flexShrink: 0}}><path d="M17.472 14.382c-.297-.149-1.758-.867-2.030-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.390-1.475-.883-.788-1.480-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.520.149-.174.198-.298.298-.497.099-.198.050-.371-.025-.520-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.500-.669-.510-.173-.008-.371-.010-.570-.010-.198 0-.520.074-.792.372-.272.297-1.040 1.016-1.040 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.200 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.360.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.570-.347m-5.421 7.403h-.004a9.870 9.870 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.860 9.860 0 01-1.510-5.260c.001-5.450 4.436-9.884 9.888-9.884 2.640 0 5.122 1.030 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.450-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.050 0C5.495 0 .160 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.890-5.335 11.893-11.893a11.821 11.821 0 00-3.480-8.413z" /></svg>
);
/** Verso do papel: assinatura da loja. O número sai como carimbo, algarismo por algarismo. */
export const Contato: React.FC<{t: number; numero: number; fim: number}> = ({t, numero, fim}) => {
  const n = WHATSAPP.split('');
  return (
    <div style={{width: 678, height: 957, position: 'relative', fontFamily: 'Arc', textAlign: 'center'}}>
      <Img src={staticFile('img/logo-circulo.png')} style={{position: 'absolute', left: 129, top: 62, width: 420, height: 420}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 528, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16, fontSize: 50, fontWeight: 800, fontStretch: '88%', letterSpacing: '-.01em', color: '#128C4B'}}><Zap s={58} cor="#1FAF5A" />Chame no WhatsApp</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 606, display: 'flex', justifyContent: 'center', fontSize: 87, lineHeight: 1.1, fontWeight: 900, fontStretch: '74%', letterSpacing: '-.015em', color: COR.marinho, whiteSpace: 'pre'}}>
        {n.map((c, i) => { const a = numero + ((fim - numero) * i) / n.length, k = seg(t, a, a + 0.16, 0, 1, 'snapSettle'); return <span key={i} style={{display: 'inline-block', opacity: k > 0 ? 1 : 0, transform: `scale(${1.7 - 0.7 * k})`}}>{c === ' ' ? '\u00a0' : c}</span>; })}
      </div>
      <div style={{position: 'absolute', left: 60, right: 60, top: 742, borderTop: '3px solid #C9D3E4'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 764, fontSize: 37, fontWeight: 700, fontStretch: '88%', color: '#3A4C6E'}}>Mande sua lista ou receita</div>
    </div>
  );
};
/** Folha solta sobre a mesa. */
export const Folha: React.FC<{x: number; y: number; r: number; w: number; de: [number, number]; children: React.ReactNode; tomPapel?: string}> = ({x, y, r, w, de, children, tomPapel}) => { const h = (w * de[1]) / de[0]; return (
  <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `rotate(${r}deg)`, boxShadow: '0 2px 3px rgba(20,10,0,.45), 10px 22px 34px rgba(20,10,0,.42)'}}>
    <Img src={real('papel-plano.jpg')} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />{tomPapel && <div style={{position: 'absolute', inset: 0, background: tomPapel, mixBlendMode: 'multiply'}} />}
    <div style={{position: 'absolute', left: 0, top: 0, width: de[0], height: de[1], transform: `scale(${w / de[0]})`, transformOrigin: '0 0', mixBlendMode: 'multiply'}}>{children}</div>
  </div>); };
export const Mesa: React.FC = () => (<><Folha x={318} y={1040} r={-7} w={470} de={[560, 790]} tomPapel="#FFF6D8"><Lista /></Folha><Folha x={790} y={1120} r={5} w={520} de={[678, 957]}><Receita /></Folha></>);
