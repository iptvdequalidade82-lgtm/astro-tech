import * as THREE from 'three';
import {HEIGHT, WIDTH} from '../config';
import {criarCidade} from './cidade';
import {criarFarmacia} from './farmacia';
import {criarCasa} from './casa';
import {criarMotinha} from './motinha';
import {criarObjetos} from './objetos';
import {criarLetreiro} from './letreiro';
import {camera as moverCamera} from './camera';
import type {Modulo} from './tipos';

export const criarMundo = (canvas: HTMLCanvasElement) => {
  const renderer = new THREE.WebGLRenderer({canvas, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance'});
  renderer.setPixelRatio(1);
  renderer.setSize(WIDTH, HEIGHT, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.NoToneMapping; // o amarelo da marca precisa sair exato
  const cena = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(35, WIDTH / HEIGHT, 0.5, 400);
  cena.add(new THREE.HemisphereLight('#ffffff', '#ffe98a', 1.75));
  const sol = new THREE.DirectionalLight('#fff4dc', 2.1);
  sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048);
  sol.shadow.radius = 5;
  sol.shadow.bias = -0.0006;
  sol.shadow.normalBias = 0.04;
  cena.add(sol, sol.target);
  const modulos: Modulo[] = [criarCidade(), criarFarmacia(), criarCasa(), criarMotinha(), criarObjetos(), criarLetreiro()];
  modulos.forEach((m) => cena.add(m.grupo));
  return {
    atualizar(t: number) {
      modulos.forEach((m) => m.atualizar(t));
      const {alvo, raioSombra} = moverCamera(cam, t);
      // o sol acompanha o alvo, então a sombra fica nítida no close e cobre a cidade no plano aberto
      sol.target.position.copy(alvo);
      sol.position.copy(alvo).add(new THREE.Vector3(-0.55, 1.25, 0.75).multiplyScalar(60));
      const s = sol.shadow.camera;
      s.left = s.bottom = -raioSombra; s.right = s.top = raioSombra; s.near = 1; s.far = 160;
      s.updateProjectionMatrix();
      renderer.render(cena, cam);
    },
    destruir: () => renderer.dispose(),
  };
};
