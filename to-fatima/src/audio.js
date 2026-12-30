import song from './piano.mp3';
import kiss from './painting.mp3';
import film from './film.mp3';
let ac,master,rev,on=true,loop=null,raw=null;
// الموسيقى الخلفية: ملف وحده حتى تفتح الصفحة بسرعة. توكف وقت العزف وترجع بعده
let bg=null,bgG=null,bgOn=true,bgT=0;
fetch('music.mp3').then(r=>r.ok?r.blob():Promise.reject()).then(b=>{bg=new Audio(URL.createObjectURL(b));bg.loop=true;bgPlay()}).catch(()=>{});
function bgPlay(){if(!ac||!bg||!bgOn)return;if(!bgG){bgG=ac.createGain();bgG.gain.value=0;ac.createMediaElementSource(bg).connect(bgG).connect(master)}
  if(bg.paused&&!document.hidden)bg.play().then(()=>bgOn?bgG.gain.setTargetAtTime(.8,ac.currentTime,.9):bg.pause(),()=>{})}
export function music(v){if(bgOn===v)return;bgOn=v;clearTimeout(bgT);if(v){bgPlay();if(bgG)bgG.gain.setTargetAtTime(.8,ac.currentTime,.9)}else if(bgG){bgG.gain.setTargetAtTime(0,ac.currentTime,.3);bgT=setTimeout(()=>!bgOn&&bg.pause(),1600)}}
for(const e of['pointerup','click'])addEventListener(e,()=>{if(ac){if(ac.state!=='running')ac.resume();bgPlay()}});
// أغنية العزف: وقت كل نغمة تنضغط بالتسجيل (ثواني). إيقاعها حر، لهذا الأوقات مو متساوية
const CUE=[.12,.59,1.24,1.81,2.18,2.88,3.66,4.57,4.99,5.6,6.16,6.51,7.23,8.13,9.31,9.78,10.44,11.04,12.03,12.87,13.84,14.27,15.52,15.92];
// لفّة نظيفة: ذيل المقطع يتداخل ويا بدايته
function mkLoop(x,s0,len,f){const sr=x.sampleRate,s=Math.round(s0*sr),N=Math.min(Math.round(len*sr),x.length-s),F=Math.min(f*sr|0,x.length-s-N),o=ac.createBuffer(x.numberOfChannels,N,sr);
  for(let c=0;c<x.numberOfChannels;c++){const a=x.getChannelData(c),q=o.getChannelData(c);for(let i=0;i<N;i++)q[i]=a[s+i];for(let i=0;i<F;i++){const k=i/F;q[i]=a[s+i]*Math.sqrt(k)+a[s+N+i]*Math.sqrt(1-k)}}return o}
const tidy=x=>mkLoop(x,.03,x.duration-.69,.6);
export function start(){
  if(ac){if(ac.state!=='running')ac.resume();bgPlay();return}
  try{ac=new (window.AudioContext||window.webkitAudioContext)()}catch{return}
  try{navigator.audioSession.type='playback'}catch{}
  master=ac.createGain();master.gain.value=on?.85:0;master.connect(ac.createDynamicsCompressor()).connect(ac.destination);
  rev=ac.createConvolver();const L=ac.sampleRate*2.6|0,b=ac.createBuffer(2,L,ac.sampleRate);
  for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<L;i++)d[i]=(Math.random()*2-1)*(1-i/L)**3.2}
  rev.buffer=b;const g=ac.createGain();g.gain.value=.32;rev.connect(g).connect(master);
  // هوا الشتا
  const nb=ac.createBuffer(1,ac.sampleRate*5,ac.sampleRate),d=nb.getChannelData(0);let v=0;for(let i=0;i<d.length;i++){v=v*.97+(Math.random()*2-1)*.03;d[i]=v*3}
  const n=ac.createBufferSource();n.buffer=nb;n.loop=true;const f=ac.createBiquadFilter();f.type='bandpass';f.frequency.value=420;f.Q.value=.8;const w=ac.createGain();w.gain.value=.07;
  const l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=.09;lg.gain.value=.05;l.connect(lg).connect(w.gain);l.start();n.connect(f).connect(w).connect(master);n.start();
  ac.decodeAudioData(song.slice().buffer).then(x=>{raw=x;loop=tidy(x);if(free)resume()},()=>{});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){ac.suspend();bg&&bg.pause()}else{ac.resume();bgPlay()}});bgPlay();
}
// أغاني اللوحات: تلف بنعومة لحد ما تكمّل
let cl=null;const CL={kiss,film},buf={};
export async function clip(k){if(cl){const c=cl;cl=null;c.g.gain.setTargetAtTime(0,ac.currentTime,.35);if(c.s.buffer)c.s.stop(ac.currentTime+2.5)}
  if(!k||!ac||!CL[k])return;const me=cl={g:ac.createGain(),s:ac.createBufferSource()};me.g.gain.value=0;me.g.connect(master);me.s.connect(me.g);
  try{buf[k]??=await ac.decodeAudioData(CL[k].slice().buffer)}catch{return}
  const x=buf[k],o=k==='kiss'?mkLoop(x,.0697,11.6892,.5):tidy(x); // أغنية اللوحة الصفراء: 6 مازورات بالضبط
  me.s.buffer=o;me.s.loop=true;me.s.start();if(cl===me)me.g.gain.setTargetAtTime(.9,ac.currentTime,.25);else me.s.stop()}
export function toggle(){on=!on;if(ac)master.gain.setTargetAtTime(on?.85:0,ac.currentTime,.08);return on}
// صوت بيانو: توافقيات تخفت
export function note(m,vel=.5,delay=0){
  if(!ac)return;const t=ac.currentTime+delay,f=440*2**((m-69)/12),o=ac.createGain(),lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(Math.min(9000,f*9),t);lp.frequency.exponentialRampToValueAtTime(f*2.2,t+1.6);o.connect(lp);lp.connect(master);lp.connect(rev);
  const life=Math.min(4.5,3.2*(261/f)**.4);[1,.55,.3,.18,.1,.06].forEach((a,i)=>{const k=i+1;if(f*k>16000)return;const s=ac.createOscillator(),g=ac.createGain();s.frequency.value=f*k*Math.sqrt(1+.0004*k*k);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a*vel*.34,t+.004);g.gain.exponentialRampToValueAtTime(a*vel*.12,t+.35/k**.4);g.gain.exponentialRampToValueAtTime(.0001,t+life/k**.6);s.connect(g).connect(o);s.start(t);s.stop(t+life)});
}
export const chord=(a,v=.2,roll=.03)=>a.forEach((m,i)=>note(m,v,i*roll));
export const shimmer=()=>[86,90,93,98,102,105,110].forEach((m,i)=>note(m,.16,i*.075));

// العزف: كل ضغطة تمشّي الأغنية للنغمة الجاية، وإذا ماكو ضغطة توكف وتنتظر
let fed=0,src=null,sg=null,t0=0,from=0,free=false;
const lim=()=>fed<CUE.length?CUE[fed]-.1:1e9,pos=()=>src?from+ac.currentTime-t0:lim();
function resume(){const b=free?loop:raw;if(!ac||!b||src)return;sg=ac.createGain();const n=ac.currentTime+.01;from=free?0:Math.max(0,CUE[fed-1]-.03);sg.gain.setValueAtTime(0,n);sg.gain.linearRampToValueAtTime(1,n+(free?.6:.015));sg.connect(master);
  src=ac.createBufferSource();src.buffer=b;src.loop=free;src.connect(sg);src.start(n,from);t0=n}
function release(tail=.045){if(!src)return;const n=ac.currentTime;sg.gain.setTargetAtTime(0,n,tail);const s=sg,r=ac.createGain();r.gain.value=.5;s.connect(r).connect(rev);src.stop(n+tail*7);src=null;sg=null}
export const ready=()=>!ac||!raw||!src||lim()-pos()<.4; // وقت المفتاح الجاي
export function step(){if(fed>=CUE.length||!ready())return false;fed++;if(ac&&raw&&!src)resume();return true}
export function tick(){if(src&&!free&&pos()>lim())release();return !src&&fed>0}
export function setFree(){release(.3);free=true;resume()}
export function reset(){release(.4);fed=0;free=false}
export const probe=()=>{const a=ac.createAnalyser();a.fftSize=8192;master.connect(a);return()=>{const d=new Float32Array(8192);a.getFloatTimeDomainData(d);return{state:ac.state,clip:cl&&+cl.g.gain.value.toFixed(2),bg:bg&&{t:+bg.currentTime.toFixed(1),paused:bg.paused,g:+(bgG?.gain.value||0).toFixed(2),d:bg.duration},len:loop?.duration,fed,pos:+pos().toFixed(2),playing:!!src,rms:+Math.sqrt(d.reduce((s,x)=>s+x*x,0)/8192).toFixed(3)}}};
