/**
 * IDEAL FARMA 10 ANOS — peça 2 "Sorteio 30/12" (roteiro do post do Instagram).
 * Narração: ElevenLabs, voz Diego (Confident Announcer), eleven_v4, take A (33,2 s).
 * Marcações em segundos, tiradas do alinhamento palavra a palavra.
 */
export const FPS = 60;
export const f = (sec: number) => Math.round(sec * FPS);

export const T = {
  hora: 0.07, //        "Tá chegando a hora!"
  noDia: 1.52, //       "No dia"
  trinta: 2.0, //       "trinta"
  dezembro: 2.4, //     "de dezembro,"
  ideal: 3.12, //       "a Ideal Farma comemora"
  dez: 4.4, //          "dez"
  anos: 4.8, //         "anos de história,"
  quem: 5.92, //        "e quem pode ganhar"
  presente: 6.92, //    "o presente"
  voce: 7.36, //        "é você!"
  ja: 8.4, //           "Já imaginou começar"
  ano: 9.44, //         "dois mil e vinte e"
  sete: 10.16, //       "sete"
  moto: 10.56, //       "de moto elétrica"
  novinha: 11.44, //    "novinha?"
  facil: 12.36, //      "É muito fácil"
  participar: 13.28, // "participar:"
  cada: 14.04, //       "a cada"
  cinquenta: 14.52, //  "cinquenta reais"
  compras: 15.44, //    "em compras,"
  cupom: 16.44, //      "você ganha um cupom"
  concorrer: 16.8, //   "para concorrer a essa"
  super: 17.96, //      "superpremiação!"
  anote: 19.16, //      "Anote na agenda:"
  trintaDoze: 20.28, // "trinta do doze!"
  venha: 21.44, //      "Venha fazer suas compras"
  idealF: 22.8, //      "na Ideal Farma,"
  participe: 23.64, //  "participe"
  prepare: 24.6, //     "e prepare-se para"
  celebrar: 25.28, //   "celebrar"
  momento: 25.72, //    "esse momento especial"
  gente: 27.04, //      "com a gente!"
  dezAnos: 27.84, //    "Dez anos de história,"
  motivos: 29.24, //    "muitos motivos"
  comemorar: 30.28, //  "para comemorar"
  um: 31.04, //         "e um"
  presentao: 31.44, //  "presentão"
  esperando: 31.84, //  "esperando por você!"
  falaFim: 33.28,
  fim: 35.0,
};

export const DURACAO = f(T.fim);
