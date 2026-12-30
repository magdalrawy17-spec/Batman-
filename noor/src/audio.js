// موسيقى مولّدة بالكامل بالكود: بيانو ناعم + موج بحر
import song from './song.mp3';
import poem from './poem.mp3';
let ac, mus, master, rev, timer, next=0, bar=0, on=true, bright=0;
const hz=m=>440*2**((m-69)/12);
const prog=[[50,57,62,66,69],[47,54,59,62,69],[43,50,59,62,66],[45,52,57,61,64]];
const tune=[[78,0,76,74],[73,0,74,69],[71,0,74,78],[76,0,73,0],[81,0,78,76],[74,0,78,73],[71,74,79,78],[76,0,0,0]];
function note(m,t,len,g,type='triangle'){
  const o=ac.createOscillator(),o2=ac.createOscillator(),e=ac.createGain(),f=ac.createBiquadFilter();
  o.type=type;o2.type='sine';o.frequency.value=hz(m);o2.frequency.value=hz(m)*2.001;f.type='lowpass';f.frequency.value=1500+bright*900;
  const g2=ac.createGain();g2.gain.value=.22;o.connect(f);o2.connect(g2).connect(f);f.connect(e);
  e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(g,t+.012);e.gain.exponentialRampToValueAtTime(.0006,t+len);
  e.connect(mus);o.start(t);o2.start(t);o.stop(t+len);o2.stop(t+len);
}
function sched(){
  const B=.82;
  while(next<ac.currentTime+1.2){
    const c=prog[bar%4],t=next;
    [0,1,2,3,4,3,2,1].forEach((k,i)=>note(c[k],t+i*B/2,2.6,i?.07:.13));
    tune[bar%8].forEach((m,i)=>m&&note(m,t+i*B+(Math.random()*.02),3,.12,'sine'));
    next+=4*B;bar++;
  }
}
export function start(){
  if(ac)return;
  try{ac=new (window.AudioContext||window.webkitAudioContext)()}catch{return}
  master=ac.createGain();master.gain.value=on?.8:0;master.connect(ac.destination);
  try{navigator.audioSession.type='playback'}catch{}
  mus=ac.createGain();mus.connect(master);rev=ac.createConvolver();mus.connect(rev);const L=ac.sampleRate*3,b=ac.createBuffer(2,L,ac.sampleRate);
  for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<L;i++)d[i]=(Math.random()*2-1)*(1-i/L)**3}
  rev.buffer=b;const rg=ac.createGain();rg.gain.value=.45;rev.connect(rg).connect(master);
  const nb=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate),d=nb.getChannelData(0);let v=0;
  for(let i=0;i<d.length;i++){v=v*.96+(Math.random()*2-1)*.04;d[i]=v*3}
  const n=ac.createBufferSource();n.buffer=nb;n.loop=true;const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=700;
  const g=ac.createGain();g.gain.value=.09;const l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=.13;lg.gain.value=.06;l.connect(lg).connect(g.gain);l.start();
  n.connect(f).connect(g).connect(master);n.start();
  for(const k in clips){const c=clips[k];ac.decodeAudioData(c.data.slice().buffer).then(b=>{c.buf=b},()=>{})}
  next=ac.currentTime+.5;sched();timer=setInterval(()=>ac.state==='running'&&sched(),300);
  document.addEventListener('visibilitychange',()=>document.hidden?ac.suspend():ac.resume());
}
export function toggle(){on=!on;if(ac)master.gain.setTargetAtTime(on?.8:0,ac.currentTime,.08);return on}
export function ding(i){if(!ac)return;const m=[74,76,78,81,83,86,88,90,93,95][i%10];note(m,ac.currentTime,1.6,.16,'sine');note(m+7,ac.currentTime+.09,1.6,.1,'sine')}
export function chime(){if(!ac)return;bright=1;[74,78,81,86,90,93].forEach((m,i)=>note(m,ac.currentTime+i*.11,3,.14,'sine'))}

// المقاطع: الشعر ويا الطيارة، والأغنية ويا الخاتم. الموسيقى الهادئة تسكت وقتها وترجع بعدها
const clips={poem:{data:poem,dur:21.52},song:{data:song,dur:36.52}};
let cur=null,clk=null;
export const setClock=f=>clk=f; // للاختبار فقط
const now=()=>clk?clk():ac?ac.currentTime:performance.now()/1000;
export function play(name,loop){
  stop(.25);const c=clips[name];cur={c,t0:now(),loop};
  if(!ac)return;mus.gain.setTargetAtTime(0,ac.currentTime,.35);
  if(!c.buf)return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=c.buf;s.loop=!!loop;s.connect(g).connect(master);s.start();cur.s=s;cur.g=g;
}
export const left=()=>{if(!cur)return 0;const p=now()-cur.t0;return cur.loop?cur.c.dur-p%cur.c.dur:Math.max(0,cur.c.dur-p)};
export function unloop(){if(!cur||!cur.loop)return;const l=left();cur.loop=false;cur.t0=now()-(cur.c.dur-l);if(cur.s)cur.s.loop=false}
export function stop(f=.4){if(cur&&cur.s){cur.g.gain.setTargetAtTime(0,ac.currentTime,f/3);cur.s.stop(ac.currentTime+f*2)}cur=null}
export function calmMusic(){stop();if(ac)mus.gain.setTargetAtTime(1,ac.currentTime+.4,1.1)}
export function probe(){const a=ac.createAnalyser();master.connect(a);const d=new Float32Array(2048);return()=>{a.getFloatTimeDomainData(d);return{state:ac.state,poem:clips.poem.buf?.duration,song:clips.song.buf?.duration,rms:Math.sqrt(d.reduce((s,x)=>s+x*x,0)/2048),mus:mus.gain.value}}} // للاختبار
