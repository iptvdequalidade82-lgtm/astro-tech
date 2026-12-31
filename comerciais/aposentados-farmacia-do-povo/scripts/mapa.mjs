// Gera som/mapa-efeitos.csv a partir dos próprios eventos da animação (src/cena.js).
import {createRequire} from 'node:module';import fs from 'node:fs';import {servir} from './servir.mjs';const {chromium}=createRequire('/opt/')('playwright');
const s=await servir(),b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await b.newPage();await p.goto(s.url+'/src/cena.html');await p.waitForFunction(()=>document.title==='ok',null,{timeout:60000});
const E=await p.evaluate(()=>import('/src/cena.js').then(m=>m.EVENTOS()));await b.close();s.fim();const {T}=await import(process.cwd()+'/src/tempo.js');
const L=[[.06,'iu_hit',-9,'folhinha bate na parede'],[T.chapada,'camera',-15,'Chapada Gaúcha']];let i=0,j=0;const troca=['iu_woosh2','woosh','iu_deepwoosh'];
for(const[t,n]of E){if(n.startsWith('folha:mes')&&n!=='folha:mes4')L.push([t,i%2?'swish':'iu_woosh1',-8,'mês arrancado']),i++;
 else if(n==='folha:agenda')L.push([t,'woosh',-9,'última folha arrancada'],[t+.2,'impacto_grave',-3,'logo'],[t+.24,'th_glass',-15,'brilho na logo']);
 else if(n.startsWith('folha'))L.push([t,troca[j++%3],-9,n.replace(':',' arrancada: ')]);
 else if(n==='adesivo:ofertas'||n==='adesivo:semana')L.push([t,i++%2?'pop_lo':'pop_hi',-6,'colou no papel'],[t,'impacto_grave',-11,'peso da batida']);
 else if(n==='adesivo:descontos')L.push([t,i++%2?'pop_lo':'pop_hi',-8,'etiqueta de desconto']);
 else if(n==='adesivo:agenda')L.push([t-.1,'iu_woosh1',-10,'lista entra'],[t,'th_key1',-6,'lista cola']);
 else if(n==='escreve')L.push([t+.05,'swish',-15,'pincel escreve'],[t+.5,'swish',-17,'pincel escreve']);else if(n==='circulo')L.push([t+.25,'iu_woosh2',-12,'pincel circula'],);else if(n==='fimcirculo')L.push([t,'pop_lo',-9,'círculo fechado'])}
L.push([T.economizar,'cash',-17,'economizar']);L.sort((a,b)=>a[0]-b[0]);fs.writeFileSync('som/mapa-efeitos.csv','tempo;efeito;volume;momento\n'+L.map(l=>[l[0].toFixed(3),...l.slice(1)].join(';')).join('\n')+'\n');console.log(L.length,'efeitos');
