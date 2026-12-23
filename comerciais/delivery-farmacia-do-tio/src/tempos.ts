/** Segundos em que cada palavra começa/termina na narração final (public/audio/narracao.mp3).
 *  Tomada B do Everton + 0,2 s de respiro no início + 0,5 s depois de "casa.". */
type P = [palavra: string, ini: number, fim: number];
export const PALAVRAS: P[] = [
  ['Atenção,', 0.28, 0.88], ['Wenceslau', 0.92, 1.48], ['Braz!', 1.52, 1.97],
  ['Está', 2.2, 2.44], ['precisando', 2.56, 2.92], ['de', 3.0, 3.08], ['produtos', 3.2, 3.56], ['de', 3.6, 3.64], ['farmácia?', 3.72, 4.32],
  ['Calma!', 4.59, 5.26], ['Você', 5.43, 5.72], ['não', 5.8, 5.88], ['precisa', 5.96, 6.52], ['nem', 6.56, 6.76], ['sair', 6.84, 7.08], ['do', 7.16, 7.24], ['sofá!', 7.36, 7.71],
  ['É', 8.1, 8.28], ['só', 8.32, 8.44], ['chamar', 8.52, 8.84], ['a', 8.88, 8.92], ['Farmácia', 9.0, 9.4], ['do', 9.48, 9.56], ['Tio', 9.64, 9.8], ['pelo', 9.84, 10.04], ['WhatsApp!', 10.2, 10.62],
  ['Faça', 11.06, 11.32], ['seu', 11.4, 11.56], ['pedido', 11.7, 11.98], ['e', 12.16, 12.2], ['receba', 12.28, 12.68], ['no', 12.76, 12.84], ['conforto', 13.0, 13.48], ['da', 13.56, 13.64], ['sua', 13.72, 13.96], ['casa.', 14.0, 14.37],
  ['Agora', 15.23, 15.62], ['você', 15.66, 15.9], ['já', 15.98, 16.14], ['sabe!', 16.25, 16.47],
  ['Precisou?', 16.72, 17.27], ['Chama', 17.54, 17.9], ['a', 17.94, 17.98], ['Farmácia', 18.14, 18.46], ['do', 18.54, 18.62], ['Tio!', 18.7, 18.97],
  ['Nosso', 19.27, 19.5], ['delivery', 19.78, 20.06], ['facilita', 20.18, 20.7], ['a', 20.74, 20.78], ['sua', 20.82, 21.02], ['vida!', 21.18, 21.37],
];

/** Marcos da história (s). Tudo — câmera, objetos, texto e som — parte daqui. */
export const M = {
  cidadeSobe: 0.0,       // a cidade brota do chão em onda
  letreiro: 0.92,        // WENCESLAU / 1.52 BRAZ!
  mergulhoFarmacia: 1.95,// câmera desce até a farmácia
  produtos: 3.1,         // produtos pulam da porta para o balcão
  corridaCasa: 4.35,     // câmera corre pela estrada até a casa
  sala: 5.4,             // vê a sala: personagem no sofá
  celular: 7.95,         // personagem levanta o celular
  balaoSai: 8.6,         // balão do WhatsApp sai voando pela estrada
  balaoChega: 9.6,       // bate no letreiro da farmácia ("Tio")
  whats: 10.2,           // símbolo do WhatsApp em destaque
  sacola: 11.1,          // produtos na sacola; sacola no baú da motinha
  partida: 11.8,         // a motinha arranca
  chegada: 13.75,        // freia na porta da casa
  campainha: 14.05,      // toca (o botão é a carinha)
  portaAbre: 14.35,
  entrega: 14.75,        // sacola na mão
  subida: 15.1,          // câmera sobe
  sorriso: 16.75,        // visto de cima: a estrada é o sorriso do logo
  troca2D: 17.35,        // o 3D (já chapado, visto de cima) dá lugar ao rosto 2D no mesmo lugar
  logo: 18.14,           // o rosto encolhe até virar o "O"; FARMÁCIA / DO / TIO entram na fala
  assinatura: 19.2,
  fim: 22.8,
};
