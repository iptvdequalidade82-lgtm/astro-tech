import React from 'react';
import {useCurrentFrame} from 'remotion';
import {DUR, FPS, T} from './config';
import {seg} from './lib/tempo';
/** Cada bloco: linhas de palavras; *palavra* recebe destaque. Os tempos vêm da narração, em ordem. */
type B = {ls: string[]; de: [string, number]; ate: number; cor: 'casa' | 'loja'; tam?: number};
import tempos from './tempos.json';
const N = (s: string) => s.replace(/[^\p{L}]/gu, '').toLowerCase();
const BL: B[] = [
  {ls: ['Vai pegar', 'a *chave*'], de: ['Vai', 1], ate: T('só') - 0.03, cor: 'casa', tam: 142},
  {ls: ['só pra ir', 'à *farmácia?*'], de: ['só', 1], ate: T('Pegue') - 0.03, cor: 'casa', tam: 132},
  {ls: ['Pegue o *celular*', 'primeiro!'], de: ['Pegue', 1], ate: T('Na') - 0.12, cor: 'casa', tam: 116},
  {ls: ['você consulta', 'os *preços*'], de: ['você', 1], ate: T('e') - 0.03, cor: 'loja'},
  {ls: ['e combina', 'a *entrega*'], de: ['e', 1], ate: T('na', 2) - 0.03, cor: 'loja'},
  {ls: ['na *mesma*', '*conversa.*'], de: ['na', 2], ate: T('Basta') - 0.03, cor: 'loja'},
  {ls: ['Basta mandar', 'sua *lista*'], de: ['Basta', 1], ate: T('pelo') - 0.03, cor: 'loja'},
  {ls: ['pelo', '*WhatsApp.*'], de: ['pelo', 1], ate: 11.66, cor: 'loja'},
  {ls: ['Nossa equipe', '*confere* os itens'], de: ['Nossa', 1], ate: T('e', 2) - 0.02, cor: 'loja', tam: 106},
  {ls: ['e te passa', 'o *valor.*'], de: ['e', 2], ate: 14.32, cor: 'loja'},
  {ls: ['Se quiser receber', 'em *casa,*'], de: ['Se', 1], ate: T('é') - 0.02, cor: 'casa', tam: 106},
  {ls: ['é só *confirmar*', 'o pedido'], de: ['é', 1], ate: T('e', 3) - 0.02, cor: 'casa', tam: 112},
  {ls: ['e informar', 'seu *endereço.*'], de: ['e', 3], ate: T('Chame') - 0.03, cor: 'casa'},
  {ls: ['Chame a', '*Ultra Popular*'], de: ['Chame', 1], ate: T('no') - 0.02, cor: 'casa', tam: 118},
  {ls: ['no *WhatsApp* que', 'aparece na tela!'], de: ['no', 1], ate: DUR + 1, cor: 'casa', tam: 104},
];
export const Falas: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return <>{BL.map((b, bi) => {
    if (t < T(...b.de) - 0.12 || t > b.ate - 0.05) return null;
    let i = tempos.palavras.findIndex((w) => N(w.t) === N(b.de[0]) && w.ini === T(...b.de));
    const sai = seg(t, b.ate - 0.17, b.ate - 0.06, 0, 1, 'accelExit'), casa = b.cor === 'casa', tam = b.tam ?? 124;
    let forte = false;
    return <div key={bi} style={{position: 'absolute', left: 60, right: 60, top: 236, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontStyle: 'italic', fontSize: tam, lineHeight: 1.04, letterSpacing: '-0.035em', opacity: 1 - sai, transform: `translateY(${-50 * sai}px)`}}>
      {b.ls.map((l, li) => <div key={li} style={{whiteSpace: 'nowrap'}}>{l.split(' ').map((p, k) => {
        const abre = p.startsWith('*'); if (abre) forte = true; const f = forte; if (p.endsWith('*')) forte = false;
        const w = tempos.palavras[i++], a = seg(t, w.ini - 0.1, w.ini + 0.22, 0, 1, f ? 'popOver' : 'softLand'), o = seg(t, w.ini - 0.1, w.ini, 0, 1, 'softInOut');
        const cor = f ? (casa ? '#FFD21A' : '#D3101A') : casa ? '#FFFFFF' : '#3A0A0C';
        return <span key={k} style={{display: 'inline-block', marginRight: '0.24em', color: cor, opacity: o, transform: `translateY(${(1 - a) * 70}px) scale(${f ? 0.7 + 0.3 * a : 1})`, transformOrigin: '50% 90%', textShadow: casa ? '0 5px 22px rgba(80,0,4,.55), 0 2px 4px rgba(80,0,4,.5)' : '0 2px 14px rgba(255,214,40,.7)'}}>{p.replace(/\*/g, '')}</span>;
      })}</div>)}
    </div>;
  })}</>;
};
