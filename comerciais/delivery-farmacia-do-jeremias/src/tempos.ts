import {P} from './palavras';
/** Início da n-ésima vez que a palavra aparece na narração. */
export const fala = (w: string, n = 0) => {const a = P.filter(([, p]) => p.replace(/[!?.,]/g, '').toLowerCase() === w.toLowerCase()); if (!a[n]) throw new Error('sem palavra ' + w + n); return a[n][0];};
/** Instantes da ação (s), amarrados à fala. */
export const T = {
  carlopolis: fala('Carlópolis'), rua: fala('Está') - 0.06, freia: fala('Calma') - 0.1, sofa: fala('sair') - 0.04,
  chat: 7.42, msg1: 8.94, dig1: 9.2, msg2: fala('WhatsApp') + 0.02, msg3: fala('pedido') + 0.1,
  moto: 12.24, casa: fala('da') - 0.02, casal: fala('Agora') - 0.08, precisou: fala('Precisou') - 0.03,
  estudio: fala('Chama') - 0.04, final: fala('Nosso') - 0.06, fim: 23.4,
};
