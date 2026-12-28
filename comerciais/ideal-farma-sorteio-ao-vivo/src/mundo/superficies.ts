import * as THREE from 'three';

/**
 * Texturas PBR procedurais, 512x512, sem emenda. Canais: R altura (relevo), G rugosidade, B claridade do albedo, A poças/desgaste.
 * São projetadas por caixa no espaço do objeto, então funcionam em qualquer malha sem depender do UV.
 */
export type Sup = 'plastico' | 'papel' | 'tecido' | 'reboco' | 'calcada' | 'asfalto' | 'couro' | 'carne' | 'madeira' | 'metal' | 'grama' | 'telha' | 'casca';
const N = 512, {floor, min, max, abs, sin, PI, sqrt} = Math;
const h2 = (x: number, y: number, s: number) => { let n = (x * 374761393 + y * 668265263 + s * 1274126177) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
/** Ruído de valor periódico; px,py = células por lado. */
const ru = (u: number, v: number, px: number, py: number, s: number) => {
  const x = u * px, y = v * py, xi = floor(x), yi = floor(y), a = x - xi, b = y - yi, fa = a * a * (3 - 2 * a), fb = b * b * (3 - 2 * b), x0 = xi % px, y0 = yi % py, x1 = (xi + 1) % px, y1 = (yi + 1) % py;
  const p = h2(x0, y0, s), q = h2(x1, y0, s), r = h2(x0, y1, s), t = h2(x1, y1, s); return p + (q - p) * fa + (r - p + (p - q - r + t) * fa) * fb;
};
const fbm = (u: number, v: number, p: number, o: number, s: number, py = p) => { let a = 0.5, r = 0, n = 0; for (let i = 0; i < o; i++) { r += a * ru(u, v, p << i, py << i, s + i); n += a; a *= 0.5; } return r / n; };
/** Distância à semente mais próxima (grãos), 0..1, e id da célula. */
const grao = (u: number, v: number, p: number, s: number) => { const x = u * p, y = v * p, xi = floor(x), yi = floor(y); let d = 9, id = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const cx = (xi + i + p) % p, cy = (yi + j + p) % p, a = xi + i + h2(cx, cy, s) - x, b = yi + j + h2(cx, cy, s + 1) - y, q = a * a + b * b; if (q < d) { d = q; id = h2(cx, cy, s + 2); } } return [min(1, sqrt(d)), id]; };
const passo = (a: number, b: number, x: number) => { const k = min(1, max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };

const RECEITA: Record<Sup, (u: number, v: number) => [number, number, number, number]> = {
  plastico: (u, v) => { const o = fbm(u, v, 28, 2, 1), m = fbm(u, v, 4, 4, 5), r = passo(0.72, 0.78, ru(u, v, 3, 220, 9)) * passo(0.5, 0.7, ru(u, v, 5, 5, 11)); return [0.5 + 0.12 * (o - 0.5) - 0.1 * r, 0.5 + 0.55 * (m - 0.5) + 0.2 * r, 0.5 + 0.05 * (m - 0.5), 0]; },
  papel: (u, v) => { const f = fbm(u, v, 40, 3, 2, 90), m = fbm(u, v, 5, 3, 6); return [0.35 + 0.4 * f + 0.2 * m, 0.45 + 0.35 * (f - 0.5) + 0.3 * (m - 0.5), 0.5 + 0.1 * (f - 0.5) + 0.07 * (m - 0.5), 0]; },
  tecido: (u, v) => { const n = 64, a = sin(u * n * 2 * PI), b = sin(v * n * 2 * PI), t = (floor(u * n * 2) + floor(v * n * 2)) % 2 ? abs(a) : abs(b), m = fbm(u, v, 6, 3, 3); return [0.25 + 0.5 * t, 0.55 + 0.2 * (m - 0.5), 0.44 + 0.08 * t + 0.08 * (m - 0.5), 0]; },
  reboco: (u, v) => { const f = fbm(u, v, 18, 5, 4), m = fbm(u, v, 3, 4, 8); return [f, 0.55 + 0.4 * (f - 0.5), 0.5 + 0.1 * (f - 0.5) + 0.12 * (m - 0.5), 0]; },
  calcada: (u, v) => { const n = 4, l = floor(v * n), x = (u * n + (l % 2) * 0.5) % n, y = v * n, a = x - floor(x), b = y - l, bd = min(min(a, 1 - a), min(b, 1 - b)), j = passo(0.012, 0.045, bd), id = h2(floor(x), l, 3), f = fbm(u, v, 48, 3, 12), m = fbm(u, v, 4, 4, 13); return [j * (0.62 + 0.12 * id + 0.18 * f), 0.5 + 0.35 * (f - 0.5) + (1 - j) * 0.3 - 0.3 * (m - 0.5), 0.5 * (0.52 + 0.48 * j) * (0.88 + 0.2 * id + 0.24 * (f - 0.5) + 0.2 * (m - 0.5)), passo(0.5, 0.66, m) * j]; },
  asfalto: (u, v) => { const [d, id] = grao(u, v, 72, 21), [d2, i2] = grao(u, v, 34, 31), m = fbm(u, v, 3, 5, 14), tr = passo(0.03, 0.0, abs(fbm(u, v, 3, 5, 44) - 0.5)) * passo(0.5, 0.62, ru(u, v, 3, 3, 55)); return [(1 - d) * 0.6 + (1 - d2) * 0.3 - tr * 0.5, 0.55 + 0.3 * (id - 0.5), 0.5 * (0.7 + 0.45 * id * (1 - d) + 0.25 * i2 + 0.35 * (m - 0.5)) * (1 - 0.6 * tr), passo(0.47, 0.62, m)]; },
  couro: (u, v) => { const [d, id] = grao(u, v, 42, 7); return [passo(0.75, 0.25, d) * 0.8, 0.5 + 0.2 * (id - 0.5), 0.44 + 0.1 * (1 - d), 0]; },
  carne: (u, v) => { const f = fbm(u, v, 10, 5, 17), g = fbm(u, v, 5, 4, 23); return [f, 0.42 + 0.8 * (g - 0.5), 0.5 * (0.45 + 1.1 * passo(0.32, 0.68, f)), 0]; },
  madeira: (u, v) => { const w = fbm(u, v, 3, 3, 18), a = 0.5 + 0.5 * sin((u * 14 + w * 3) * 2 * PI), f = fbm(u, v, 90, 2, 19, 6); return [0.4 * a + 0.5 * f, 0.55 + 0.2 * (f - 0.5), 0.36 + 0.1 * a + 0.14 * f, 0]; },
  metal: (u, v) => { const f = fbm(u, v, 3, 2, 25, 200), m = fbm(u, v, 5, 3, 26); return [0.4 + 0.2 * f, 0.5 + 0.5 * (f - 0.5) + 0.35 * (m - 0.5), 0.47 + 0.06 * f, 0]; },
  grama: (u, v) => { const f = fbm(u, v, 64, 3, 27), m = fbm(u, v, 6, 4, 28); return [f, 0.6, 0.5 * (0.6 + 0.5 * f + 0.6 * (m - 0.5) + 0.2), 0]; },
  casca: () => [0.5, 0.5, 0.5, 0],
  telha: (u, v) => { const n = 8, x = u * n, y = v * n, a = x - floor(x), b = y - floor(y), id = h2(floor(x), floor(y), 6), f = fbm(u, v, 40, 3, 7); return [0.5 * sin(a * PI) + 0.4 * (1 - b), 0.55 + 0.2 * (f - 0.5), 0.5 * (0.55 + 0.35 * passo(0, 0.18, b) + 0.22 * id + 0.2 * (f - 0.5)), 0]; },
};
/** repetição por metro, relevo, variação de rugosidade, força do albedo */
const USO: Record<Sup, [number, number, number, number]> = {
  plastico: [0.55, 0.012, 0.32, 1], papel: [0.5, 0.02, 0.3, 1], tecido: [1.1, 0.014, 0.25, 1], reboco: [0.4, 0.05, 0.3, 1], calcada: [0.24, 0.035, 0.6, 1], asfalto: [0.22, 0.045, 0.4, 1],
  couro: [1.3, 0.014, 0.4, 1], carne: [1.1, 0.07, 0.6, 1], madeira: [0.9, 0.012, 0.3, 1], metal: [0.8, 0.003, 0.35, 1], grama: [0.18, 0.08, 0.2, 1], telha: [0.42, 0.1, 0.3, 1], casca: [1, 0, 0, 1],
};
const feitas = new Map<Sup, THREE.DataTexture>();
export const texSup = (s: Sup) => {
  if (!feitas.has(s)) {
    const d = new Uint8Array(N * N * 4), f = RECEITA[s]; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const p = f(x / N, y / N), i = (y * N + x) * 4; for (let c = 0; c < 4; c++) d[i + c] = min(255, max(0, p[c] * 255)); }
    const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; feitas.set(s, t);
  }
  return feitas.get(s)!;
};

/** Materiais fotografados (Poly Haven, CC0): cor + normal.xy e rugosidade. Quando existe, substitui o procedural. */
export const FOTO = new Map<Sup, {cor: THREE.Texture; rel: THREE.Texture; media: number}>();
/** repetição por metro, quanto a cor do material manda (0 = cor da foto), força do relevo, ganho */
const USOF: Partial<Record<Sup, [number, number, number, number]>> = {calcada: [0.3, 0.55, 1.2, 1.5], asfalto: [0.26, 0.35, 1.3, 1.1], grama: [0.2, 0.25, 1.4, 1.5], reboco: [0.33, 1, 1.1, 1], madeira: [0.8, 0.3, 1, 1], telha: [0.33, 0.15, 1.4, 1.15], couro: [0.9, 1, 1, 1], casca: [0.9, 0.1, 1.5, 1]};

// Relevo em peça muito fina pode dar pixel inválido (NaN), que o desfoque espalharia como risco preto: cai para a cor pura do material.
THREE.ShaderChunk.opaque_fragment = `if(any(isnan(outgoingLight))||any(isinf(outgoingLight)))outgoingLight=diffuseColor.rgb*.5;\n${THREE.ShaderChunk.opaque_fragment}`;
/** Reflexo planar: um só alvo, compartilhado por todo piso. */
export const REF = {uRef: {value: null as THREE.Texture | null}, uRefM: {value: new THREE.Matrix4()}, uMolhado: {value: 0}, uAlto: {value: 0}};

/** Liga a superfície a um material padrão ou físico. piso: 0 nenhum, 1 chão (y=0), 2 palco (y=0.3). */
export const vestir = <M extends THREE.MeshStandardMaterial>(m: M, s: Sup, piso = 0, esc = 1): M => {
  const [rep, rel, rug, alb] = USO[s], ft = FOTO.get(s), uf = USOF[s];
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, {uSup: {value: texSup(s)}, uU: {value: new THREE.Vector4(rep * esc, rel / (rep * esc) * 0.5, rug, alb)}}, piso ? REF : {}, ft && uf ? {uCor: {value: ft.cor}, uRel: {value: ft.rel}, uF: {value: new THREE.Vector4(uf[0] * esc, uf[1], uf[2], uf[3])}, uMed: {value: ft.media}} : {});
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOP;varying vec3 vON;varying vec3 vWP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOP=position;vON=normal;vWP=(modelMatrix*vec4(position,1.)).xyz;');
    let f = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vOP;varying vec3 vON;varying vec3 vWP;uniform sampler2D uSup;uniform vec4 uU;
      ${piso ? 'uniform sampler2D uRef;uniform mat4 uRefM;uniform float uMolhado,uAlto;' : ''}
      ${ft ? 'uniform sampler2D uCor,uRel;uniform vec4 uF;uniform float uMed;' : ''}
      vec3 relevo(vec3 p,vec3 n,vec2 dh,float fd){vec3 a=dFdx(p),b=dFdy(p),r1=cross(b,n),r2=cross(n,a);float d=dot(a,r1)*fd;return normalize(abs(d)*n-sign(d)*(dh.x*r1+dh.y*r2));}`)
      .replace('#include <map_fragment>', `#include <map_fragment>
      vec3 aN=abs(vON);vec2 suv=(aN.y>aN.x&&aN.y>aN.z?vOP.xz:(aN.x>aN.z?vOP.zy:vOP.xy))*uU.x;
      vec2 sdx=dFdx(suv),sdy=dFdy(suv);float salto=step(dot(sdx,sdx)+dot(sdy,sdy),.02);sdx*=salto;sdy*=salto;
      vec4 sp=textureGrad(uSup,suv,sdx,sdy);float poca=0.;
      ${ft ? 'vec2 fuv=suv/uU.x*uF.x,fdx=sdx/uU.x*uF.x,fdy=sdy/uU.x*uF.x;vec3 fc=textureGrad(uCor,fuv,fdx,fdy).rgb,fr3=textureGrad(uRel,fuv,fdx,fdy).rgb;diffuseColor.rgb=mix(fc*uF.w,diffuseColor.rgb*clamp(dot(fc,vec3(.2126,.7152,.0722))/uMed,.0,1.8),uF.y)*mix(1.,.82+.36*textureLod(uSup,suv*.13,3.).b,step(.001,uF.x));' : 'diffuseColor.rgb*=mix(1.,sp.b*2.,uU.w);'}
      ${piso === 1 ? 'poca=sp.a*uMolhado;diffuseColor.rgb*=1.-.45*uMolhado-.2*poca;' : ''}`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
      ${ft ? 'roughnessFactor=clamp(fr3.b*mix(1.,roughnessFactor*1.4,.5),.05,1.);' : 'roughnessFactor=clamp(roughnessFactor+(sp.g-.5)*uU.z,.05,1.);'}${piso === 1 ? 'roughnessFactor=mix(roughnessFactor*(1.-.35*uMolhado),.05,poca);' : ''}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      ${ft ? '{vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition),pp=cross(q1,normal),pq=cross(normal,q0);vec3 T=pp*sdx.x+pq*sdy.x,B=pp*sdx.y+pq*sdy.y;float im=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-12));vec2 nx=(fr3.rg*2.-1.)*uF.z*(1.-.92*poca);normal=normalize(T*im*nx.x+B*im*nx.y+normal);}' : ''}
      ${ft ? 'if(false)' : ''}{vec2 dh=vec2(textureGrad(uSup,suv+sdx,sdx,sdy).r,textureGrad(uSup,suv+sdy,sdx,sdy).r)-sp.r;normal=relevo(-vViewPosition,normal,dh*uU.y*(1.-.92*poca),faceDirection);}`);
    if (piso) f = f.replace('#include <opaque_fragment>', `
      if(vON.y>.5){vec4 rp=uRefM*vec4(vWP,1.);vec3 nw=inverseTransformDirection(normal,viewMatrix);float ro=roughnessFactor;vec2 ru=rp.xy/rp.w+nw.xz*vec2(.10,.05)*(ro+.08);
      vec3 rf=textureLod(uRef,ru,ro*5.5).rgb;float fr=.04+.96*pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),${piso === 2 ? '3.' : '4.'});
      float kr=${piso === 2 ? 'uAlto*(.16+.6*fr)' : '(1.-uAlto)*mix(fr*.35*(1.-ro),(.24+.76*fr)*mix(.6,1.,poca),uMolhado)'};outgoingLight=mix(outgoingLight,rf,clamp(kr,0.,.92));}
      #include <opaque_fragment>`);
    sh.fragmentShader = f;
  };
  m.customProgramCacheKey = () => `sup${piso}${ft ? 'f' : ''}`;
  return m;
};
