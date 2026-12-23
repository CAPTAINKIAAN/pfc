/* Sound for the site. Everything here is original and made live by the browser, so there are no audio files to load.
   To use your own audio instead, put the file in a "sounds" folder and name it here, for example  bid:'sounds/bid.mp3'
   Names: theme, tap, page, lot, turn, bid, out, sold, tick, save, no, open */
(()=>{
const FILES={};
const get=(k,d)=>{try{return localStorage.getItem(k)??d}catch{return d}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
let ac=null,out,mus,fxg,music=get('pfc-music','0')==='1',fx=get('pfc-fx','1')==='1',noise,timer=0,step=0,next=0,quick=false;const buf={},last={};
const hz=n=>{const m=/^([A-G])(#?)(\d)$/.exec(n);return 440*2**(({C:-9,D:-7,E:-5,F:-4,G:-2,A:0,B:2}[m[1]]+(m[2]?1:0)+(m[3]-4)*12)/12)};
function rig(c){ac=c;out=c.createDynamicsCompressor();out.connect(c.destination);mus=c.createGain();mus.gain.value=.5;mus.connect(out);fxg=c.createGain();fxg.gain.value=1.7;fxg.connect(out);
 noise=c.createBuffer(1,c.sampleRate/2,c.sampleRate);const d=noise.getChannelData(0);let v=0;for(let i=0;i<d.length;i++){if(i%4===0)v=Math.random()*2-1;d[i]=v}
 for(const[k,u]of Object.entries(FILES))fetch(u).then(r=>r.arrayBuffer()).then(b=>c.decodeAudioData(b)).then(b=>{buf[k]=b;if(k==='theme'&&timer){stop();play()}}).catch(()=>{})}
function tone(f,t,len,vol,type='square',to=fxg,end){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(end)o.frequency.exponentialRampToValueAtTime(end,t+len);g.gain.setValueAtTime(vol,t);g.gain.setValueAtTime(vol*.8,t+len*.5);g.gain.exponentialRampToValueAtTime(.0008,t+len);o.connect(g).connect(to);o.start(t);o.stop(t+len+.02)}
function hiss(t,len,vol,hp=1000,to=fxg){const s=ac.createBufferSource(),g=ac.createGain(),f=ac.createBiquadFilter();s.buffer=noise;f.type='highpass';f.frequency.value=hp;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0008,t+len);s.connect(f).connect(g).connect(to);s.start(t,Math.random()*.2);s.stop(t+len+.01)}
/* ringside bell: a few clashing high partials that die away */
const bell=(t,v=.05)=>{for(const[f,k,l]of[[880,1,.9],[1318,.6,.7],[2217,.45,.5],[2960,.25,.3]])tone(f,t,l,v*k,'triangle');hiss(t,.03,v*.8,3000)};
const run=(l,t,gap,len,v)=>l.forEach((n,i)=>tone(hz(n),t+i*gap,len,v));
const FX={
tap:t=>tone(620,t,.05,.035),
page:t=>{tone(hz('E5'),t,.05,.045);tone(hz('A5'),t+.05,.08,.045)},
lot:t=>{bell(t);bell(t+.22)},
turn:t=>run(['E5','B5','E6','B5','E6'],t,.1,.13,.08),
bid:t=>{tone(hz('B5'),t,.07,.07);tone(hz('E6'),t+.07,.26,.07)},
out:t=>tone(330,t,.22,.06,'square',fxg,130),
sold:t=>{hiss(t,.12,.2,300);tone(150,t,.14,.25,'triangle',fxg,50);run(['C5','E5','G5'],t+.14,.09,.11,.075);tone(hz('C6'),t+.41,.5,.075);tone(hz('E5'),t+.41,.5,.05);tone(hz('G5'),t+.41,.5,.05)},
open:t=>{hiss(t,.5,.1,400);tone(65,t,1.6,.3,'triangle');tone(110,t,.9,.05,'square',fxg,440);for(let i=0;i<8;i++)hiss(t+i*.11,.08,.03+i*.012,1500);run(['A4','A4','A4'],t+.95,.12,.1,.07);for(const n of['A4','C#5','E5','A5'])tone(hz(n),t+1.35,1.1,.045);bell(t+1.35);bell(t+1.6)},
tick:t=>tone(1040,t,.06,.09),
save:t=>run(['G5','C6','E6','G6'],t,.06,.1,.05),
no:t=>{tone(170,t,.12,.07);tone(130,t+.13,.2,.07)}};
function fxPlay(k){if(!fx||ac?.state!=='running')return;const now=ac.currentTime;if(now-(last[k]??-1)<.06)return;last[k]=now;if(buf[k]){const s=ac.createBufferSource();s.buffer=buf[k];s.connect(fxg);s.start();return}FX[k]?.(now+.005)}
/* theme: 16 bars in A minor, eight eighth-notes a bar. A dot holds the note before it */
const LEAD=['A4 . C5 . E5 . D5 C5','C5 . A4 . F5 . E5 D5','E5 . G5 . E5 . D5 C5','D5 . B4 . G4 . B4 D5','A4 . C5 . E5 . A5 G5','F5 . A5 . F5 . E5 D5','G5 . F5 . D5 . B4 D5','E5 . . . G#4 . B4 .','A5 . . G5 F5 . C5 .','B5 . . A5 G5 . D5 .','C6 . B5 . A5 . E5 .','A5 . . . . . G5 A5','A5 . . G5 F5 . A5 .','G5 . . F5 D5 . G5 .','G#5 . B5 . E5 . G#5 .','B5 . . . E5 D5 C5 B4'].flatMap(b=>b.split(' '));
const CH={Am:['A2','A4','C5','E5'],F:['F2','A4','C5','F5'],C:['C3','G4','C5','E5'],G:['G2','G4','B4','D5'],E:['E2','G#4','B4','E5']},BARS='Am F C G Am F G E F G Am Am F G E E'.split(' ');
const beat=()=>quick?.2:.232; /* seconds per eighth note */
function note(i,t){const e=beat(),b=BARS[i>>3],c=CH[b],k=i%8,n=LEAD[i];
 if(n!=='.'){let h=1;while(i+h<LEAD.length&&LEAD[i+h]==='.')h++;const f=hz(n);tone(f,t,e*h*.92,.075,'square',mus);tone(f*1.004,t+e*.75,e*h*.7,.02,'square',mus)}
 tone(hz(c[0])*(k%2?2:1),t,e*.85,.2,'triangle',mus);
 for(let j=0;j<2;j++)tone(hz(c[1+(k*2+j)%3]),t+j*e/2,e*.4,.018,'square',mus);
 if(k===0||k===4||k===5&&i>63)tone(150,t,.13,.3,'triangle',mus,42);
 if(k===2||k===6)hiss(t,.12,.11,900,mus);hiss(t,.03,k%2?.025:.045,6000,mus);if(i%64>=60)hiss(t+e/2,.07,.09,1200,mus)}
let src=null;
function play(){if(timer||!music||ac?.state!=='running'||document.hidden)return;if(buf.theme){src=ac.createBufferSource();src.buffer=buf.theme;src.loop=true;src.connect(mus);src.start();timer=-1;return}
 next=ac.currentTime+.06;timer=setInterval(()=>{if(next<ac.currentTime-.3)next=ac.currentTime+.05;while(next<ac.currentTime+.18){note(step,next);step=(step+1)%LEAD.length;next+=beat()}},40)}
function stop(){if(timer>0)clearInterval(timer);timer=0;try{src?.stop()}catch{}src=null;if(ac){const g=mus;g.gain.setTargetAtTime(0,ac.currentTime,.03);mus=ac.createGain();mus.gain.value=.5;mus.connect(out);setTimeout(()=>g.disconnect(),400)}}
/* browsers keep sound off until the first tap, click or key press */
function wake(){try{if(!ac)rig(new(window.AudioContext||window.webkitAudioContext)());if(ac.state!=='running')ac.resume().then(play);else play()}catch{}}
for(const e of['pointerdown','click','keydown'])addEventListener(e,wake,true);
document.addEventListener('visibilitychange',()=>document.hidden?stop():play());
const mb=document.getElementById('sndm'),fb=document.getElementById('sndf'),show=()=>{mb.setAttribute('aria-pressed',music);fb.setAttribute('aria-pressed',fx);mb.title=music?'Turn the music off':'Turn the music on';fb.title=fx?'Turn sound effects off':'Turn sound effects on'};show();
mb.onclick=()=>{music=!music;put('pfc-music',music?'1':'0');show();if(music){step=0;play()}else stop()};
fb.onclick=()=>{fx=!fx;put('pfc-fx',fx?'1':'0');show();fxPlay('save')};
document.addEventListener('click',e=>{const x=e.target.closest?.('button,a,summary,[role=option]');if(!x||x.id==='sndf'||x.id==='sndm')return;fxPlay(x.closest('nav')?'page':'tap')});
window.Sound={fx:fxPlay,get on(){return fx},hush(v){if(mus&&ac)mus.gain.setTargetAtTime(v?.0001:.5,ac.currentTime,.08)},fast(v){quick=v},say(m){if(/didn’t|couldn’t|isn’t|wasn’t|can’t|wrong|taken|limit|closed|needs? |first\.|^Add |^Enter |^Write /i.test(m))fxPlay('no');else if(/saved|picks|joined|welcome|added|ready|applied|updated/i.test(m))fxPlay('save')},_test:{rig,note,FX,LEAD,BARS,beat,state:()=>({music,fx,playing:!!timer,ac:ac?.state})}};
})();
