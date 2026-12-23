import * as THREE from 'three';
import {COR} from '../config';
/** Luz própria só nas faces verticais: sem ela, parede branca e rosto saem bege com o rebatido do chão amarelo. */
const acender = (m: THREE.MeshStandardMaterial, brilho: number) => {
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(0.92, 1.0, 1.22) * ${brilho.toFixed(3)} * (1.0 - 0.85 * max(0.0, inverseTransformDirection(normal, viewMatrix).y));`);
  };
  m.customProgramCacheKey = () => 'brilho' + brilho;
  return m;
};
/** Massinha fosca. Reaproveite por cor em vez de criar material novo. */
const cache = new Map<string, THREE.MeshStandardMaterial>();
export const mat = (cor: string, rugosidade = 0.62) => {
  const k = cor + rugosidade;
  if (!cache.has(k)) cache.set(k, acender(new THREE.MeshStandardMaterial({color: cor, roughness: rugosidade, metalness: 0}), 0.2));
  return cache.get(k)!;
};
/** Massinha com cor por vértice (um prédio inteiro fundido numa malha só). `brilho` maior nos interiores. */
const porVertice = new Map<number, THREE.MeshStandardMaterial>();
export const matVertice = (brilho = 0.2) => {
  if (!porVertice.has(brilho)) porVertice.set(brilho, acender(new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.62, metalness: 0}), brilho));
  return porVertice.get(brilho)!;
};

/** 0 = iluminado; 1 = cor de marca pura no pixel (sem luz nem sombra), para o fim visto de cima. */
export const CHAPA = {value: 0};
/** Chão e formas do rosto: começam com a cor `de` e viram `ate`, pintadas em onda pelo atributo `fase` (0..1). */
export const matChao = (de: string, ate: string) => {
  const m = new THREE.MeshLambertMaterial({color: de});
  const pinta = {value: 0};
  const alvo = new THREE.Color(ate), bruto = {value: new THREE.Color().setStyle(ate, THREE.LinearSRGBColorSpace)};
  m.onBeforeCompile = (s) => {
    s.uniforms.uChapa = CHAPA; s.uniforms.uPinta = pinta; s.uniforms.uAlvo = {value: alvo}; s.uniforms.uBruto = bruto;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float fase; varying float vFase;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvFase = fase;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uChapa, uPinta; uniform vec3 uAlvo, uBruto; varying float vFase;')
      .replace('#include <color_fragment>', 'diffuseColor.rgb = mix(diffuseColor.rgb, uAlvo, smoothstep(0.0, 0.12, uPinta * 1.12 - vFase));')
      .replace('#include <dithering_fragment>', 'gl_FragColor.rgb = mix(gl_FragColor.rgb, uBruto, uChapa);');
  };
  return Object.assign(m, {pinta});
};
export const TINTA = {...COR, creme: '#FFF9DC', azulClaro: '#5FA8F0', ceu: '#BFE3FF', grama: '#8ED16F', folha: '#55B35A', madeira: '#C98A4B', laranja: '#FF8A3D', rosa: '#FF8FA3', cinza: '#DCE3EC', pele: '#F2B98A',
  parede: '#F6F1E2', agua: '#7CC4F5', lima: '#C9DC4E', coral: '#F4694F', vidro: '#9BD0F7', sol: '#FFD21A', terra: '#8A5A34'};
export const sombra = <T extends THREE.Object3D>(o: T, recebe = true) => {
  o.traverse((m) => {if ((m as THREE.Mesh).isMesh) {m.castShadow = true; m.receiveShadow = recebe;}});
  return o;
};
