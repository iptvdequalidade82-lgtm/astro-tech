import type * as THREE from 'three';
/** Todo módulo do mundo é função pura de t (segundos): o mesmo t dá sempre a mesma imagem, em qualquer ordem. */
export interface Modulo {
  grupo: THREE.Object3D;
  atualizar(t: number): void;
}
