export const FPS = 30, WIDTH = 1080, HEIGHT = 1920;
export const s = (t: number) => Math.round(t * FPS);
/** Nome da loja como sai no vídeo. O texto do Felipe dizia Super Popular; o usuário mandou usar o nome certo, que é o da placa, da logo e da bio. */
export const LOJA = 'Maxi Farma São Marcos';
/** Nome curto, na fala do meio. */
export const LOJA2 = 'Maxi Farma,';
/** WhatsApp da loja (link da bio do Instagram). null mostra só o Instagram. */
export const WHATSAPP: string | null = '(41) 3098-3004';
export const INSTAGRAM = '@maxifarmasaomarcos';
export const N0 = 0.35;
/** Início de cada palavra na narração (s): scripts/alinha.py + respiros de scripts/voz.sh. super/popular = Maxi/Farma, regravado (scripts/troca_nome.py). */
const V = {
  quando: 0.00, receita: 0.42, tem: 0.76, tres: 1.05, ou: 1.47, quatro: 1.55, medic: 1.96, o1: 2.77, importa: 3.07, valor: 3.71, total: 4.26, da: 4.52, compra: 4.69,
  e1: 5.25, super: 5.68, popular: 5.92, sao: 6.28, marcos: 6.46, voce: 6.79, pode: 7.14, econ: 7.37, de1: 8.23, verdade: 8.37,
  envie: 9.49, sua: 9.91, lista: 10.16, pelo: 10.30, whats: 10.48, nossa: 11.22, equipe: 11.53, consulta: 11.83, disp: 12.39, e2: 13.31, prepara: 13.42, sua2: 13.82, cotacao: 13.97, tudo: 14.64, sem: 15.35, precisar: 15.62, sair: 16.10, casa: 16.51,
  encontrou: 17.20, mais: 17.78, barato: 17.98, avise: 18.55, gente: 19.26,
  aqui: 20.02, super2: 20.49, popular2: 20.79, fazemos: 21.14, tudo2: 22.06, para: 22.28, oferecer: 22.44, melhor: 23.13, preco: 23.56, consulte: 24.21, condicoes: 25.00, e3: 25.63, compare: 25.74,
  esta: 26.61, com: 26.91, receita2: 27.12, em: 27.31, maos: 27.54, tire: 28.01, foto: 28.51, e4: 28.80, mande: 28.94, agora: 29.24, pelo2: 29.61, whats2: 29.75, peca: 30.47, sua3: 30.85, cotacao2: 31.11, e5: 31.73, venha: 31.79, econ2: 32.03,
  super3: 32.98, popular3: 33.50, sao3: 34.01, marcos3: 34.23, pesquise: 34.89, compare2: 35.56, e6: 36.40, econ3: 36.57, fim: 37.36,
};
export type Palavra = keyof typeof V;
export const P = Object.fromEntries(Object.entries(V).map(([k, v]) => [k, v + N0])) as Record<Palavra, number>;
export const FIM = 39.0;
/** Planos: quadro em que cada um começa. Os mesmos cortes de INI em blender/cenas.py. */
export const PLANOS = {s1: 0, s2: s(P.o1 - 0.05), s3: s(P.e1 - 0.1), s4: s(P.envie - 0.1), s5b: s(P.nossa - 0.06), s5c: s(P.e2 - 0.04), s5d: s(P.tudo - 0.06), s8: s(P.encontrou - 0.08), s5e: s(P.avise - 0.06), s9: s(P.aqui - 0.1), s10: s(P.consulte - 0.06), s6: s(P.esta - 0.12), s5f: s(P.e4 - 0.02), s7: s(P.peca - 0.05), fim: s(FIM)};
export const DURATION = PLANOS.fim;
export const C = {vermelho: '#D30504', ouro: '#FEDB03', tinta: '#02133F', verde: '#1FAF54'};
