const {chromium}=require('playwright');const F='/home/user/Batman-/.claude/skills/khaam-whatif/fonts/';
const css=`@font-face{font-family:L;src:url(file://${F}Lalezar-Regular.ttf)}@font-face{font-family:B;src:url(file://${F}BalooBhaijaan2.ttf);font-weight:400 800}body{margin:0;background:#000}`;
const zig=(x,b,s)=>[0,1,2,3].map(i=>`<rect x="${x-(300-i*66)*s}" y="${b-(i+1)*92*s}" width="${(600-i*132)*s}" height="${84*s}"/>`).join('')+`<path d="M${x-26*s} ${b-8*s} L${x-14*s} ${b-368*s} L${x+14*s} ${b-368*s} L${x+26*s} ${b-8*s}Z"/>`;
const palm=(x,b,s)=>`<path d="M${x-13*s} ${b} L${x-8*s} ${b-330*s} L${x+8*s} ${b-330*s} L${x+13*s} ${b}Z"/>`+[-160,-128,-96,-62,-34,-4].concat([-178]).map(a=>{const r=a*Math.PI/180,ex=x+Math.cos(r)*165*s,ey=b-330*s+Math.sin(r)*120*s+Math.abs(Math.cos(r))*80*s,mx=x+Math.cos(r)*95*s,my=b-345*s+Math.sin(r)*150*s;return `<path d="M${x} ${b-330*s} Q${mx} ${my} ${ex} ${ey}" fill="none" stroke="#fff" stroke-width="${24*s}" stroke-linecap="round"/>`}).join('');
const wedge=(x,y,a,s)=>`<path transform="translate(${x} ${y}) rotate(${a}) scale(${s})" d="M-13 -20 L13 -20 L3 -4 L2 34 L-2 34 L-3 -4Z"/>`;
let row='';for(const y of [452,985])for(let i=0;i<44;i++){const x=36+i*58;row+=wedge(x,y,[0,-90,0,45,0,-90][(i*7+(y>600?3:0))%6],.8)}
const svg=h=>`<svg xmlns="http://www.w3.org/2000/svg" width="2560" height="1440" fill="#fff">${h}</svg>`;
const L={scene:svg(zig(2290,925,.78)+palm(2020+60,925,.0001)+palm(130,925,.95)+palm(330,925,.72)),line:svg(row+'<rect x="0" y="1160" width="2560" height="34"/><rect x="0" y="246" width="2560" height="34"/><rect x="0" y="929" width="470" height="13"/><rect x="2060" y="929" width="500" height="13"/>'),
 title:`<div dir="rtl" style="position:absolute;left:1120px;width:930px;top:478px;text-align:center;font:300px/300px L;color:#fff">حمورابي</div>`};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:2560,height:1440}});
 if(process.argv[2]==='final'){await p.goto('file://'+__dirname+'/masks.html');await p.setContent(`<style>${css}</style>`);}
 require('fs').writeFileSync(__dirname+'/b.html',`<style>${css}</style><div id=r></div>`);await p.goto('file://'+__dirname+'/b.html');
 const jobs=process.argv[2]==='final'?{final:`<img src="banner0.png" style="position:absolute"><div dir="rtl" style="position:absolute;left:1120px;width:930px;top:838px;text-align:center;font:800 58px/80px B;color:#FFF3D2;text-shadow:0 4px 14px #000,0 0 3px #000">شنو يصير لو…؟ قصص وشرح بالعراقي</div>`}:L;
 for(const k in jobs){await p.evaluate(h=>{document.getElementById('r').innerHTML=h},jobs[k]);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);await p.screenshot({path:__dirname+'/b_'+k+'.png'})}await b.close()})();
