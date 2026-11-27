import React, {useMemo} from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {ASSETS, COLORS, FONT_DISPLAY, FONT_UI, HEIGHT, WIDTH} from '../config';
import {EASE, lerp, pop, prog, settle} from '../lib/motion';
import {LogoCard} from '../components/LogoCard';

/**
 * CENA 06 — Assinatura.
 * Três fitas de luz em 3D (Three.js) — verde, branca e vermelha, as cores da marca —
 * espiralam em profundidade e convergem no centro. No encontro: flash, o logo
 * assenta com spring e brilho especular. As fitas viram órbitas sutis atrás da marca,
 * com partículas em profundidade. O CTA nasce como um balão de conversa (digitando…
 * → mensagem), fechando o conceito do WhatsApp.
 */
const HIT = 27;
const LOGO_W = 820;
const LOGO_H = LOGO_W * 0.4;
const LOGO_Y = 780;
const TARGET = new THREE.Vector3(0, ((960 - LOGO_Y) / 1920) * 7.28, 0);

const makeRibbon = (phase: number, dir: number, tilt: number) => {
  const pts: THREE.Vector3[] = [];
  const N = 14;
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const r = lerp(5.2, 0, Math.pow(t, 0.9));
    const a = phase + dir * t * Math.PI * 2.4;
    pts.push(
      new THREE.Vector3(
        TARGET.x + Math.cos(a) * r,
        TARGET.y + Math.sin(a) * r * 0.55 + (1 - t) * tilt,
        lerp(-6, 0, t) + Math.sin(a * 0.7) * r * 0.25
      )
    );
  }
  return new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.5);
};

const Ribbon: React.FC<{f: number; curve: THREE.CatmullRomCurve3; color: string; delay: number; width: number}> = ({
  f,
  curve,
  color,
  delay,
  width,
}) => {
  const core = useMemo(() => new THREE.TubeGeometry(curve, 300, width, 10, false), [curve, width]);
  const glow = useMemo(() => new THREE.TubeGeometry(curve, 300, width * 3.2, 10, false), [curve, width]);
  const head = prog(f, delay, HIT, EASE.inOut);
  const tail = prog(f, delay + 10, HIT + 12, EASE.in);
  const seg = 300 * 10 * 6;
  const s0 = Math.floor((tail * seg) / 60) * 60;
  const s1 = Math.floor((head * seg) / 60) * 60;
  core.setDrawRange(s0, Math.max(0, s1 - s0));
  glow.setDrawRange(s0, Math.max(0, s1 - s0));
  return (
    <>
      <mesh geometry={core}>
        <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>
      <mesh geometry={glow}>
        <meshBasicMaterial color={color} transparent opacity={0.18} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
    </>
  );
};

const Orbits: React.FC<{f: number}> = ({f}) => {
  const o = prog(f, HIT + 4, HIT + 40, EASE.out);
  return (
    <group position={TARGET}>
      {[
        {r: 1.95, rx: 1.3, ry: 0.0, sp: 0.006, c: '#FFFFFF', op: 0.2},
        {r: 2.15, rx: 1.38, ry: 0.35, sp: -0.004, c: '#FF4D57', op: 0.18},
        {r: 2.35, rx: 1.22, ry: -0.3, sp: 0.003, c: '#9FE3B8', op: 0.14},
      ].map((k, i) => (
        <mesh key={i} rotation={[k.rx, k.ry + f * k.sp, f * k.sp * 0.6]} scale={lerp(0.6, 1, o)}>
          <torusGeometry args={[k.r, 0.012, 8, 160]} />
          <meshBasicMaterial color={k.c} transparent opacity={k.op * o} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
};

const Sparks: React.FC<{f: number}> = ({f}) => {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const n = 70;
    const arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const r = (k: number) => {
        const x = Math.sin(i * 91.7 + k * 13.3) * 43758.5;
        return x - Math.floor(x);
      };
      arr[i * 3] = (r(1) - 0.5) * 9;
      arr[i * 3 + 1] = (r(2) - 0.5) * 14;
      arr[i * 3 + 2] = -r(3) * 8;
    }
    g.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    return g;
  }, []);
  const o = prog(f, HIT, HIT + 30);
  return (
    <points geometry={geo} position={[0, f * 0.004, 0]} rotation-y={f * 0.0015}>
      <pointsMaterial color="#DFF7E8" size={0.045} transparent opacity={0.65 * o} sizeAttenuation depthWrite={false} />
    </points>
  );
};

const World: React.FC<{f: number}> = ({f}) => {
  const {camera} = useThree();
  camera.position.set(Math.sin(f / 120) * 0.25, 0, 10);
  camera.lookAt(0, 0, 0);
  const ribbons = useMemo(
    () => [
      {curve: makeRibbon(0.2, 1, 2), color: '#FFFFFF', delay: 0, width: 0.05},
      {curve: makeRibbon(2.3, 1, -2.5), color: COLORS.red, delay: 3, width: 0.06},
      {curve: makeRibbon(4.3, -1, 1.2), color: '#7CF0A6', delay: 6, width: 0.045},
    ],
    []
  );
  return (
    <>
      {ribbons.map((r, i) => (
        <Ribbon key={i} f={f} {...r} />
      ))}
      <Orbits f={f} />
      <Sparks f={f} />
    </>
  );
};

export const S6Logo: React.FC = () => {
  const f = useCurrentFrame();
  const lp = pop(f, HIT, {damping: 11, stiffness: 150});
  const blur = (1 - prog(f, HIT, HIT + 16)) * 26;
  const tilt = (1 - lp) * 34;
  const flash = prog(f, HIT - 3, HIT + 2, EASE.out) * (1 - prog(f, HIT + 2, HIT + 26, EASE.out));
  const shine = prog(f, 58, 94, EASE.inOut);
  const shine2 = prog(f, 196, 226, EASE.inOut);
  const push = 1 + (f / 240) * 0.035;

  // CTA: balão digitando → mensagem
  const bubbleIn = pop(f, 100, {damping: 14, stiffness: 170});
  const typing = f >= 100 && f < 122;
  const expand = settle(f, 120, 150);
  const textIn = prog(f, 126, 146, EASE.out);
  const bubbleW = lerp(150, 790, expand);
  const handle = prog(f, 140, 166, EASE.snap);

  return (
    <AbsoluteFill
      style={{background: `radial-gradient(ellipse 95% 62% at 50% 40%, #12A452 0%, ${COLORS.green} 48%, ${COLORS.greenDeep} 100%)`, overflow: 'hidden'}}
    >
      {/* luzes suaves em profundidade (bokeh) que derivam devagar */}
      {[
        {x: 180, y: 360, r: 260, a: 0.10, sp: 0.35},
        {x: 900, y: 520, r: 340, a: 0.08, sp: -0.25},
        {x: 760, y: 1420, r: 300, a: 0.07, sp: 0.3},
        {x: 240, y: 1320, r: 200, a: 0.09, sp: -0.4},
      ].map((b, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: b.x - b.r + Math.sin(f / 90 + i) * 30,
            top: b.y - b.r + f * b.sp,
            width: b.r * 2,
            height: b.r * 2,
            borderRadius: '50%',
            background: `radial-gradient(circle, rgba(255,255,255,${b.a}) 0%, rgba(255,255,255,0) 70%)`,
          }}
        />
      ))}
      {/* faixa de luz diagonal que atravessa uma vez, no impacto */}
      <AbsoluteFill
        style={{
          background: `linear-gradient(115deg, rgba(255,255,255,0) ${lerp(-40, 140, prog(f, HIT - 4, HIT + 40, EASE.inOut)) - 14}%, rgba(255,255,255,0.12) ${lerp(-40, 140, prog(f, HIT - 4, HIT + 40, EASE.inOut))}%, rgba(255,255,255,0) ${lerp(-40, 140, prog(f, HIT - 4, HIT + 40, EASE.inOut)) + 14}%)`,
        }}
      />
      {/* vinheta + feixe que respira */}
      <AbsoluteFill
        style={{
          background:
            'conic-gradient(from 200deg at 50% 40%, rgba(255,255,255,0) 0deg, rgba(255,255,255,0.10) 20deg, rgba(255,255,255,0) 40deg, rgba(255,255,255,0) 160deg, rgba(255,255,255,0.07) 185deg, rgba(255,255,255,0) 210deg)',
          transform: `rotate(${f * 0.08}deg) scale(1.7)`,
          opacity: prog(f, HIT, HIT + 30),
        }}
      />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 55% at 50% 42%, rgba(0,0,0,0) 55%, rgba(0,25,10,0.28) 100%)'}} />

      {/* 3D: fitas, órbitas, partículas */}
      <AbsoluteFill>
        <ThreeCanvas
          width={WIDTH}
          height={HEIGHT}
          camera={{fov: 40, near: 0.1, far: 100, position: [0, 0, 10]}}
          gl={{antialias: true, alpha: true, preserveDrawingBuffer: true}}
          dpr={1}
          style={{background: 'transparent'}}
        >
          <World f={f} />
        </ThreeCanvas>
      </AbsoluteFill>

      <AbsoluteFill style={{transform: `scale(${push})`}}>
        {/* halo atrás do logo */}
        <div
          style={{
            position: 'absolute',
            left: 540 - 560,
            top: LOGO_Y - 330,
            width: 1120,
            height: 660,
            borderRadius: '50%',
            background: 'radial-gradient(ellipse at center, rgba(255,255,255,0.22), rgba(255,255,255,0) 65%)',
            opacity: prog(f, HIT, HIT + 20),
          }}
        />

        {/* logo em plano 3D */}
        <div style={{position: 'absolute', inset: 0, perspective: 1600}}>
          <div
            style={{
              position: 'absolute',
              left: 540 - LOGO_W / 2,
              top: LOGO_Y - LOGO_H / 2,
              width: LOGO_W,
              height: LOGO_H,
              transform: `rotateX(${tilt}deg) scale(${0.6 + 0.4 * lp})`,
              filter: `blur(${blur}px) drop-shadow(0 14px 22px rgba(0,30,12,0.22))`,
              opacity: Math.min(1, prog(f, HIT - 1, HIT + 6) * 1.3),
            }}
          >
            <LogoCard width={LOGO_W} shine={shine > 0 && shine < 1 ? shine : shine2 > 0 && shine2 < 1 ? shine2 : -1} />
          </div>
        </div>

        {/* CTA — balão de conversa */}
        <div style={{position: 'absolute', top: 1080, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
          <div
            style={{
              position: 'relative',
              width: bubbleW,
              height: 116,
              borderRadius: 40,
              borderBottomLeftRadius: 10,
              background: '#FFFFFF',
              boxShadow: '0 10px 26px rgba(0,30,12,0.2)',
              transform: `translateY(${(1 - bubbleIn) * 90}px) scale(${0.6 + 0.4 * bubbleIn})`,
              transformOrigin: '0% 100%',
              opacity: Math.min(1, bubbleIn * 1.6),
              display: 'flex',
              alignItems: 'center',
              overflow: 'hidden',
            }}
          >
            {typing && (
              <div style={{display: 'flex', gap: 12, margin: '0 auto'}}>
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    style={{
                      width: 18,
                      height: 18,
                      borderRadius: 9,
                      background: COLORS.green,
                      transform: `translateY(${Math.sin((f - i * 5) / 4) * -6}px)`,
                      opacity: 0.5 + 0.5 * Math.max(0, Math.sin((f - i * 5) / 4)),
                    }}
                  />
                ))}
              </div>
            )}
            {!typing && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 22,
                  paddingLeft: 26,
                  whiteSpace: 'nowrap',
                  opacity: textIn,
                  transform: `translateX(${(1 - textIn) * 30}px)`,
                }}
              >
                <div
                  style={{
                    width: 68,
                    height: 68,
                    borderRadius: 34,
                    background: `linear-gradient(145deg, #13B257, ${COLORS.green})`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <svg width="36" height="36" viewBox="0 0 24 24">
                    <path d="M3 20.5l18-8.5L3 3.5l.01 6.6L15 12 3.01 13.9z" fill="#fff" />
                  </svg>
                </div>
                <div style={{fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 40, color: COLORS.greenInk, letterSpacing: -0.6}}>
                  Faça seu pedido pelo <span style={{color: COLORS.green}}>WhatsApp</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* @ */}
        <div style={{position: 'absolute', top: 1236, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
          <div style={{overflow: 'hidden', height: 64, display: 'flex', alignItems: 'center', gap: 16}}>
            <div style={{width: 60 * handle, height: 3, background: 'rgba(255,255,255,0.6)', borderRadius: 2}} />
            <div
              style={{
                fontFamily: FONT_UI,
                fontWeight: 600,
                fontSize: 38,
                lineHeight: '64px',
                color: '#fff',
                letterSpacing: 0.5,
                transform: `translateY(${(1 - handle) * 100}%)`,
              }}
            >
              @multfarma_jac
            </div>
            <div style={{width: 60 * handle, height: 3, background: 'rgba(255,255,255,0.6)', borderRadius: 2}} />
          </div>
        </div>
      </AbsoluteFill>

      {/* flash do encontro das fitas */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 540px ${LOGO_Y}px, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.4) 18%, rgba(255,255,255,0) 50%)`,
          opacity: flash,
        }}
      />
    </AbsoluteFill>
  );
};
