// node scripts/folhas.mjs [nomes...] : gera as folhas e os adesivos em public/tex
import {createRequire} from 'node:module';import {servir} from './servir.mjs';const {chromium}=createRequire('/opt/')('playwright');
const F=['atencao','semana','mes0','mes1','mes2','mes3','mes4','economizar','ofertas','descontos','agenda','final'],A=['organizador','vemai','continuo','genericos','etiqueta','lista'];
const s=await servir(),b=await chromium.launch(),p=await b.newPage({viewport:{width:1400,height:2000}});const so=process.argv.slice(2);
p.on('pageerror',e=>console.log(String(e)));
for(const n of [...F,...A])if(!so.length||so.includes(n)){await p.goto(`${s.url}/src/folhas.html?f=${n}`);await p.waitForFunction(()=>document.title==='ok',null,{timeout:9000});
 if(F.includes(n))await p.screenshot({path:`public/tex/${n}.jpg`,type:'jpeg',quality:95});else await p.locator('body>*').first().screenshot({path:`public/tex/${n}.png`,omitBackground:true})}
await b.close();s.fim();
