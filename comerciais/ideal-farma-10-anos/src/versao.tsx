import React, {createContext, useContext} from 'react';

/**
 * Versões do comercial (matriz Joaquim Távora e filial Guapirama).
 * Tudo que muda de uma para outra fica aqui: nome da cidade, narração e as marcações
 * (CUES, em segundos) tiradas do alinhamento palavra a palavra da ElevenLabs.
 */
export type Cues = {
  hook: number; premio: number; premioData: number; premio2027: number; premioMoto: number; premioIsso: number;
  dezAnos: number; historia: number; cuidando: number; atendendo: number; construindo: number;
  surpresa: number; surpresaIncrivel: number; participar: number; cinquenta: number; cupom: number;
  concorrer: number; quantoMais: number; maisCupons: number; chances: number; encerramento: number;
  proximoAno: number; fim: number;
};
export type Versao = {
  id: string;
  /** Linhas do nome da cidade na abertura (cada linha em caixa alta). */
  cidade: string[];
  /** Corpo do nome da cidade (px). */
  cidadeFS: number;
  narracao: string;
  cues: Cues;
};

export const JOAQUIM_TAVORA: Versao = {
  id: 'IdealFarma10',
  cidade: ['JOAQUIM', 'TÁVORA'],
  cidadeFS: 250,
  narracao: 'audio/narracao-jt.wav',
  cues: {
    hook: 0, //            "Tá sabendo, Joaquim Távora?"
    premio: 1.8, //        "No dia"
    premioData: 2.32, //   "trinta do doze"
    premio2027: 5.4, //    "dois mil e vinte e sete"
    premioMoto: 6.48, //   "de moto elétrica nova"
    premioIsso: 8.32, //   "É isso mesmo!"
    dezAnos: 9.48, //      "A Ideal Farma está completando dez anos!"
    historia: 12.2, //     "São dez anos fazendo parte da vida de vocês,"
    cuidando: 15.04,
    atendendo: 15.84,
    construindo: 16.72, // "e construindo essa história juntos."
    surpresa: 18.85, //    "E, para celebrar essa data tão especial…"
    surpresaIncrivel: 22.48,
    participar: 23.5,
    cinquenta: 25.0, //    "a cada cinquenta reais em compras,"
    cupom: 26.8, //        "você ganha um cupom"
    concorrer: 27.8, //    "para concorrer a uma moto elétrica novinha!"
    quantoMais: 30.4,
    maisCupons: 31.88,
    chances: 33.04,
    encerramento: 35.5, // "Ideal Farma, dez anos de história com você."
    proximoAno: 38.44, //  "E quem sabe o próximo ano não começa de moto nova?"
    fim: 43.0,
  },
};

export const GUAPIRAMA: Versao = {
  id: 'IdealFarma10-Guapirama',
  cidade: ['GUAPIRAMA'],
  cidadeFS: 172,
  narracao: 'audio/narracao-gu.wav',
  cues: {
    hook: 0,
    premio: 1.66,
    premioData: 2.16,
    premio2027: 5.36,
    premioMoto: 6.48,
    premioIsso: 8.48,
    dezAnos: 9.74,
    historia: 12.75,
    cuidando: 15.68,
    atendendo: 16.56,
    construindo: 17.36,
    surpresa: 19.5,
    surpresaIncrivel: 23.52,
    participar: 24.6,
    cinquenta: 26.24,
    cupom: 28.16,
    concorrer: 29.12,
    quantoMais: 32.05,
    maisCupons: 33.44,
    chances: 34.64,
    encerramento: 36.95,
    proximoAno: 40.2,
    fim: 44.9,
  },
};

export const VERSOES = [JOAQUIM_TAVORA, GUAPIRAMA];

const Ctx = createContext<Versao>(JOAQUIM_TAVORA);
export const VersaoProvider: React.FC<{v: Versao; children: React.ReactNode}> = ({v, children}) => <Ctx.Provider value={v}>{children}</Ctx.Provider>;
export const useVersao = () => useContext(Ctx);
export const useCues = () => useContext(Ctx).cues;
