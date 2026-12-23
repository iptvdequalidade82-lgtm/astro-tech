import * as THREE from 'three';

/** GEOGRAFIA. Plano XZ, y para cima. Vista de cima com -Z no alto da tela, a cidade é a carinha do "O" do logo:
 *  anel = contorno do rosto, dois lagos = olhos, estrada da entrega = boca (farmácia no canto esquerdo, casa no direito).
 *  1 unidade ≈ 1 metro de brinquedo; a motinha tem ~2,4 de comprimento e as casas ~4 de altura. */
export const ROSTO = {rx: 31, rz: 28.5, tubo: 2.2};
export const OLHOS = [{x: -4.7, z: -10.2, rx: 2.4, rz: 3.6}, {x: 6.8, z: -9, rx: 2.4, rz: 3.6}];

/** Boca: do canto esquerdo ao direito, fundo em z≈11. */
export const BOCA = new THREE.CatmullRomCurve3(
  [[-22.5, -0.8], [-17, 4.6], [-9, 9.2], [0, 11], [9, 10], [17, 6], [22.8, 1.2]].map(([x, z]) => new THREE.Vector3(x, 0, z)),
  false, 'centripetal');
BOCA.arcLengthDivisions = 400;
export const LARGURA_ESTRADA = 3;

/** u 0→1 = farmácia → casa. Devolve posição no chão e o ângulo (rotation.y) de quem anda para a frente em +X local. */
export const naRota = (u: number) => {
  const c = Math.min(1, Math.max(0, u));
  const pos = BOCA.getPointAt(c);
  const tan = BOCA.getTangentAt(c);
  return {pos, tan, angulo: Math.atan2(-tan.z, tan.x)};
};

/** Farmácia e casa: as fachadas olham para +Z (para a câmera). Porta no centro da fachada. */
export const FARMACIA = new THREE.Vector3(-22.5, 0, -6);
export const CASA = new THREE.Vector3(22.5, 0, -5);
