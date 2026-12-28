import * as THREE from 'three';
import {HEIGHT, WIDTH} from '../config';

export const NF = 4;
const VS = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const COMUM = `varying vec2 v;uniform sampler2D tProf;uniform mat4 uInv;
  vec3 mundo(vec2 u,float d){vec4 p=uInv*vec4(vec3(u,d)*2.-1.,1.);return p.xyz/p.w;}
  float ig(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}`;
type U = Record<string, THREE.IUniform>;

/** Acabamento: oclusão, luz volumétrica, brilho emissivo, foco, desfoque de câmera e correção de cor. Tudo em HDR linear. */
export const criarPos = (r: THREE.WebGLRenderer) => {
  const alvo = (w: number, h: number, o = {}) => new THREE.WebGLRenderTarget(w, h, {type: THREE.HalfFloatType, depthBuffer: false, ...o});
  const cena = alvo(WIDTH, HEIGHT, {depthBuffer: true, samples: 4, depthTexture: new THREE.DepthTexture(WIDTH, HEIGHT, THREE.UnsignedIntType)});
  const cru = alvo(WIDTH / 2, HEIGHT / 2, {depthBuffer: true}), espelho = alvo(WIDTH / 2, HEIGHT / 2, {generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter});
  const ao = alvo(WIDTH / 2, HEIGHT / 2), vol = alvo(WIDTH / 4, HEIGHT / 4), vol2 = alvo(WIDTH / 4, HEIGHT / 4), ldr = alvo(WIDTH, HEIGHT, {type: THREE.UnsignedByteType}), desce = [2, 4, 8, 16, 32, 64].map((k) => alvo(Math.round(WIDTH / k), Math.round(HEIGHT / k))), sobe = desce.slice(0, 5).map((d) => alvo(d.width, d.height)), foco = alvo(WIDTH / 2, HEIGHT / 2);
  const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), cq = new THREE.Scene(), oc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); q.frustumCulled = false; cq.add(q);
  const inv = {value: new THREE.Matrix4()}, ant = {value: new THREE.Matrix4()}, prof = {value: cena.depthTexture}, olho = {value: new THREE.Vector3()};
  const passe = (u: U, fs: string) => new THREE.ShaderMaterial({uniforms: u, vertexShader: VS, fragmentShader: fs, depthTest: false, depthWrite: false});
  const roda = (m: THREE.Material, a: THREE.WebGLRenderTarget | null) => { q.material = m; r.setRenderTarget(a); r.render(cq, oc); };

  // pixel inválido vira a vizinhança escura antes de gerar os mipmaps do reflexo; sem isso ele se espalha em blocos pretos
  const mLimpa = passe({t0: {value: cru.texture}}, 'varying vec2 v;uniform sampler2D t0;bool ok(vec3 c){return c.r+c.g+c.b<1e4&&c.r>=0.&&c.g>=0.&&c.b>=0.;}void main(){vec3 c=texture2D(t0,v).rgb;for(int i=1;i<5&&!ok(c);i++)c=texture2D(t0,v+vec2(.004,.002)*float(i)).rgb;gl_FragColor=vec4(ok(c)?min(c,vec3(30.)):vec3(.03),1.);}');
  const mAO = passe({tProf: prof, uInv: inv, uPV: {value: new THREE.Matrix4()}, uOlho: olho}, `${COMUM} uniform mat4 uPV;uniform vec3 uOlho;
    void main(){float d=texture2D(tProf,v).r;if(d>.99999){gl_FragColor=vec4(1.);return;}vec3 p=mundo(v,d);vec2 e=vec2(${1 / WIDTH},${1 / HEIGHT})*1.5;
      vec3 a=mundo(v+vec2(e.x,0.),texture2D(tProf,v+vec2(e.x,0.)).r)-p,a2=p-mundo(v-vec2(e.x,0.),texture2D(tProf,v-vec2(e.x,0.)).r),b=mundo(v+vec2(0.,e.y),texture2D(tProf,v+vec2(0.,e.y)).r)-p,b2=p-mundo(v-vec2(0.,e.y),texture2D(tProf,v-vec2(0.,e.y)).r);
      if(dot(a2,a2)<dot(a,a))a=a2;if(dot(b2,b2)<dot(b,b))b=b2;vec3 n=cross(a,b);n=dot(n,n)>1e-16?normalize(n):vec3(0.,1.,0.);float R=.85,o=0.,g=ig(gl_FragCoord.xy)*6.2832,zp=distance(p,uOlho);
      for(int i=0;i<12;i++){float k=(float(i)+.5)/12.,an=float(i)*2.39996+g,s=sqrt(1.-k*k);vec3 w=vec3(cos(an)*s,sin(an)*s,k);vec3 t=normalize(abs(n.y)<.9?cross(n,vec3(0.,1.,0.)):cross(n,vec3(1.,0.,0.))),bt=cross(n,t);
        vec3 x=p+n*.03+(t*w.x+bt*w.y+n*w.z)*R*mix(.12,1.,k*fract(float(i)*.618+.3));vec4 c=uPV*vec4(x,1.);vec2 u=c.xy/c.w*.5+.5;float zs=distance(mundo(u,texture2D(tProf,u).r),uOlho),zx=distance(x,uOlho);o+=step(zs,zx-.03)*smoothstep(1.6,.4,zx-zs);}
      if(!(o>=0.&&o<=12.))o=0.;gl_FragColor=vec4(1.-o/12.,zp,0.,1.);}`);

  const spots = {pos: Array.from({length: NF}, () => new THREE.Vector3()), dir: Array.from({length: NF}, () => new THREE.Vector3(0, 1, 0)), cor: Array.from({length: NF}, () => new THREE.Vector3()), ab: Array.from({length: NF}, () => new THREE.Vector2(0.95, 0.99))};
  const uV: U = {tProf: prof, uInv: inv, uOlho: olho, tSom: {value: null}, uSM: {value: new THREE.Matrix4()}, uSol: {value: new THREE.Color()}, uSolD: {value: new THREE.Vector3()}, sP: {value: spots.pos}, sD: {value: spots.dir}, sC: {value: spots.cor}, sA: {value: spots.ab}, uT: {value: 0}, tRu: {value: null}};
  const mVol = passe(uV, `#include <packing>
    ${COMUM} uniform sampler2D tSom,tRu;uniform mat4 uSM;uniform vec3 uOlho,uSol,uSolD;uniform vec3 sP[${NF}],sD[${NF}],sC[${NF}];uniform vec2 sA[${NF}];uniform float uT;
    void main(){vec3 f=mundo(v,texture2D(tProf,v).r)-uOlho;float L=min(length(f),46.);vec3 rd=normalize(f);const int P=36;float dt=L/float(P),x=dt*ig(gl_FragCoord.xy);vec3 s=vec3(0.);float fase=.35+.65*pow(max(0.,1.-abs(dot(rd,uSolD))),1.5);
      for(int i=0;i<P;i++){vec3 p=uOlho+rd*x;float den=.55+.9*texture2D(tRu,p.xy*.045+vec2(uT*.012,-uT*.02)+p.z*.03).g;
        vec4 c=uSM*vec4(p,1.);vec3 h=c.xyz/c.w;float l=1.;if(all(lessThan(abs(h-.5),vec3(.5))))l=step(h.z-.003,unpackRGBAToDepth(texture2D(tSom,h.xy)));s+=uSol*l*den*fase*exp(-max(0.,p.y)*.09)*dt;
        for(int j=0;j<${NF};j++){vec3 q=p-sP[j];float d=length(q);float a=smoothstep(sA[j].x,sA[j].y,dot(q/d,sD[j]));s+=sC[j]*a*den/(1.+d*d*.035)*dt;}x+=dt;}
      gl_FragColor=vec4(s,1.);}`);

  // tira a trama do sorteio de amostras do volume, respeitando a borda dos objetos
  const mVB = passe({t0: {value: vol.texture}, tProf: prof, uInv: inv, uOlho: olho}, `${COMUM} uniform sampler2D t0;uniform vec3 uOlho;float z(vec2 u){return min(distance(mundo(u,texture2D(tProf,u).r),uOlho),46.);}
    void main(){float z0=z(v),w=0.;vec3 s=vec3(0.);for(int y=-3;y<4;y++)for(int x=-3;x<4;x++){vec2 u=v+vec2(x,y)*vec2(${4 / WIDTH},${4 / HEIGHT});float k=exp(-float(x*x+y*y)*.12-abs(z(u)-z0)*.35)+1e-4;s+=texture2D(t0,u).rgb*k;w+=k;}gl_FragColor=vec4(s/w,1.);}`);

  const mDes = passe({t0: {value: null}, uPx: {value: new THREE.Vector2()}, uLim: {value: 0}}, `varying vec2 v;uniform sampler2D t0;uniform vec2 uPx;uniform float uLim;
    vec3 a(vec2 o){vec3 c=min(texture2D(t0,v+o*uPx).rgb,vec3(14.));if(uLim>0.){float m=max(c.r,max(c.g,c.b));c*=max(0.,m-uLim)/max(m,.001);}return c;}
    void main(){gl_FragColor=vec4(a(vec2(0.))*.25+(a(vec2(1.,1.))+a(vec2(-1.,1.))+a(vec2(1.,-1.))+a(vec2(-1.,-1.)))*.125+(a(vec2(2.,0.))+a(vec2(-2.,0.))+a(vec2(0.,2.))+a(vec2(0.,-2.)))*.0625,1.);}`);
  const mSob = passe({t0: {value: null}, t1: {value: null}, uPx: {value: new THREE.Vector2()}, uK: {value: 1}}, `varying vec2 v;uniform sampler2D t0,t1;uniform vec2 uPx;uniform float uK;vec3 a(float x,float y){return texture2D(t0,v+vec2(x,y)*uPx).rgb;}
    void main(){vec3 c=a(0.,0.)*4.+(a(1.,0.)+a(-1.,0.)+a(0.,1.)+a(0.,-1.))*2.+a(1.,1.)+a(-1.,1.)+a(1.,-1.)+a(-1.,-1.);gl_FragColor=vec4(texture2D(t1,v).rgb+c/16.*uK,1.);}`);
  /** Fundo fora de foco: só junta amostras que também são fundo, para o primeiro plano não vazar. */
  const mFoco = passe({tProf: prof, uInv: inv, uOlho: olho, t0: {value: cena.texture}, uZ: {value: 20}}, `${COMUM} uniform sampler2D t0;uniform vec3 uOlho;uniform float uZ;float co(vec2 u){return smoothstep(uZ+4.,uZ+26.,distance(mundo(u,texture2D(tProf,u).r),uOlho));}
    void main(){float c=co(v);if(c<.01){gl_FragColor=vec4(0.);return;}vec3 s=vec3(0.);float w=0.;for(int i=0;i<20;i++){float r=sqrt((float(i)+.5)/20.),a=float(i)*2.39996+ig(gl_FragCoord.xy)*.6;vec2 u=v+vec2(cos(a),sin(a)*.5625)*r*.0085*c;float k=co(u);s+=min(texture2D(t0,u).rgb,vec3(8.))*k;w+=k;}gl_FragColor=vec4(s/max(w,.001),c);}`);

  const uF: U = {tProf: prof, uInv: inv, uAnt: ant, uOlho: olho, t0: {value: cena.texture}, tAO: {value: ao.texture}, tVol: {value: vol2.texture}, tBr: {value: sobe[0].texture}, tFo: {value: foco.texture}, uN: {value: 0}, uT: {value: 0}, uExp: {value: 1}, uBr: {value: 0.1}};
  const mFim = passe(uF, `${COMUM} uniform sampler2D t0,tAO,tVol,tBr,tFo;uniform mat4 uAnt;uniform vec3 uOlho;uniform float uN,uT,uExp,uBr;
    vec3 curva(vec3 x){vec3 a=max(x-.7,0.);return min(x,vec3(.7))+.3*(1.-exp(-a/.3*.8));}
    void main(){float d=texture2D(tProf,v).r;vec3 p=mundo(v,d);float zp=distance(p,uOlho);
      vec4 c1=uAnt*vec4(p,1.);vec2 ve=(v-(c1.xy/c1.w*.5+.5));float lv=length(ve);ve*=min(1.,.03/max(lv,1e-5));
      vec3 c=vec3(0.);float j=ig(gl_FragCoord.xy)-.5;if(lv<.0008)c=texture2D(t0,v).rgb;else{float n=0.;for(int i=0;i<9;i++){vec3 x=texture2D(t0,v+ve*((float(i)+j)/8.-.5)).rgb;if(any(isnan(x)))continue;c+=min(x,vec3(10.));n+=1.;}c/=max(n,1.);}
      if(!(c.r+c.g+c.b<1e4))c=vec3(.01);vec4 fo=texture2D(tFo,v);c=mix(c,fo.rgb,smoothstep(.02,.35,fo.a));
      float o=0.,w=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 a=texture2D(tAO,v+vec2(x,y)*vec2(${2 / WIDTH},${2 / HEIGHT})*1.4).rg;float k=exp(-abs(a.g-zp)*3.)+1e-4;o+=a.r*k;w+=k;}o/=w;if(d>.99999)o=1.;
      float lu=dot(c,vec3(.2126,.7152,.0722));c*=mix(vec3(1.),mix(vec3(.10,.10,.2),vec3(1.),pow(o,1.25)),.85*smoothstep(1.8,.7,lu));
      vec2 e=vec2(${4 / WIDTH},${4 / HEIGHT});c+=(texture2D(tVol,v).rgb*2.+texture2D(tVol,v+e*vec2(1.,.4)).rgb+texture2D(tVol,v+e*vec2(-1.,-.4)).rgb+texture2D(tVol,v+e*vec2(-.4,1.)).rgb+texture2D(tVol,v+e*vec2(.4,-1.)).rgb)/6.;
      c+=texture2D(tBr,v).rgb*uBr;c*=uExp;
      // correção de cor: contraste em torno do cinza médio, sombras frias, luzes quentes, vibração
      c=max(vec3(0.),c);c=.2*pow(c/.2+1e-5,vec3(1.1));lu=dot(c,vec3(.2126,.7152,.0722));c*=mix(mix(vec3(.93,1.,1.12),vec3(.95,.97,1.14),uN),vec3(1.035,1.,.95),smoothstep(.02,.65,lu));
      float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b)),sa=(mx-mn)/max(mx,.001);c=max(vec3(0.),mix(vec3(lu),c,1.+.34*(1.-sa*.65)));
      vec2 q=v-.5;c*=1.-.42*smoothstep(.12,.62,dot(q,q)*1.15);c=curva(c);
      gl_FragColor=vec4(c,1.);
      gl_FragColor=sRGBTransferOETF(gl_FragColor);
}`);

  /** Suaviza serrilhado de contorno (FXAA) e só então põe o grão. */
  const mAA = passe({t0: {value: ldr.texture}, uT: uF.uT}, `varying vec2 v;uniform sampler2D t0;uniform float uT;const vec2 e=vec2(${1 / WIDTH},${1 / HEIGHT});vec3 a(vec2 o){return texture2D(t0,v+o*e).rgb;}float l(vec3 c){return dot(c,vec3(.299,.587,.114));}
    void main(){vec3 m=a(vec2(0.));float M=l(m),A=l(a(vec2(-1.,-1.))),B=l(a(vec2(1.,-1.))),C=l(a(vec2(-1.,1.))),D=l(a(vec2(1.,1.))),lo=min(M,min(min(A,B),min(C,D))),hi=max(M,max(max(A,B),max(C,D)));vec3 c=m;
      if(hi-lo>max(.04,hi*.1)){vec2 d=vec2((C+D)-(A+B),(A+C)-(B+D));float r=max((A+B+C+D)*.03,.0078);d=clamp(d/(min(abs(d.x),abs(d.y))+r),-8.,8.);vec3 p=.5*(a(d*(1./3.-.5))+a(d*(2./3.-.5))),q=p*.5+.25*(a(d*-.5)+a(d*.5));float k=l(q);c=k<lo||k>hi?p:q;}
      gl_FragColor=vec4(c+(fract(sin(dot(gl_FragCoord.xy+uT*61.,vec2(12.9898,78.233)))*43758.5453)-.5)*.014,1.);}`);

  return {
    cena, cru, espelho, spots, uV, uF, limpaEspelho: () => roda(mLimpa, espelho),
    /** camAnt = matriz projeção*visão de meio quadro antes (obturador de 180 graus). */
    aplicar(cam: THREE.PerspectiveCamera, camAnt: THREE.Matrix4, sol: THREE.DirectionalLight, foco1: number) {
      const pv = new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); inv.value.copy(pv).invert(); ant.value.copy(camAnt); olho.value.copy(cam.position); mAO.uniforms.uPV.value.copy(pv);
      uV.tSom.value = sol.shadow.map!.texture; uV.uSM.value.copy(sol.shadow.matrix); uV.uSolD.value.copy(sol.position).normalize(); mFoco.uniforms.uZ.value = foco1;
      roda(mAO, ao); roda(mVol, vol); roda(mVB, vol2); roda(mFoco, foco);
      let a: THREE.Texture = cena.texture; desce.forEach((d, i) => { mDes.uniforms.t0.value = a; mDes.uniforms.uPx.value.set(1 / (d.width * 2), 1 / (d.height * 2)); mDes.uniforms.uLim.value = i ? 0 : 1.05; roda(mDes, d); a = d.texture; });
      let b: THREE.Texture = desce[5].texture; for (let i = 4; i >= 0; i--) { mSob.uniforms.t0.value = b; mSob.uniforms.t1.value = desce[i].texture; mSob.uniforms.uPx.value.set(1 / desce[i + 1].width, 1 / desce[i + 1].height); roda(mSob, sobe[i]); b = sobe[i].texture; }
      roda(mFim, ldr); roda(mAA, null);
    },
    destruir: () => { [cena, cru, espelho, ao, vol, vol2, ldr, foco, ...desce, ...sobe].forEach((x) => x.dispose()); },
  };
};
