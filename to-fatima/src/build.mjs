import {build} from 'esbuild';
import fs from 'fs';
const r=await build({entryPoints:['main.js'],bundle:true,minify:true,format:'iife',write:false,charset:'utf8',loader:{'.mp3':'binary','.jpg':'dataurl'},target:'es2020'});
const f=(fam,p,w)=>`@font-face{font-family:"${fam}";font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(`node_modules/@fontsource/${p}/files/${p}-arabic-${w}-normal.woff2`).toString('base64')}) format("woff2")}`;
const fonts=[f('Aref Ruqaa','aref-ruqaa',700),f('Amiri','amiri',400),f('Amiri','amiri',700)].join('\n');
fs.writeFileSync('../index.html',fs.readFileSync('template.html','utf8').replace('/*FONTS*/',()=>fonts).replace('/*BUNDLE*/',()=>r.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')));
console.log((fs.statSync('../index.html').size/1024|0)+' KB');
