import React, {useEffect, useMemo, useState} from 'react';
import {AbsoluteFill, Img, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {COLORS, FONT_DISPLAY, HEIGHT, WIDTH} from '../config';
import {EASE, lerp, pop, prog, settle, tw} from '../lib/motion';

/**
 * CENA 04 — Delivery em 3D real (Three.js).
 * Um único plano contínuo: câmera acompanha a moto em 3/4 → sobe em grua →
 * vista de mapa com a rota sendo desenhada → mergulha no pino de destino,
 * que fica verde e entrega o "ponto" para a cena de confirmação.
 */

const T = {
  rideEnd: 288,
  crane: [118, 196] as const,
  routeDraw: [128, 182] as const,
  pinDrop: 168,
  arrive: 280,
  dive: [282, 318] as const,
};

/* ---------- rota com cantos arredondados ---------- */
const buildRoute = () => {
  const P = [
    new THREE.Vector3(-3, 0, 15),
    new THREE.Vector3(-3, 0, 3),
    new THREE.Vector3(3, 0, 3),
    new THREE.Vector3(3, 0, -7.2),
  ];
  const r = 1.6;
  const path = new THREE.CurvePath<THREE.Vector3>();
  let cur = P[0].clone();
  for (let i = 1; i < P.length - 1; i++) {
    const a = P[i - 1];
    const b = P[i];
    const c = P[i + 1];
    const d1 = b.clone().sub(a).normalize();
    const d2 = c.clone().sub(b).normalize();
    const p1 = b.clone().sub(d1.clone().multiplyScalar(r));
    const p2 = b.clone().add(d2.clone().multiplyScalar(r));
    path.add(new THREE.LineCurve3(cur, p1));
    path.add(new THREE.QuadraticBezierCurve3(p1, b, p2));
    cur = p2;
  }
  path.add(new THREE.LineCurve3(cur, P[P.length - 1]));
  return path;
};

const DEST = new THREE.Vector3(3, 0, -7.2);
const START = new THREE.Vector3(-3, 0, 15);
const PIN = new THREE.Vector3(4.15, 0, -7.2);

/* ---------- cidade ---------- */
const ROADS = [-9, -3, 3, 9];
const rand = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const City: React.FC = () => {
  const blocks = useMemo(() => {
    const out: {x: number; z: number; w: number; d: number; h: number; c: string}[] = [];
    let k = 0;
    for (let bx = -12; bx <= 12; bx += 6) {
      for (let bz = -18; bz <= 18; bz += 6) {
        // cada quarteirão (4x4) recebe 2–4 prédios baixos
        const n = 2 + Math.floor(rand(k++) * 3);
        for (let j = 0; j < n; j++) {
          const w = 1.2 + rand(k++) * 1.3;
          const d = 1.2 + rand(k++) * 1.3;
          const x = bx + (rand(k++) - 0.5) * (4 - w) * 0.9;
          const z = bz + (rand(k++) - 0.5) * (4 - d) * 0.9;
          const h = 0.5 + rand(k++) * 1.6;
          const tint = rand(k++);
          const c = tint > 0.86 ? '#CFE7D7' : tint > 0.7 ? '#F3F5F2' : '#FFFFFF';
          out.push({x, z, w, d, h, c});
        }
      }
    }
    return out.filter(
      (b) =>
        !(Math.abs(b.x - 5.2) < 1.9 && Math.abs(b.z + 7.2) < 1.6) && // casa de destino
        !(b.x > -2.2 && b.x < 2.2 && b.z > 8 && b.z < 17 && b.h > 0.9) // libera o primeiro plano da câmera
    ); // abre espaço para a casa de destino
  }, []);

  const trees = useMemo(() => {
    const t: {x: number; z: number; s: number}[] = [];
    let k = 900;
    for (const rx of ROADS) {
      for (let z = -18; z <= 18; z += 2.4) {
        if (rand(k++) > 0.55) t.push({x: rx + (rand(k++) > 0.5 ? 1.35 : -1.35), z: z + rand(k++), s: 0.25 + rand(k++) * 0.15});
      }
    }
    return t.filter((p) => !ROADS.some((rz) => Math.abs(p.z - rz) < 1.4));
  }, []);

  return (
    <group>
      {/* chão */}
      <mesh rotation-x={-Math.PI / 2} receiveShadow position={[0, -0.01, 0]}>
        <planeGeometry args={[80, 80]} />
        <meshStandardMaterial color="#E7EEE8" roughness={1} />
      </mesh>
      {/* ruas */}
      {ROADS.map((x) => (
        <mesh key={`vx${x}`} rotation-x={-Math.PI / 2} position={[x, 0, 0]} receiveShadow>
          <planeGeometry args={[2, 80]} />
          <meshStandardMaterial color="#C9D3CC" roughness={1} />
        </mesh>
      ))}
      {ROADS.map((z) => (
        <mesh key={`hz${z}`} rotation-x={-Math.PI / 2} position={[0, 0.002, z]} receiveShadow>
          <planeGeometry args={[80, 2]} />
          <meshStandardMaterial color="#C9D3CC" roughness={1} />
        </mesh>
      ))}
      {/* faixas centrais */}
      {ROADS.flatMap((x) =>
        Array.from({length: 26}, (_, i) => (
          <mesh key={`dx${x}-${i}`} rotation-x={-Math.PI / 2} position={[x, 0.004, -39 + i * 3 + 1.5]}>
            <planeGeometry args={[0.08, 1]} />
            <meshBasicMaterial color="#FFFFFF" />
          </mesh>
        ))
      )}
      {/* calçadas */}
      {blocks.map((b, i) => (
        <mesh key={i} position={[b.x, b.h / 2, b.z]} castShadow receiveShadow>
          <boxGeometry args={[b.w, b.h, b.d]} />
          <meshStandardMaterial color={b.c} roughness={0.85} />
        </mesh>
      ))}
      {trees.map((t, i) => (
        <group key={i} position={[t.x, 0, t.z]}>
          <mesh position={[0, t.s * 1.6, 0]} castShadow>
            <sphereGeometry args={[t.s, 16, 12]} />
            <meshStandardMaterial color={i % 3 ? '#3FA866' : '#2E8E52'} roughness={0.9} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/* ---------- farmácia (origem) e casa (destino) ---------- */
const Pharmacy: React.FC = () => (
  <group position={[-4.7, 0, 13.2]}>
    <mesh position={[0, 0.7, 0]} castShadow receiveShadow>
      <boxGeometry args={[2.2, 1.4, 2.2]} />
      <meshStandardMaterial color="#FFFFFF" roughness={0.7} />
    </mesh>
    <mesh position={[0, 1.42, 0]} castShadow>
      <boxGeometry args={[2.3, 0.08, 2.3]} />
      <meshStandardMaterial color={COLORS.green} roughness={0.6} />
    </mesh>
    {/* faixa verde da fachada */}
    <mesh position={[1.111, 1.05, 0]}>
      <boxGeometry args={[0.02, 0.32, 2.2]} />
      <meshStandardMaterial color={COLORS.green} />
    </mesh>
    {/* cruz no telhado */}
    <group position={[0, 1.5, 0]}>
      <mesh>
        <boxGeometry args={[0.95, 0.1, 0.32]} />
        <meshStandardMaterial color={COLORS.red} emissive={COLORS.red} emissiveIntensity={0.15} />
      </mesh>
      <mesh>
        <boxGeometry args={[0.32, 0.1, 0.95]} />
        <meshStandardMaterial color={COLORS.red} emissive={COLORS.red} emissiveIntensity={0.15} />
      </mesh>
    </group>
  </group>
);

const House: React.FC = () => (
  <group position={[5.75, 0, -7.2]}>
    <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
      <boxGeometry args={[1.5, 0.9, 1.5]} />
      <meshStandardMaterial color="#FFFFFF" roughness={0.7} />
    </mesh>
    <mesh position={[0, 1.15, 0]} rotation-y={Math.PI / 4} castShadow>
      <coneGeometry args={[1.2, 0.6, 4]} />
      <meshStandardMaterial color="#E9ECEA" roughness={0.8} />
    </mesh>
  </group>
);

const Pin: React.FC<{f: number}> = ({f}) => {
  const drop = settle(f, T.pinDrop, 150);
  const bounce = pop(f, T.pinDrop, {damping: 9, stiffness: 180});
  const arrived = prog(f, T.arrive - 4, T.arrive + 14, EASE.out);
  const color = new THREE.Color(COLORS.red).lerp(new THREE.Color('#12B04F'), arrived);
  const ring = prog(f, T.arrive, T.arrive + 40, EASE.out);
  if (f < T.pinDrop - 1) return null;
  const y = lerp(9, 0, drop);
  const sq = 1 + (1 - bounce) * 0.25;
  return (
    <group position={[PIN.x, 0, PIN.z]}>
      <group position={[0, y, 0]} scale={[sq, 2 - sq, sq]}>
        <mesh position={[0, 1.55, 0]} castShadow>
          <sphereGeometry args={[0.5, 32, 24]} />
          <meshStandardMaterial color={color} roughness={0.35} metalness={0.05} />
        </mesh>
        <mesh position={[0, 0.85, 0]} rotation-x={Math.PI} castShadow>
          <coneGeometry args={[0.36, 1.0, 32]} />
          <meshStandardMaterial color={color} roughness={0.35} />
        </mesh>
        <mesh position={[0, 1.55, 0.0]}>
          <sphereGeometry args={[0.2, 24, 16]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.4} />
        </mesh>
      </group>
      {/* anel no chão */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, 0]}>
        <ringGeometry args={[0.55 + ring * 2.2, 0.75 + ring * 2.3, 48]} />
        <meshBasicMaterial color="#12B04F" transparent opacity={(1 - ring) * 0.8 * (f > T.arrive ? 1 : 0)} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.015, 0]}>
        <circleGeometry args={[0.5 * drop, 32]} />
        <meshBasicMaterial color="#000" transparent opacity={0.12 * drop} />
      </mesh>
    </group>
  );
};

/* ---------- moto estilizada ---------- */
const Wheel: React.FC<{z: number; spin: number}> = ({z, spin}) => (
  <group position={[0, 0.3, z]} rotation-x={spin}>
    <mesh rotation-y={Math.PI / 2} castShadow>
      <torusGeometry args={[0.25, 0.065, 16, 40]} />
      <meshStandardMaterial color="#1B1F1D" roughness={0.6} />
    </mesh>
    <mesh rotation-z={Math.PI / 2}>
      <cylinderGeometry args={[0.17, 0.17, 0.06, 28]} />
      <meshStandardMaterial color="#B9C2BD" metalness={0.6} roughness={0.3} />
    </mesh>
    {/* raio para leitura da rotação */}
    <mesh>
      <boxGeometry args={[0.06, 0.4, 0.04]} />
      <meshStandardMaterial color="#8E9993" metalness={0.5} roughness={0.4} />
    </mesh>
  </group>
);

const Moto: React.FC<{f: number}> = ({f}) => {
  const spin = -f * 0.55;
  const lean = Math.sin(f / 9) * 0.015;
  return (
    <group scale={1.15} rotation-z={lean}>
      <Wheel z={-0.58} spin={spin} />
      <Wheel z={0.55} spin={spin} />
      {/* chassi */}
      <mesh position={[0, 0.52, 0]} castShadow>
        <boxGeometry args={[0.3, 0.28, 0.95]} />
        <meshStandardMaterial color={COLORS.red} roughness={0.35} metalness={0.1} />
      </mesh>
      <mesh position={[0, 0.44, -0.38]} rotation-x={0.5} castShadow>
        <boxGeometry args={[0.26, 0.42, 0.18]} />
        <meshStandardMaterial color={COLORS.red} roughness={0.35} />
      </mesh>
      {/* garfo + guidão */}
      <mesh position={[0, 0.62, -0.58]} rotation-x={-0.35}>
        <cylinderGeometry args={[0.035, 0.035, 0.75, 12]} />
        <meshStandardMaterial color="#9AA49E" metalness={0.7} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.98, -0.66]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.03, 0.03, 0.62, 12]} />
        <meshStandardMaterial color="#2A2F2C" />
      </mesh>
      {/* farol */}
      <mesh position={[0, 0.8, -0.72]}>
        <sphereGeometry args={[0.08, 16, 12]} />
        <meshStandardMaterial color="#FFF6D8" emissive="#FFF2C0" emissiveIntensity={0.8} />
      </mesh>
      {/* banco */}
      <mesh position={[0, 0.72, 0.12]} castShadow>
        <boxGeometry args={[0.28, 0.08, 0.55]} />
        <meshStandardMaterial color="#202523" roughness={0.8} />
      </mesh>
      {/* baú de entrega com a cruz */}
      <group position={[0, 1.05, 0.48]}>
        <mesh castShadow>
          <boxGeometry args={[0.6, 0.55, 0.55]} />
          <meshStandardMaterial color={COLORS.green} roughness={0.45} />
        </mesh>
        {[0.301, -0.301].map((x) => (
          <group key={x} position={[x, 0, 0]}>
            <mesh>
              <boxGeometry args={[0.01, 0.3, 0.1]} />
              <meshStandardMaterial color="#FFFFFF" />
            </mesh>
            <mesh>
              <boxGeometry args={[0.01, 0.1, 0.3]} />
              <meshStandardMaterial color="#FFFFFF" />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 0.276, 0]}>
          <boxGeometry args={[0.3, 0.01, 0.1]} />
          <meshStandardMaterial color="#FFFFFF" />
        </mesh>
        <mesh position={[0, 0.276, 0]}>
          <boxGeometry args={[0.1, 0.01, 0.3]} />
          <meshStandardMaterial color="#FFFFFF" />
        </mesh>
      </group>
      {/* piloto */}
      <group position={[0, 0.98, -0.02]} rotation-x={-0.28}>
        <mesh castShadow>
          <capsuleGeometry args={[0.14, 0.3, 8, 16]} />
          <meshStandardMaterial color={COLORS.greenDeep} roughness={0.7} />
        </mesh>
        {/* braços */}
        {[0.2, -0.2].map((x) => (
          <mesh key={x} position={[x, 0.08, -0.26]} rotation-x={1.15} castShadow>
            <capsuleGeometry args={[0.055, 0.34, 6, 10]} />
            <meshStandardMaterial color={COLORS.greenDeep} roughness={0.7} />
          </mesh>
        ))}
        {/* capacete */}
        <mesh position={[0, 0.38, -0.02]} castShadow scale={[0.9, 0.95, 1.08]}>
          <sphereGeometry args={[0.135, 28, 20]} />
          <meshStandardMaterial color={COLORS.red} roughness={0.2} metalness={0.1} />
        </mesh>
        <mesh position={[0, 0.375, -0.1]} rotation-x={0.25}>
          <boxGeometry args={[0.2, 0.075, 0.08]} />
          <meshStandardMaterial color="#101814" roughness={0.1} metalness={0.4} />
        </mesh>
      </group>
      {/* pernas */}
      {[0.17, -0.17].map((x) => (
        <mesh key={x} position={[x, 0.6, -0.12]} rotation-x={1.3} castShadow>
          <capsuleGeometry args={[0.07, 0.36, 6, 10]} />
          <meshStandardMaterial color="#26302B" roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
};

/* ---------- textura da moto (carregada antes do frame ser capturado) ---------- */
const MAP_IN = 118;
const ROUTE = buildRoute();
const motoU = (f: number) => tw(f, MAP_IN, T.rideEnd, 0.3, 0.965, EASE.soft);
const mapCam = (f: number) => {
  const dive = prog(f, T.dive[0], T.dive[1], EASE.inOut);
  const rise = 1 - prog(f, MAP_IN - 10, MAP_IN + 34, EASE.out);
  const mapLook = new THREE.Vector3(lerp(0.2, 1.4, prog(f, 196, 280)), 0, lerp(0.6, -5.0, prog(f, 150, 270, EASE.soft)));
  const mapPos = mapLook.clone().add(new THREE.Vector3(0, 21 + rise * 9, 5.5 + rise * 2));
  const pinLook = PIN.clone().add(new THREE.Vector3(0, 1.55, 0));
  const pinPos = pinLook.clone().add(new THREE.Vector3(0, 5.2, 0.02));
  return {pos: mapPos.clone().lerp(pinPos, dive), look: mapLook.clone().lerp(pinLook, dive), fov: lerp(42, 34, dive), dive};
};
/** Projeta um ponto do mundo 3D na tela (px) com a mesma câmera do mapa — usado para casar o plano 2D com o 3D. */
const projectMap = (f: number, p: THREE.Vector3) => {
  const c = mapCam(f);
  const cam = new THREE.PerspectiveCamera(c.fov, WIDTH / HEIGHT, 0.1, 120);
  cam.position.copy(c.pos);
  cam.up.set(0, 1, 0);
  cam.lookAt(c.look);
  cam.updateMatrixWorld();
  cam.updateProjectionMatrix();
  const v = p.clone().project(cam);
  const dist = cam.position.distanceTo(p);
  const pxPerUnit = HEIGHT / (2 * dist * Math.tan(((c.fov / 2) * Math.PI) / 180));
  return {x: (v.x * 0.5 + 0.5) * WIDTH, y: (-v.y * 0.5 + 0.5) * HEIGHT, k: pxPerUnit};
};
const useMotoTexture = () => {
  const [tex, setTex] = useState<THREE.Texture | null>(null);
  const [handle] = useState(() => delayRender('moto texture'));
  useEffect(() => {
    new THREE.TextureLoader().load(staticFile('flow/moto-topo.png'), (t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      setTex(t);
      continueRender(handle);
    });
  }, [handle]);
  return tex;
};

/* ---------- plano lateral 2D: a moto do Flow atravessa a cidade (parallax) ---------- */
const rnd = (i: number) => {
  const x = Math.sin(i * 91.3 + 17.7) * 43758.5453;
  return x - Math.floor(x);
};
const ROAD_Y = 1390;
const worldX = (f: number) => (f < 40 ? (22 * f * f) / 80 : 22 * (f - 20));

const Building: React.FC<{x: number; w: number; h: number; tone: number; windows: boolean}> = ({x, w, h, tone, windows}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: ROAD_Y - 90 - h,
      width: w,
      height: h,
      borderRadius: '10px 10px 0 0',
      background: `linear-gradient(90deg, hsl(140,12%,${tone}%) 0%, hsl(140,10%,${tone - 4}%) 100%)`,
    }}
  >
    {windows &&
      Array.from({length: Math.floor((h - 60) / 90)}, (_, r) =>
        Array.from({length: Math.max(1, Math.floor((w - 40) / 70))}, (_, c) => (
          <div
            key={`${r}-${c}`}
            style={{position: 'absolute', left: 26 + c * 70, top: 40 + r * 90, width: 38, height: 52, borderRadius: 6, background: 'rgba(0,90,42,0.10)'}}
          />
        ))
      )}
  </div>
);

const SideRide: React.FC<{f: number}> = ({f}) => {
  const wx = worldX(f);
  const exit = prog(f, MAP_IN - 28, MAP_IN + 8, EASE.inOut); // o cenário deita e vira chão do mapa
  const far = useMemo(() => Array.from({length: 18}, (_, i) => ({x: i * 260 + rnd(i) * 80, w: 200 + rnd(i + 50) * 120, h: 380 + rnd(i + 90) * 420})), []);
  const mid = useMemo(() => Array.from({length: 14}, (_, i) => ({x: 700 + i * 430 + rnd(i + 7) * 90, w: 300 + rnd(i + 30) * 120, h: 300 + rnd(i + 60) * 330})), []);
  const trees = useMemo(() => Array.from({length: 22}, (_, i) => ({x: 900 + i * 330 + rnd(i + 3) * 120, r: 60 + rnd(i + 11) * 40})), []);
  const motoIn = settle(f, 0, 70);
  const motoX = lerp(150, 230, motoIn);
  const bob = Math.sin(f / 3.2) * 2.5;
  const tilt = lerp(-3, 0, motoIn) + Math.sin(f / 7) * 0.4;
  // posição da moto no mapa (mesma câmera do 3D), para o plano 2D desembocar exatamente nela
  const tgt = projectMap(Math.max(f, MAP_IN - 28), ROUTE.getPointAt(motoU(MAP_IN + 8)).clone().add(new THREE.Vector3(0, 1.0, 0)));
  const sw = 2.4 * tgt.k; // largura do sprite no mapa (px)
  const mx = lerp(motoX + 323, tgt.x, exit);
  const my = lerp(ROAD_Y + 92 - 300, tgt.y, exit);
  const mw = lerp(646, sw, exit);
  const toTop = prog(f, MAP_IN - 10, MAP_IN + 4);
  if (f > MAP_IN + 10) return null;
  return (
    <>
    <AbsoluteFill
      style={{
        overflow: 'hidden',
        transform: `perspective(1300px) rotateX(${exit * 80}deg) scale(${1 - exit * 0.25})`,
        transformOrigin: `50% ${ROAD_Y}px`,
        opacity: 1 - prog(f, MAP_IN - 12, MAP_IN + 6),
        background: 'linear-gradient(180deg, #F4F8F5 0%, #E6EEE8 60%, #DCE6DF 100%)',
      }}
    >
      {/* sol/luz */}
      <div style={{position: 'absolute', left: 620, top: 520, width: 520, height: 520, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,255,255,0.9), rgba(255,255,255,0) 70%)'}} />
      {/* camada distante */}
      <div style={{position: 'absolute', inset: 0, transform: `translateX(${-wx * 0.18}px)`}}>
        {far.map((b, i) => (
          <div key={i} style={{position: 'absolute', left: b.x, top: ROAD_Y - 90 - b.h, width: b.w, height: b.h, borderRadius: '8px 8px 0 0', background: 'hsl(140,14%,86%)'}} />
        ))}
      </div>
      {/* camada média: farmácia de saída + prédios */}
      <div style={{position: 'absolute', inset: 0, transform: `translateX(${-wx * 0.55}px)`}}>
        {/* farmácia */}
        <div style={{position: 'absolute', left: -60, top: ROAD_Y - 90 - 560, width: 620, height: 560, background: '#FFFFFF', borderRadius: '14px 14px 0 0'}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 150, height: 70, background: COLORS.green}} />
          <div style={{position: 'absolute', left: 60, right: 60, top: 260, bottom: 0, background: 'linear-gradient(180deg, #DDEBE2, #C9DCCF)', borderRadius: '10px 10px 0 0'}} />
          <div
            style={{
              position: 'absolute',
              left: 270,
              top: 30,
              width: 90,
              height: 90,
              background: COLORS.red,
              clipPath: 'polygon(35% 0,65% 0,65% 35%,100% 35%,100% 65%,65% 65%,65% 100%,35% 100%,35% 65%,0 65%,0 35%,35% 35%)',
            }}
          />
        </div>
        {mid.map((b, i) => (
          <Building key={i} x={b.x} w={b.w} h={b.h} tone={i % 3 === 0 ? 93 : 98} windows />
        ))}
      </div>
      {/* calçada + rua */}
      <div style={{position: 'absolute', left: 0, right: 0, top: ROAD_Y - 90, height: 90, background: '#EDF2EE'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: ROAD_Y, height: 300, background: 'linear-gradient(180deg, #C4CEC7, #B6C1BA)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: ROAD_Y + 140, height: 10, transform: `translateX(${-(wx % 180)}px)`, width: 1400}}>
        {Array.from({length: 9}, (_, i) => (
          <div key={i} style={{position: 'absolute', left: i * 180, width: 90, height: 10, borderRadius: 5, background: 'rgba(255,255,255,0.9)'}} />
        ))}
      </div>
      {/* árvores (perto) */}
      <div style={{position: 'absolute', inset: 0, transform: `translateX(${-wx * 0.85}px)`}}>
        {trees.map((tr, i) => (
          <div key={i}>
            <div style={{position: 'absolute', left: tr.x - 6, top: ROAD_Y - 90 - 70, width: 12, height: 80, background: '#7C8F82', borderRadius: 4}} />
            <div style={{position: 'absolute', left: tr.x - tr.r, top: ROAD_Y - 90 - 70 - tr.r * 1.7, width: tr.r * 2, height: tr.r * 2, borderRadius: '50%', background: i % 2 ? '#3FA866' : '#2E8E52'}} />
          </div>
        ))}
      </div>
      {/* linhas de velocidade */}
      {[0, 1, 2, 3].map((i) => {
        const len = 140 + rnd(i) * 120;
        const off = ((f * 38 + i * 260) % 1300) - 200;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: motoX - off,
              top: ROAD_Y - 330 + i * 70,
              width: len,
              height: 5,
              borderRadius: 3,
              background: 'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.85))',
              opacity: prog(f, 30, 50) * 0.8,
            }}
          />
        );
      })}
      {/* sombra */}
      <div style={{position: 'absolute', left: motoX + 40, top: ROAD_Y + 70, width: 560, height: 46, borderRadius: '50%', background: 'radial-gradient(ellipse at center, rgba(0,30,12,0.28), rgba(0,30,12,0) 70%)', filter: 'blur(6px)', opacity: 1 - exit}} />
    </AbsoluteFill>
    {/* moto: fica de pé enquanto o cenário deita, viaja até sua posição no mapa e vira a vista de cima */}
    <div
      style={{
        position: 'absolute',
        left: mx - mw / 2,
        top: my - (mw * 600) / 646 / 2,
        width: mw,
        height: (mw * 600) / 646,
        transform: `translateY(${bob * (1 - exit)}px) rotate(${tilt * (1 - exit)}deg)`,
        transformOrigin: '70% 95%',
      }}
    >
      <Img src={staticFile('flow/moto.png')} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 1 - toTop}} />
      <Img src={staticFile('flow/moto-topo.png')} style={{position: 'absolute', left: '5%', top: -((mw * 582) / 525 - (mw * 600) / 646) / 2, width: '90%', height: (mw * 0.9 * 582) / 525, opacity: toTop}} />
    </div>
    </>
  );
};

/* ---------- câmera + cena ---------- */
const World: React.FC<{f: number}> = ({f}) => {
  const route = useMemo(buildRoute, []);
  const {camera} = useThree();

  const u = motoU(f);
  const pos = route.getPointAt(Math.min(0.9999, u));
  const tan = route.getTangentAt(Math.min(0.9999, u));
  void tan;
  const tex = useMotoTexture();

  // rota desenhada (tubo) com drawRange progressivo
  const tube = useMemo(() => new THREE.TubeGeometry(route as unknown as THREE.Curve<THREE.Vector3>, 400, 0.13, 10, false), [route]);
  const draw = f < MAP_IN ? 0 : u; // a rota se desenha atrás da moto (reage ao movimento)
  const tubeFull = useMemo(() => new THREE.TubeGeometry(route as unknown as THREE.Curve<THREE.Vector3>, 400, 0.09, 8, false), [route]);
  const idxCount = tube.index ? tube.index.count : 0;
  tube.setDrawRange(0, Math.floor((idxCount / 6) * draw) * 6);

  // --- câmera compartilhada com o plano 2D (mapCam) ---
  const mc = mapCam(f);
  const dive = mc.dive;
  const cPos = mc.pos;
  const cLook = mc.look;
  camera.position.copy(cPos);
  camera.up.set(0, 1, 0);
  camera.lookAt(cLook);
  (camera as THREE.PerspectiveCamera).fov = mc.fov;
  camera.updateProjectionMatrix();

  return (
    <>
      <color attach="background" args={['#E7EEE8']} />
      <fog attach="fog" args={['#E7EEE8', 22, 48]} />
      <hemisphereLight args={['#FFFFFF', '#CFE3D5', 0.85]} />
      <directionalLight
        position={[8, 16, 6]}
        intensity={1.5}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-22}
        shadow-camera-right={22}
        shadow-camera-top={22}
        shadow-camera-bottom={-22}
        shadow-bias={-0.0006}
      />
      <City />
      <Pharmacy />
      <House />
      {/* rota */}
      {/* rota completa, discreta, e o trecho já percorrido em verde forte */}
      <mesh geometry={tubeFull} position={[0, 0.025, 0]}>
        <meshBasicMaterial color="#14A851" transparent opacity={0.22 * prog(f, MAP_IN, MAP_IN + 30)} depthWrite={false} />
      </mesh>
      <mesh geometry={tube} position={[0, 0.03, 0]}>
        <meshStandardMaterial color="#14A851" emissive="#0B8A3E" emissiveIntensity={0.35} roughness={0.5} />
      </mesh>
      {/* origem: disco verde no início da rota */}
      <mesh rotation-x={-Math.PI / 2} position={[START.x, 0.03, START.z]}>
        <circleGeometry args={[0.45, 32]} />
        <meshBasicMaterial color={COLORS.green} />
      </mesh>
      <Pin f={f} />
      {/* moto do Flow como sprite (sempre de frente para a câmera), estilo app de delivery */}
      {tex && (
        <group position={[pos.x, 0, pos.z]}>
          <mesh rotation-x={-Math.PI / 2} position={[0, 0.04, 0]}>
            <circleGeometry args={[0.75, 32]} />
            <meshBasicMaterial color="#000" transparent opacity={0.14 * (1 - dive)} depthWrite={false} />
          </mesh>
          <sprite position={[0, 1.0 + Math.abs(Math.sin(f / 5)) * 0.06, 0]} scale={[2.4, 2.4 * (582 / 525), 1]} renderOrder={10}>
            <spriteMaterial map={tex} transparent depthTest={false} opacity={(f >= MAP_IN + 8 ? 1 : 0) * (1 - prog(f, T.dive[0], T.dive[0] + 14))} />
          </sprite>
        </group>
      )}
    </>
  );
};

export const S4Delivery: React.FC = () => {
  const f = useCurrentFrame();
  const enter = tw(f, 0, 20, 1100, 0, EASE.out);
  const blurIn = 1 - prog(f, 0, 16);

  // texto cinético por cima do 3D
  const l1 = prog(f, 20, 46, EASE.snap);
  const l1out = prog(f, MAP_IN - 14, MAP_IN + 2, EASE.in);
  const l2 = prog(f, T.pinDrop + 6, T.pinDrop + 32, EASE.snap);
  const l2out = prog(f, T.dive[0] - 6, T.dive[0] + 12, EASE.in);

  const Title: React.FC<{txt: string; p: number; o: number; color: string}> = ({txt, p, o, color}) => (
    <div style={{position: 'absolute', top: 250, left: 0, right: 0, textAlign: 'center', overflow: 'hidden', height: 150}}>
      <div
        style={{
          fontFamily: FONT_DISPLAY,
          fontWeight: 800,
                    fontSize: 116,
          letterSpacing: -4,
          lineHeight: '150px',
          color,
          transform: `translateY(${(1 - p) * 110 - o * 110}%)`,
        }}
      >
        {txt}
      </div>
    </div>
  );

  return (
    <AbsoluteFill style={{background: '#E7EEE8', transform: `translateX(${enter}px)`}}>
      {f >= MAP_IN - 16 && (
      <AbsoluteFill style={{opacity: prog(f, MAP_IN - 20, MAP_IN + 2), transform: 'none'}}>
        <ThreeCanvas
          width={WIDTH}
          height={HEIGHT}
          shadows
          camera={{fov: 38, near: 0.1, far: 120, position: [6, 3, 16]}}
          gl={{antialias: true, preserveDrawingBuffer: true}}
          dpr={1}
        >
          <World f={f} />
        </ThreeCanvas>
      </AbsoluteFill>
      )}
      <AbsoluteFill style={{filter: blurIn > 0.02 ? `blur(${blurIn * 8}px)` : undefined}}>
        <SideRide f={f} />
      </AbsoluteFill>
      {/* véu claro no topo para leitura do título */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 560,
          background: 'linear-gradient(180deg, rgba(231,238,232,0.92) 0%, rgba(231,238,232,0.6) 55%, rgba(231,238,232,0) 100%)',
          opacity: 1 - l2out,
        }}
      />
      <Title txt="A GENTE LEVA" p={l1} o={l1out} color={COLORS.greenInk} />
      <Title txt="ATÉ VOCÊ." p={l2} o={l2out} color={COLORS.green} />
    </AbsoluteFill>
  );
};
