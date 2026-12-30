export const FPS = 30, WIDTH = 1080, HEIGHT = 1920;
export const s = (t: number) => Math.round(t * FPS);
/** WhatsApp da loja: bio do @farmaciadorodrigo (captura de 12/2026) e site antigo da mesma loja, drogamaisibaiti.com.br (Rua Paraná, 191, Ibaiti). null mostra só o Instagram. */
export const WHATSAPP: string | null = '(43) 99126-4703';
export const INSTAGRAM = '@farmaciadorodrigo';
export const N0 = 0.35;
/** Início de cada palavra na narração (s), medido no áudio final. */
const V = {
  quando: 0, receita: 0.32, tem: 0.8, tres: 1.04, ou: 1.36, quatro: 1.52, medic: 1.92, e1: 2.72, total: 3.04, da: 3.36, compra: 3.6, que: 3.92, faz: 4.08, dif: 4.4, no: 4.8, bolso: 5.0,
  aqui: 5.72, saud: 6.2, prime: 7.0, a1: 7.52, farmacia: 7.6, rodrigo: 8.0, em1: 8.4, ibaiti: 8.56, voce: 9.36, pode: 9.6, consultar: 9.76, esse: 10.24, valor: 10.4, sem: 10.88, sair: 11.04, casa: 11.6,
  mande: 12.08, sua: 12.48, lista: 12.72, pelo: 13.04, whats: 13.2, a2: 13.84, equipe: 14.0, verifica: 14.32, o: 14.8, que2: 14.88, esta: 15.04, disp: 15.2, passa: 15.92, os: 16.24, precos: 16.4, e2: 16.72, combina: 16.96, a3: 17.36, entrega: 17.52, com: 17.92, voce2: 18.16,
  esta2: 18.88, com2: 19.2, a4: 19.36, receita2: 19.44, em2: 19.84, maos: 20.0, mande2: 20.48, uma: 20.88, foto: 21.04, e3: 21.28, peca: 21.44, sua2: 21.84, cotacao: 22.08, fim: 22.85,
};
export type Palavra = keyof typeof V;
export const P = Object.fromEntries(Object.entries(V).map(([k, v]) => [k, v + N0])) as Record<Palavra, number>;
/** Planos: quadro em que cada um começa. O último número é a duração total. */
export const PLANOS = {s1: 0, s2: s(P.e1 - 0.02), s3: s(P.aqui - 0.12), s4: s(P.voce - 0.04), s6: s(P.esta2 - 0.12), s7: s(P.foto + 0.3), fim: s(24.9)};
export const DURATION = PLANOS.fim;
export const C = {vermelho: '#C4060A', ouro: '#FFC83D', tinta: '#2A0204', verde: '#1FAF54'};
