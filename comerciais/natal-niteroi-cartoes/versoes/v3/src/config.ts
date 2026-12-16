import tempos from '../assets/locucao/tempos.json';
export const FPS = 60;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const s = (sec: number) => Math.round(sec * FPS);
export const VOZ_FILE = 'audio/isabela.mp3';
export const N0 = 0.3;
export type Palavra = keyof typeof tempos;
export const W = (p: Palavra) => s(N0 + tempos[p]);
export const FECHA = W('fim') + 6;
export const DURATION = FECHA + s(3.4);
/* Paleta da marca (logo: azul royal, ciano da cápsula, branco). Dourado só como acento de Natal. */
export const C = {
  deep: '#06194A',
  royal: '#0B2E7A',
  blue: '#1F55C9',
  cyan: '#22C4F2',
  ice: '#EAF5FC',
  white: '#FFFFFF',
  gold: '#E9B957',
  goldDeep: '#B9862E',
} as const;
export const SANS = '"Montserrat", sans-serif';
export const BODY = '"Manrope", sans-serif';
/* Bandeiras citadas no roteiro: só o nome, na cor de cada marca (sem logo desenhado). */
export const BANDEIRAS = [
  {nome: 'Alelo', cor: '#00A65A', tinta: '#FFFFFF', key: 'Alelo'},
  {nome: 'Coopercerto', cor: '#12B5E5', tinta: '#FFFFFF', key: 'Coopercerto'},
  {nome: 'Visa Flash', cor: '#F2266F', tinta: '#FFFFFF', key: 'Visa'},
  {nome: 'Green', cor: '#3DB54A', tinta: '#FFFFFF', key: 'Green'},
] as const;
export const INFO = {insta: '@farmacianiteroipg', cidade: 'Presidente Getúlio - SC'};
/* Imagens OFICIAIS dos cartões (frente). Ficam vazias até o cliente/usuário enviar os arquivos
   em public/cartoes/. Enquanto vazias, a cena mostra só o nome da bandeira — nunca um cartão inventado. */
export const CARTOES_REAIS: Partial<Record<'Alelo' | 'Coopercerto' | 'Visa' | 'Green', string>> = {};
