import {P} from './palavras';
export {P};
/** Início da n-ésima vez que a palavra aparece na narração. */
export const fala = (w: string, n = 0) => {const a = P.filter(([, p]) => p.replace(/[!?.,]/g, '').toLowerCase() === w.toLowerCase()); if (!a[n]) throw new Error('sem palavra ' + w + n); return a[n][0];};
/** Instantes da ação, amarrados à fala. */
export const M = {
  bate: 1.36,              // sofá atravessa CARLÓPOLIS!
  freia: fala('Calma') - 0.12, volta: 4.86, pousa: fala('sofá') + 0.02,
  corteCelular: 7.5, abreConversa: fala('chamar'), envia: fala('WhatsApp') + 0.12,
  corteFarmacia: 10.93, caiNoBau: fala('pedido') + 0.05, arranca: 11.98, corteMoto: 12.34,
  corteSala: 14.12, joga: 14.52, pega: 14.98, corteFinal: 17.36, logo: fala('Jeremias', 1), assina: fala('Nosso'),
};
