// باركود على شكل قلب: مربع QR مدوّر 45° + نصفين دائرة مزخرفة
import QR from 'qrcode';import jsqr from 'jsqr';import {createRequire} from 'module';import fs from 'fs';
import {PNG} from 'pngjs';import C from './config.js';
const q=QR.create(C.url,{errorCorrectionLevel:"Q"}),n=q.modules.size,m=4,T=n+2*m;let seed=5;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
let d='';const cell=(x,y)=>d+=`M${x-.01} ${y-.01}h1.02v1.02h-1.02z`;
for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.modules.get(y,x))cell(x+m,y+m);
const R=T/2; // الفصّان فوق الضلعين العلويين
for(let y=-Math.ceil(R);y<T;y++)for(let x=-Math.ceil(R);x<T;x++){if(x>=0&&y>=0)continue;const a=y<0&&Math.hypot(x+.5-R,y+.5)<R-.9,b=x<0&&Math.hypot(x+.5,y+.5-R)<R-.9;if((a||b)&&rnd()<.42)cell(x,y)}
const w=T*1.95;
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200" viewBox="${-w/2} ${-w/2} ${w} ${w}"><rect x="${-w/2}" y="${-w/2}" width="${w}" height="${w}" fill="#fff"/><g transform="translate(0 ${T*.1}) rotate(45) translate(${-R} ${-R})"><path d="M${T} 0V${T}H0A${R} ${R} 0 0 1 0 0A${R} ${R} 0 0 1 ${T} 0Z" fill="#fff" stroke="#c2255c" stroke-width="1.1" stroke-linejoin="round"/><path d="${d}" fill="#c2255c"/></g></svg>`;
fs.writeFileSync('../qr.svg',svg);
const {chromium}=createRequire(import.meta.url)('playwright');const b=await chromium.launch(),p=await b.newPage({viewport:{width:1200,height:1200}});await p.setContent(`<body style="margin:0">${svg}`);await p.screenshot({path:'../qr.png'});await b.close();
const g=PNG.sync.read(fs.readFileSync('../qr.png'));console.log('QR يقرأ:',jsqr(new Uint8ClampedArray(g.data),g.width,g.height)?.data);
