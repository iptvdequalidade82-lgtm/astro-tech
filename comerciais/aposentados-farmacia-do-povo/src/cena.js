import * as THREE from '/node_modules/three/build/three.module.js';
import {T} from './tempo.js';
const W=1080,H=1920,U=1/200,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,k)=>a+(b-a)*k;
// curvas por papel
const bez=(x1,y1,x2,y2)=>x=>{x=clamp(x);let t=x;for(let i=0;i<8;i++){const c=1-t,X=3*c*c*t*x1+3*c*t*t*x2+t*t*t-x,d=3*c*c*x1+6*c*t*(x2-x1)+3*t*t*(1-x2);if(Math.abs(d)<1e-5)break;t=clamp(t-X/d)}const c=1-t;return 3*c*c*t*y1+3*c*t*t*y2+t*t*t};
const pousa=bez(.16,1,.3,1),sai=bez(.5,0,.85,.35),suave=bez(.45,0,.25,1),arranca=bez(.42,0,.7,.55);
const seg=(t,a,d,e=pousa)=>e(clamp((t-a)/d));
const R=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});R.setSize(W,H);document.body.append(R.domElement);
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.NoToneMapping;R.outputColorSpace=THREE.LinearSRGBColorSpace;
const C=new THREE.Scene(),cam=new THREE.PerspectiveCamera(26,W/H,.5,80);
const TL=new THREE.TextureLoader(),tx=async(u,srgb=true)=>{const x=await TL.loadAsync(u);if(srgb)x.colorSpace=THREE.SRGBColorSpace;x.anisotropy=8;return x};
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
let sm=7;const rnd=()=>(sm=(sm*16807)%2147483647)/2147483647;
// fibra do papel (relevo)
const [fc,fx]=canvas(512,512);{const d=fx.createImageData(512,512);for(let i=0;i<d.data.length;i+=4){const v=118+rnd()*20;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}fx.putImageData(d,0,0);fx.globalAlpha=.16;for(let i=0;i<1500;i++){fx.strokeStyle=rnd()>.5?'#fff':'#000';const x=rnd()*512,y=rnd()*512,a=rnd()*7;fx.beginPath();fx.moveTo(x,y);fx.lineTo(x+Math.cos(a)*14,y+Math.sin(a)*14);fx.stroke()}}
const fibra=new THREE.CanvasTexture(fc);fibra.wrapS=fibra.wrapT=THREE.RepeatWrapping;fibra.repeat.set(4,6);
// ---------- luz: sol pela janela, com folhas balançando ----------
C.add(new THREE.HemisphereLight(0xfff6e8,0xe2cdb0,1.75));
const sol=new THREE.SpotLight(0xffe7c2,1,0,.42,.5,0);sol.position.set(-13,13,24);sol.target.position.set(.3,-.6,0);C.add(sol,sol.target);sol.intensity=7.2;
sol.castShadow=true;sol.shadow.mapSize.set(2048,2048);sol.shadow.camera.near=8;sol.shadow.camera.far=50;sol.shadow.bias=-.0006;sol.shadow.normalBias=.02;sol.shadow.radius=5;
const [gc,gx]=canvas(512,512),gobo=new THREE.CanvasTexture(gc);gobo.colorSpace=THREE.SRGBColorSpace;sol.map=gobo;
const folhas=[...Array(46)].map(()=>[rnd(),rnd(),rnd(),rnd()]);
function sombra(t){gx.filter='none';gx.fillStyle='#fff';gx.fillRect(0,0,512,512);gx.filter='blur(3.2px)';gx.fillStyle='rgba(60,56,60,.5)';
 for(const[a,b,c,d]of folhas){const cima=c>.4,bx=cima?mix(250,400,a):mix(120,235,a),by=cima?mix(85,215-60*(1-a),b):mix(330,430,b),s=Math.sin(t*1.2+a*5+b*3)*4;gx.save();gx.translate(bx+s,by+s*.5);gx.rotate(d*6+s*.02);gx.beginPath();gx.ellipse(0,0,20+c*9,5+d*3,0,0,7);gx.fill();gx.restore()}
 gobo.needsUpdate=true}
// ---------- parede ----------
{const d=await tx('/public/tex/beige_wall_001_Diffuse.jpg'),n=await tx('/public/tex/beige_wall_001_nor_gl.jpg',false);for(const x of[d,n]){x.wrapS=x.wrapT=THREE.RepeatWrapping;x.repeat.set(3,3)}
const p=new THREE.Mesh(new THREE.PlaneGeometry(44,44),new THREE.MeshStandardMaterial({map:d,normalMap:n,normalScale:new THREE.Vector2(1.3,1.3),roughness:.95,color:new THREE.Color(1.5,1.72,2.05)}));p.position.z=-.55;p.receiveShadow=true;C.add(p)}
// ---------- folhinha: grupo pendurado no prego ----------
const G=new THREE.Group();G.position.set(0,6.35,0);C.add(G);const TOPO=-1.15;
const metal=new THREE.MeshStandardMaterial({color:0xb9bcc0,roughness:.38,metalness:.25});
{const m=new THREE.Mesh(new THREE.BoxGeometry(7.1,.34,.2),metal);m.position.set(0,TOPO+.1,.06);m.castShadow=m.receiveShadow=true;G.add(m);
 const maco=new THREE.Mesh(new THREE.BoxGeometry(7,10,.2),new THREE.MeshStandardMaterial({color:0xe9e3d6,roughness:.9}));maco.position.set(0,TOPO-5,-.13);maco.castShadow=true;maco.receiveShadow=true;G.add(maco);
 const cord=new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-1.7,TOPO+.2,.05],[-.9,TOPO+.62,.04],[0,-.05,.03],[.9,TOPO+.62,.04],[1.7,TOPO+.2,.05]].map(v=>new THREE.Vector3(...v)),false,'catmullrom',.15),60,.035,8);const k=new THREE.Mesh(cord,new THREE.MeshStandardMaterial({color:0xc9b48c,roughness:1}));k.castShadow=true;G.add(k);
 const pr=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,.08,24),metal);pr.rotation.x=1.57;pr.position.set(0,6.32,.25);pr.castShadow=true;C.add(pr)}
// ---------- folha que descola (rolo + voo) ----------
const RAIO=.85,AMAX=2.35;
function dobra(o,x,y,z0,P){ // x -3.5..3.5, y -10..0
 const{p,dx,dy,vento=0}=P;let z=z0+vento*Math.pow(clamp(-y/10),2)*(.5+.5*Math.sin(x*.5+1));
 if(p>0){const s=x*dx+y*dy,s0=Math.abs(dx)*-3.5-10*dy,s1=Math.abs(dx)*3.5,f=mix(s0,s1+1.2,p),u=f-s;
  if(u>0){const a=Math.min(u/RAIO,AMAX),e=Math.max(0,u-AMAX*RAIO);let sp=f-RAIO*Math.sin(a)-Math.cos(a)*e+Math.sin(a)*z,zz=RAIO*(1-Math.cos(a))+Math.sin(a)*e+Math.cos(a)*z;const k=sp-s;x+=dx*k;y+=dy*k;z=zz}
  const v=Math.pow(clamp((p-.55)/.45),1.7);x+=dx*v*7;y+=v*9;z+=v*5}
 o[0]=x;o[1]=y;o[2]=z}
const LX=36,LY=54;
class Folha{constructor(tex,cx,cy,w,h,z0,nx=LX,ny=LY,op={}){this.g=new THREE.PlaneGeometry(w,h,nx,ny);this.b=Float32Array.from(this.g.attributes.position.array);this.cx=cx;this.cy=cy;this.z0=z0;this.m=new THREE.Group();
  const base={bumpMap:fibra,bumpScale:.5,roughness:.82,transparent:!!op.alfa,alphaTest:op.alfa?.35:0};
  this.f=new THREE.Mesh(this.g,new THREE.MeshStandardMaterial({map:tex,side:THREE.FrontSide,...base,...(op.mat||{})}));this.v=new THREE.Mesh(this.g,new THREE.MeshStandardMaterial({color:0xe6dfcf,side:THREE.BackSide,...base,...(op.alfa?{map:tex}:{})}));
  this.f.frustumCulled=this.v.frustumCulled=false;this.f.castShadow=this.f.receiveShadow=this.v.receiveShadow=true;this.f.material.shadowSide=THREE.DoubleSide;this.m.add(this.f,this.v);this.m.position.set(0,TOPO,0);G.add(this.m);this.m.visible=false}
 poe(P,L={}){const a=this.g.attributes.position.array,b=this.b,o=[0,0,0],{r=0,e=1,x=0,y=0,z=0}=L,c=Math.cos(r),s=Math.sin(r);for(let i=0;i<b.length;i+=3){const X=b[i]*e,Y=b[i+1]*e;dobra(o,this.cx+x+X*c-Y*s,this.cy+y+X*s+Y*c,this.z0+z+(L.flex?L.flex*Math.sin((b[i]+3)*.7):0),P);a[i]=o[0];a[i+1]=o[1];a[i+2]=o[2]}this.g.attributes.position.needsUpdate=true;this.g.computeVertexNormals();this.m.visible=true}}
// ordem das folhas: [nome, instante em que sai, duração, direção]
const S=[['atencao',T.vem-.16,.42,-.34],['semana',T.sabe-.2,.4,.3],['mes0',T.medicamento-.16,.32,-.16],['mes1',T.entra-.16,.3,.14],['mes2',T.lista-.16,.28,-.12],['mes3',T.todo-.13,.28,.16],['mes4',T.prepare-.18,.38,-.34],['economizar',T.ofertas-.2,.38,.32],['ofertas',T.descontos-.2,.4,-.32],['descontos',T.agenda-.2,.4,.3],['agenda',T.final-.22,.46,-.3],['final',1e9,1,0]];
const fl=[];for(let i=0;i<S.length;i++){const[n,t0,d,dx]=S[i],l=Math.hypot(dx,1);let tex;if(n==='agenda')tex=null;else tex=await tx(`/public/tex/${n}.jpg`);fl.push({n,t0,d,dx:dx/l,dy:1/l,tex})}
// agenda: textura viva (escrita à mão)
const img=await(async()=>{const i=new Image;i.src='/public/tex/agenda.jpg';await i.decode();return i})();const [ac,ax]=canvas(1400,2000),aT=new THREE.CanvasTexture(ac);aT.colorSpace=THREE.SRGBColorSpace;aT.anisotropy=8;fl.find(f=>f.n==='agenda').tex=aT;
await new FontFace('Mao','url(/public/fonts/caveat-latin-700-normal.woff2)').load().then(f=>document.fonts.add(f));
fl.forEach(f=>{f.o=new Folha(f.tex,0,-5,7,10,0)});
const FRASE='avisar os amigos!',TY=1790,TX0=180,TX1=1210;
const ESC=[T.avise-.35,T.so-.12],CIR=[T.primeira-.18,T.primeira+.95];
const circ=k=>{const a=-.75-k*6.75,g=1+.035*Math.sin(k*5);return[700+Math.cos(a)*632*g,836+Math.sin(a)*(150+16*k)*g]};
function escreve(t){ax.globalCompositeOperation='source-over';ax.drawImage(img,0,0);ax.globalCompositeOperation='multiply';
 const k=clamp((t-ESC[0])/(ESC[1]-ESC[0]));if(k>0){ax.save();ax.beginPath();const x=mix(TX0-30,TX1+60,k);ax.moveTo(0,1500);ax.lineTo(x+34,1500);ax.lineTo(x-34,2000);ax.lineTo(0,2000);ax.clip();ax.translate(700,TY);ax.rotate(-.035);ax.font='700 196px Mao';ax.fillStyle='#d2141f';ax.textAlign='center';ax.fillText(FRASE,0,40,1080);ax.restore()}
 const c=seg(t,CIR[0],CIR[1]-CIR[0],suave);if(c>0){ax.strokeStyle='#d8121d';ax.lineCap=ax.lineJoin='round';ax.lineWidth=20;ax.beginPath();for(let i=0;i<=90*c;i++){const p=circ(i/90);i?ax.lineTo(...p):ax.moveTo(...p)}ax.lineTo(...circ(c));ax.stroke()}aT.needsUpdate=true}
// ---------- mão ----------
const mt=await tx('/public/img/mao.png'),MP=.0036,mao=new THREE.Group();{const w=mt.image.width,h=mt.image.height,g=new THREE.PlaneGeometry(w*MP,h*MP);g.translate((w/2-40)*MP,-(h/2-289)*MP,0);const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:mt,transparent:true,alphaTest:.03,roughness:.8}));m.castShadow=true;m.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:mt,alphaTest:.5});m.renderOrder=20;m.rotation.y=-.16;mao.add(m);G.add(mao)}
const sp=(x,y)=>[(x-700)*U,TOPO-y*U];
function move(t){const ent=ESC[0]-.42,sa=CIR[1]+.04;if(t<ent||t>sa+.5){mao.visible=false;return}mao.visible=true;let x,y,z=.09,r=.42;
 const e0=[TX0-20,TY-20],e1=[TX1+20,TY-40],c0=circ(0);
 if(t<ESC[0]){const k=seg(t,ent,.42);x=mix(1900,e0[0],k);y=mix(2500,e0[1],k);z=mix(2.4,.09,k)}
 else if(t<ESC[1]){const k=(t-ESC[0])/(ESC[1]-ESC[0]);x=mix(e0[0],e1[0],k)+Math.sin(k*70)*16;y=mix(e0[1],e1[1],k)+Math.sin(k*88)*44;r+=Math.sin(k*30)*.02}
 else if(t<CIR[0]){const k=seg(t,ESC[1],CIR[0]-ESC[1],suave);x=mix(e1[0],c0[0],k);y=mix(e1[1],c0[1],k);z=.09+Math.sin(k*3.14)*.7}
 else if(t<sa){const k=seg(t,CIR[0],CIR[1]-CIR[0],suave);[x,y]=circ(k);r=.42+.1*Math.sin(k*6.3)}
 else{const k=seg(t,sa,.5,sai),c=circ(1);x=mix(c[0],2500,k);y=mix(c[1],2300,k);z=mix(.09,3,k)}
 const[a,b]=sp(x,y);mao.position.set(a,b,z);mao.rotation.z=r}
// ---------- adesivos ----------
const AD=[];const ad=async(n,fo,t0,x,y,esc,rot,op={})=>{const tex=await tx(`/public/tex/${n}.png`),w=tex.image.width*U*esc,h=tex.image.height*U*esc,o=new Folha(tex,(x-700)*U,-y*U,w,h,op.z||.03+AD.length*.004,14,10,{alfa:true,mat:op.mat||{}});o.f.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:tex,alphaTest:.5});o.f.renderOrder=o.v.renderOrder=3+AD.length;AD.push({o,fo,t0,rot,larg:w,...op})};
await ad('vemai','semana',T.vem+.42,250,215,.98,-.14,{peso:1});await ad('organizador','ofertas',T.ofertas+.12,700,1050,1.04,-.05,{z:.16,peso:1.3,mat:{roughness:.35,bumpScale:0}});
await ad('continuo','ofertas',T.continuo-.1,560,1480,1.12,.05,{peso:1});await ad('genericos','ofertas',T.genericos-.1,830,1760,1.12,-.05,{peso:1});
const tg=T.descontos;await ad('etiqueta','descontos',tg+.42,330,980,1,.16,{peso:.5});await ad('etiqueta','descontos',tg+.6,1060,1120,1.12,-.2,{peso:.5});await ad('etiqueta','descontos',tg+.78,560,1400,.94,-.1,{peso:.5});await ad('etiqueta','descontos',tg+.96,1020,1520,.86,.14,{peso:.5});
await ad('lista','agenda',T.traga-.06,700,1470,1.0,-.06,{peso:1.2,z:.06,cai:T.final-.3});
export const EVENTOS=()=>[...fl.filter(f=>f.t0<1e8).map(f=>[+(f.t0+f.d*.45).toFixed(3),'folha:'+f.n]),...AD.map(a=>[+a.t0.toFixed(3),'adesivo:'+a.fo]),[ESC[0],'escreve'],[ESC[1],'fimescreve'],[CIR[0],'circulo'],[CIR[1],'fimcirculo']];
function colam(t){for(const a of AD){const f=fl.find(q=>q.n===a.fo),P=pose(f,t);const d=.3,k=clamp((t-(a.t0-d))/d);if(k<=0||t>f.t0+f.d||(a.cai&&t>a.cai+.75)){a.o.m.visible=false;continue}
  const q=arranca(k),dep=t-a.t0,am=dep>0?Math.exp(-dep*16)*Math.cos(dep*46):0;let L={r:a.rot+(1-q)*(a.rot>0?.5:-.5),e:1+(1-q)*.75+(dep>0?-.05*am:0),z:(1-q)*4.2,x:(1-q)*(a.rot>0?-1:1)*(a.larg*.8+4),y:(1-q)*-2.5,flex:.03*(1-q)};let PP=P;
  if(a.cai&&t>a.cai){const c=t-a.cai;PP={p:0,dx:0,dy:1};L.y-=20*c*c+1*c;L.z+=1.2*c+.5*Math.min(1,c*8);L.r+=c*1.1;L.x=.8*c}
  a.o.poe(PP,L)}}
const pose=(f,t)=>({p:t>f.t0?arranca((t-f.t0)/f.d)*.55+((t-f.t0)/f.d)*.45:0,dx:f.dx,dy:f.dy,vento:f.t0>t?.10+.09*Math.sin(t*2.1):.1});
// ---------- balanço e câmera ----------
const bat=[[0.02,.075],...fl.filter(f=>f.t0<1e8).map((f,i)=>[f.t0+f.d*.6,(i%2?1:-1)*.012]),...AD.map((a,i)=>[a.t0,(i%2?1:-1)*.007*a.peso])];
const KC=[ // [tempo, x, y, largura visível em unidades, giro]
[0,0,.35,7.1,.02],[T.vem-.1,0,.1,7.9,0],[T.vem+.2,-.75,2.9,5.0,-.02],[T.vem+.8,-.7,3.0,4.75,-.02],[T.aposentados+.1,0,.3,7.7,.004],[T.sabe-.15,0,.05,7.2,0],
[T.sabe+.2,.1,.4,7.9,.022],[T.medicamento+.12,-.1,.6,7.7,-.022],[T.entra+.12,.1,.8,7.55,.02],[T.lista+.1,-.05,.9,7.45,-.02],[T.todo+.12,0,1,7.4,.014],[T.prepare-.15,0,1.1,7.2,.008],
[T.prepare+.2,0,1.9,7.0,-.012],[T.economizar+.1,0,1.5,6.9,-.008],[T.ofertas-.1,0,-.3,7.6,.004],[T.ofertas+.25,0,.5,7.9,.012],[T.continuo-.75,0,.9,6.55,-.016],[T.continuo-.12,0,.6,6.65,-.012],[T.continuo+.3,-.1,-.3,6.7,.014],[T.genericos+.3,.1,-.45,6.75,-.01],[T.descontos-.15,0,-.3,6.9,-.004],
[T.descontos+.25,0,.7,7.7,.01],[T.descontos+1.05,0,.4,7.0,-.014],[T.agenda-.15,0,-.9,7.1,0],[T.agenda+.25,0,.5,7.9,.008],[T.avise+.05,-.3,-3.1,5.9,-.014],[T.so-.05,.12,-3.15,5.9,-.012],[T.primeira+.25,0,.5,7.3,.01],[T.traga-.2,0,.7,7.05,.014],
[T.traga+.15,0,-.9,7.6,-.01],[T.final-.45,0,-.95,6.6,.012],[T.final-.1,0,-.7,6.9,.008],[T.final+.3,0,1.2,7.4,-.01],[T.final+1.1,0,.05,7.9,0],[T.fim,0,0,7.6,0]];
function camera(t){let i=0;while(i<KC.length-2&&t>=KC[i+1][0])i++;const a=KC[i],b=KC[i+1],k=suave((t-a[0])/(b[0]-a[0])),x=mix(a[1],b[1],k)+.03*Math.sin(t*.9),y=mix(a[2],b[2],k)+.03*Math.sin(t*1.3+1),L=mix(a[3],b[3],k),z=L/(2*Math.tan(13*Math.PI/180)*W/H);cam.position.set(x+.55*Math.sin(t*.42+.6),y+.25*Math.sin(t*.33),z);cam.lookAt(x,y,0);cam.rotateZ(mix(a[4],b[4],k)+.005*Math.sin(t*.7))}
function monta(t){let r=0;for(const[b,f]of bat)if(t>b){const d=t-b;r+=f*Math.exp(-d*3.4)*Math.cos(d*9.5)}G.rotation.z=r;G.position.y=6.35;
 let i=fl.findIndex(f=>t<f.t0+f.d);fl.forEach((f,j)=>{f.o.m.visible=false;if(j>=i&&j<=i+1+(t>fl[i].t0?1:0)){f.o.z0=-(j-i)*.03;f.o.poe({...pose(f,t),vento:j===i?pose(f,t).vento:j===i+1?mix(.02,pose(f,t).vento,suave(clamp((t-fl[i].t0-fl[i].d*.5)/(fl[i].d*.5)))):.02})}});
 colam(t);move(t);if(t>T.agenda-1&&t<T.final+1)escreve(t);sombra(t);camera(t)}
// ---------- acumulação (borrão de movimento) e acabamento ----------
const rt=new THREE.WebGLRenderTarget(W,H,{type:THREE.HalfFloatType,samples:4}),ac2=new THREE.WebGLRenderTarget(W,H,{type:THREE.FloatType,depthBuffer:false});
const oc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2)),qs=new THREE.Scene();qs.add(quad);const vs='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const soma=new THREE.ShaderMaterial({uniforms:{m:{value:rt.texture},k:{value:1}},vertexShader:vs,fragmentShader:'uniform sampler2D m;uniform float k;varying vec2 v;void main(){gl_FragColor=vec4(texture2D(m,v).rgb*k,1.);}',blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,blendEquation:THREE.AddEquation,depthTest:false,depthWrite:false});
const fimM=new THREE.ShaderMaterial({uniforms:{m:{value:ac2.texture},s:{value:0}},vertexShader:vs,depthTest:false,fragmentShader:`uniform sampler2D m;uniform float s;varying vec2 v;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+s)*43758.5453);}
void main(){vec3 c=texture2D(m,v).rgb*EXPO;c=c/(1.+max(vec3(0.),c-.72)*.55);vec2 d=(v-.5)*vec2(.9,1.);c*=1.-.42*smoothstep(.12,.62,dot(d,d)*1.6);c=pow(max(c,0.),vec3(1./2.2));c=mix(c,c*c*(3.-2.*c),.22);c+=(h(gl_FragCoord.xy)-.5)*.022;gl_FragColor=vec4(c,1.);}`.replace('EXPO',(window.EXPO||.585).toFixed(3))});
R.autoClear=false;
window.quadro=(f,fps=30,S)=>{const t=f/fps,vivo=S||(fl.some(q=>t>q.t0-.05&&t<q.t0+q.d+.05)||AD.some(a=>t>a.t0-.3&&t<a.t0+.12||a.cai&&t>a.cai&&t<a.cai+.8)?16:mao.visible||(t>ESC[0]-.5&&t<CIR[1]+.6)?8:3);
 R.setRenderTarget(ac2);R.setClearColor(0,1);R.clear();for(let i=0;i<vivo;i++){monta(t+i/vivo*.5/fps);R.setRenderTarget(rt);R.setClearColor(0,1);R.clear();R.render(C,cam);R.setRenderTarget(ac2);quad.material=soma;soma.uniforms.k.value=1/vivo;R.render(qs,oc)}
 R.setRenderTarget(null);quad.material=fimM;fimM.uniforms.s.value=f%97;R.render(qs,oc);return R.domElement.toDataURL('image/jpeg',.95)};
document.title='ok';
