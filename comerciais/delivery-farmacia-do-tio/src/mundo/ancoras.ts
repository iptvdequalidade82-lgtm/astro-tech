import * as THREE from 'three';
const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
/** Pontos que mais de um módulo usa. Quem constrói o prédio respeita; quem anima se apoia neles. */
export const A = {
  // Farmácia: x -27..-18, fundo z=-8.5, fachada z=-3.5, corpo 4,6 de altura
  farmaciaPorta: v(-23.6, 0, -3.5),      // vão de 2,2 × 3
  farmaciaLetreiro: v(-22.5, 5.9, -3.3), // centro da placa redonda (logo), raio 2,1, acima da marquise
  sacola: v(-20.1, 0, -2.6),             // sacola aberta na calçada, ao lado da porta
  // Casa: x 18..27, fundo z=-7.5, fachada z=-2.5, corpo 5 de altura + telhado
  sala: {x0: 18.5, x1: 23.3, z0: -7.2, z1: -2.5, piso: 0.3}, // parede da frente ABERTA (casa de boneca)
  sofa: v(20.8, 0.3, -5),                // centro do sofá no piso; olha para +Z; assento a 0,9 do piso, 3 de largura
  casaPorta: v(25.1, 0, -2.5),           // vão de 1,8 × 3; dobradiça no lado direito (x maior), abre para dentro
  campainha: v(23.75, 1.8, -2.4),        // botão redondo = carinha do logo, raio 0,28
};
/** Motinha: estacionada em u=0.03 em frente à farmácia, para em u=0.965 em frente à casa. */
export const U_SAIDA = 0.03;
export const U_CHEGADA = 0.965;
