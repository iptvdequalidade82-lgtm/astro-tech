import tempos from './tempos.json';

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;

export const COR = {
  vermelho: '#E1040B',
  vermelhoEscuro: '#B30308',
  claro: '#F7F7F7',
  ouro: '#E8B920',
  amarelo: '#FFCC0A',
  preto: '#171212',
};
export const FONTE = 'Figtree, sans-serif';

/** Número da bio do Instagram da farmácia, liberado pelo cliente em 23/12/2026. `null` tira o número do vídeo inteiro. */
export const WHATSAPP: string | null = '(43) 99937-1888';

/**
 * Frame em que a palavra começa (ou termina, com `fim`) na narração.
 * `n` escolhe a ocorrência quando a palavra se repete (1 = primeira).
 * Trocar a locução e rodar scripts/tempos.py refaz todos os tempos.
 */
export const T = (palavra: string, n = 1, fim = false): number => {
  const p = tempos.palavras.filter((w) => w.t === palavra)[n - 1];
  if (!p) throw new Error(`Palavra fora da narração: ${palavra} (${n})`);
  return Math.round((fim ? p.fim : p.ini) * FPS);
};

/** Início de cada cena, em frames absolutos do vídeo. */
export const CENA = {
  c1: 0,
  c2: T('Calma') - 1,
  c3: T('É') - 2,
  c4: T('receba') - 2,
  c5: T('Agora') - 2,
  /** Cartão final: entra em "Chama a Multifarma!". */
  fim: T('Chama') - 2,
};
export const DURATION = T('vida', 1, true) + 36;
