import * as THREE from 'three';
import type {Texturas} from './texturas';

const G = Math.PI / 180;
/** Fotos reais da moto por ângulo. giro: 0 = frente para a direita, -90 = frente para a câmera, 180 = para a esquerda.
 *  ax, ay = ponto do chão no centro da moto (px); m = metros por px; farol = [x, y, meia largura, meia altura] em px. */
type Vista = {t: 'lado' | 'f3' | 'tras' | 'frente'; giro: number; esp: 1 | -1; w: number; h: number; ax: number; ay: number; m: number; farol: [number, number, number, number]; /** Onde cada roda toca o chão (px): dianteira x, y, traseira x, y. */ toca: [number, number, number, number]};
const L = {t: 'lado', w: 1544, h: 1243, ax: 757, ay: 1238, m: 0.002235, farol: [232, 712, 52, 44], toca: [185, 1236, 1328, 1236]} as const, F3 = {t: 'f3', w: 667, h: 1153, ax: 352, ay: 1078, m: 0.00252, farol: [474, 640, 150, 46], toca: [546, 1140, 104, 974]} as const;
const TR = {t: 'tras', w: 1297, h: 1120, ax: 640, ay: 1060, m: 0.0023, farol: [0, 0, 1, 1], toca: [130, 990, 1115, 1108]} as const, FR = {t: 'frente', w: 662, h: 1307, ax: 331, ay: 1245, m: 0.00222, farol: [331, 706, 165, 48], toca: [331, 1298, 331, 1190]} as const;
const V = [{...L, giro: -180, esp: 1}, {...F3, giro: -123, esp: -1}, {...FR, giro: -90, esp: 1}, {...F3, giro: -57, esp: 1}, {...L, giro: 0, esp: -1}, {...TR, giro: 38, esp: -1}, {...TR, giro: 142, esp: 1}, {...L, giro: 180, esp: 1}] as unknown as Vista[];

/** Moto fotografada: um plano que olha para a câmera e troca de foto conforme o giro, com a luz da cena por cima. */
export const criarMotoFoto = (tex: Texturas) => {
  const vis = () => ({value: new THREE.Vector4()});
  const u = {tA: {value: null as THREE.Texture | null}, tB: {value: null as THREE.Texture | null}, a1: vis(), a2: vis(), fA: vis(), b1: vis(), b2: vis(), fB: vis(), uK: {value: 0}, uBor: {value: 0}, uLuz: {value: new THREE.Color()}, uCeu: {value: new THREE.Color()}, uChao: {value: new THREE.Color()}, uEsq: {value: new THREE.Color()}, uDir: {value: new THREE.Color()}, uFarol: {value: 0}};
  const mat = new THREE.ShaderMaterial({uniforms: u, side: THREE.DoubleSide, alphaToCoverage: true, vertexShader: 'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 p;uniform sampler2D tA,tB;uniform vec4 a1,a2,fA,b1,b2,fB;uniform float uK,uBor,uFarol;uniform vec3 uLuz,uCeu,uChao,uEsq,uDir;
    vec4 le(sampler2D t,vec4 q,vec4 s,vec2 o){vec2 x=vec2(q.x+o.x*q.z,q.y-o.y*q.w)/s.xy;if(x.x<.002||x.y<.002||x.x>.998||x.y>.998)return vec4(0.);vec4 c=texture2D(t,vec2(x.x,1.-x.y));return vec4(c.rgb*c.a,c.a);}
    vec4 duas(vec2 o){vec4 c=uK<.999?le(tA,a1,a2,o):vec4(0.);if(uK>.001)c=mix(c,le(tB,b1,b2,o),uK);return c;}
    float fa(vec4 q,vec4 f,vec2 o){vec2 x=(vec2(q.x+o.x*q.z,q.y-o.y*q.w)-f.xy)/f.zw;return smoothstep(1.05,.85,max(abs(x.x),abs(x.y)));}
    void main(){vec4 c=vec4(0.);if(uBor<.01)c=duas(p);else{for(int i=0;i<13;i++)c+=duas(p+vec2((float(i)/12.-.5)*uBor,0.));c/=13.;}
      if(c.a<.04)discard;vec3 a=c.rgb/c.a;float lu=dot(a,vec3(.2126,.7152,.0722));
      // luz da cena: céu em cima, chão embaixo e filete nas bordas voltadas para cada lado
      float h=clamp(p.y/2.7,0.,1.);vec3 l=uLuz+mix(uChao,uCeu,smoothstep(.0,.9,h));float e=.022;float re=clamp(c.a-duas(p+vec2(-e,e*.5)).a,0.,1.),rd=clamp(c.a-duas(p+vec2(e,e*.5)).a,0.,1.);
      vec3 o=a*l+(uEsq*re+uDir*rd)*(.16+lu*.8);o+=uCeu*.9*smoothstep(.03,.3,lu)*lu;
      float f=mix(fa(a1,fA,p),fa(b1,fB,p),uK);o+=vec3(1.,.96,.88)*f*uFarol*smoothstep(.34,.8,lu);
      gl_FragColor=vec4(o,smoothstep(.04,.6,c.a)*.999);}`});
  const g = new THREE.Group(), q = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 3.4).translate(0, 1.45, 0), mat); q.frustumCulled = false; g.add(q);
  // sombra de contato, macia
  const cs = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({transparent: true, depthWrite: false, uniforms: {uF: {value: 0.7}}, vertexShader: 'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;uniform float uF;void main(){float d=length(v),r=min(length((v-vec2(.66,0.))/vec2(.24,.34)),length((v+vec2(.66,0.))/vec2(.24,.34)));gl_FragColor=vec4(0.,0.,.01,uF*max(.9*smoothstep(1.,.2,d),smoothstep(1.,.25,r)));}'})); g.add(cs);
  const poe = (v: Vista, giro: number, gira: boolean, t: {value: THREE.Texture | null}, a: {value: THREE.Vector4}, b: {value: THREE.Vector4}, f: {value: THREE.Vector4}) => { let d = giro - v.giro; d -= 360 * Math.round(d / 360); const c = Math.max(0.55, Math.cos(d * G)); t.value = tex.motos[gira && v.t === 'lado' ? 'gira' : v.t]; a.value.set(v.ax, v.ay, v.esp / (v.m * c), 1 / v.m); b.value.set(v.w, v.h, 0, 0); f.value.set(...v.farol); };
  const dir = new THREE.Vector3(), r1 = new THREE.Vector3(), r2 = new THREE.Vector3();
  return {grupo: g, u,
    /** giro em graus relativo à câmera; p = ponto no chão; e = escala; borra = arrasto lateral em metros. */
    atualizar(cam: THREE.Camera, p: THREE.Vector3, o: {giro: number; alt: number; ch: number; e: number; sy: number; rz: number; borra: number; roda: boolean; farol: number; sombra: number}) {
      let y = o.giro - 360 * Math.round(o.giro / 360), i = 0; while (i < V.length - 2 && y > V[i + 1].giro) i++;
      const A = V[i], B = V[i + 1], k = (y - A.giro) / (B.giro - A.giro), lar = Math.min(0.5, 5 / (B.giro - A.giro)), x = Math.min(1, Math.max(0, (k - 0.5) / (2 * lar) + 0.5));
      poe(A, y, o.roda, u.tA, u.a1, u.a2, u.fA); poe(B, y, o.roda, u.tB, u.b1, u.b2, u.fB); u.uK.value = x * x * (3 - 2 * x); u.uBor.value = o.borra; u.uFarol.value = o.farol;
      // plano um pouco à frente do centro, no mesmo lugar da tela: a roda da frente não entra no chão
      const K = 0.86; q.position.set(p.x, p.y + o.alt, p.z).sub(cam.position).multiplyScalar(K).add(cam.position); dir.copy(cam.position).sub(p); q.rotation.set(0, Math.atan2(dir.x, dir.z), 0); q.rotateZ(o.rz); q.scale.set(o.e * K * (2 - o.sy), o.e * K * o.sy, 1);
      // a sombra fica onde o raio da câmera que passa por cada roda da foto encontra o chão
      const M = x < 0.5 ? A : B; let d = y - M.giro; d -= 360 * Math.round(d / 360); const c = Math.max(0.55, Math.cos(d * G)); q.updateMatrixWorld();
      const chao = (px: number, py: number, w: THREE.Vector3) => { w.set(((px - M.ax) * M.m * c) / M.esp, (M.ay - py) * M.m, 0).applyMatrix4(q.matrixWorld).sub(cam.position); return w.multiplyScalar((o.ch + 0.02 - cam.position.y) / Math.min(-0.05, w.y)).add(cam.position); };
      chao(M.toca[0], M.toca[1], r1); chao(M.toca[2], M.toca[3], r2); const dx = r1.x - r2.x, dz = r1.z - r2.z, L2 = Math.hypot(dx, dz); cs.position.set((r1.x + r2.x) / 2, o.ch + 0.02, (r1.z + r2.z) / 2); cs.rotation.y = Math.atan2(-dz, dx); cs.scale.set(L2 / 0.66, 1, 1.15 * o.e);
      const al = Math.max(0, 1 - (p.y + o.alt - o.ch) * 0.5); cs.visible = al > 0.02; (cs.material as THREE.ShaderMaterial).uniforms.uF.value = o.sombra * al;
    }};
};
