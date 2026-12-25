/* The Christmas look: falling snow, snowy roofs and coloured lights. It switches itself on every 25 November and off after 31 December, UK time;
   change FROM and TO to move it. Outside those dates window.Xmas doesn't exist, and skyline.js and arena.js draw as normal. Must load before both. */
(()=>{
const FROM='11-25',TO='12-31',day=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/London'}).slice(5);
if(day<FROM||day>TO)return;
const R=Math.round,BULB=[['#ff4d5e','#ffc2c8'],['#ffc93c','#fff3c4'],['#37d67a','#c8ffdd'],['#4fb4ff','#d3ecff'],['#ff7ad1','#ffd9f1']],still=matchMedia('(prefers-reduced-motion:reduce)').matches;
let sd=5;const rnd=()=>(sd=sd*16807%2147483647)/2147483647,FL=[...Array(700)].map(()=>[rnd(),rnd(),.35+rnd()*.8,rnd()*60,rnd()<.16?2:1]);
/* flakes are placed from the clock alone, so there is nothing to keep between frames */
const snow=(g,w,h,t,gap)=>{const n=Math.min(FL.length,R(w*h/gap));for(let i=0;i<n;i++){const[x,y,v,s,z]=FL[i];g.fillRect(R(x*w+t*v*.25+Math.sin((t+s)/11)*2.5)%w,R(y*h+t*v)%h,z,z)}};
/* a wire hanging between two points; returns where its bulbs go */
const hang=(g,x0,y0,x1,y1,sag,gap,wire)=>{const n=Math.max(1,R(Math.abs(x1-x0))),out=[],k=Math.max(1,R(n/gap));g.fillStyle=wire;const at=f=>[R(x0+(x1-x0)*f),R(y0+(y1-y0)*f+sag*4*f*(1-f))];for(let i=0;i<=n;i++)g.fillRect(...at(i/n),1,1);for(let i=0;i<k;i++)out.push(at((i+.5)/k));return out};
const bulbs=(g,list,t,w,h)=>list.forEach(([x,y],i)=>{const[c,l]=BULB[i%5],on=(i*3+(t/9|0))%4>0;g.globalAlpha=on?.22:0;g.fillStyle=c;g.fillRect(x-2,y,w+4,h+2);g.fillRect(x-1,y-1,w+2,h+4);g.globalAlpha=on?1:.45;g.fillRect(x,y+1,w,h);g.globalAlpha=1;if(on){g.fillStyle=l;g.fillRect(x,y+1,1,1)}});
let rail=[];
window.Xmas={
 /* snow on whatever was drawn since `was` was taken: the top edge of each column, leaving masts and spokes bare */
 snap:(c,w,h)=>c.getImageData(0,0,w,h),
 roofs(c,w,h,was){const a=was.data,b=c.getImageData(0,0,w,h).data,top=[];for(let x=0;x<w;x++){let y=0;for(;y<h;y++){const i=(y*w+x)*4;if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2])break}top.push(y)}
  top.forEach((y,x)=>{if(y>=h-2||(Math.abs(y-(top[x-1]??y))>3&&Math.abs(y-(top[x+1]??y))>3))return;c.fillStyle='#f4f8ff';c.fillRect(x,y-1,1,2);c.fillStyle='#b4c3ee';c.fillRect(x,y+1,1,(x*7)%5<2?2:1)})},
 /* lights along the back fence, and snow on its posts; the first and last posts stand in front of their neighbours, so they're left out */
 fence(c,all,up){const posts=all.slice(1,-1);rail=[];posts.forEach(([x,y],i)=>{if(i){const[a,b]=posts[i-1];rail.push(...hang(c,a,b-up-4,x,y-up-4,5,11,'#0f3d2a'))}});for(const[x,y]of posts){c.fillStyle='#f4f8ff';c.fillRect(x-4,y-up-8,9,2);c.fillRect(x-3,y-up-9,7,1);c.fillStyle='#b4c3ee';c.fillRect(x-3,y-up-6,3,1)}},
 scene(g,w,h,t,cage){if(cage)bulbs(g,rail,t,2,2);g.fillStyle='#f4f8ff';snow(g,w,h,t,420)}};
/* the rest of the page: a string of lights along the top, faint snow behind everything, and a drift on the footer */
document.head.insertAdjacentHTML('beforeend',`<style>#xsnow{position:fixed;left:0;top:0;width:100%;height:100vh;height:100lvh;z-index:-1}#xlights{position:absolute;left:0;top:0;width:100%;height:30px}#xdrift{position:absolute;left:0;bottom:100%;width:100%;height:24px}#xsnow,#xlights,#xdrift{pointer-events:none;image-rendering:pixelated}body #top>header .band{padding-top:36px}html body[data-view=auction] #scene{height:calc(clamp(610px,56vw,690px) + 18px)}html body[data-view=home] #scene{height:calc(clamp(560px,86vh,860px) + 18px)}footer{position:relative;border-top:3px solid #b4c3ee}</style>`);
const add=(id,box)=>{const c=document.createElement('canvas');c.id=id;c.setAttribute('aria-hidden','true');box.prepend(c);return[c,c.getContext('2d')]};
const[sc,sg]=add('xsnow',document.body),[lc,lg]=add('xlights',document.querySelector('#top>header')),[dc,dg]=add('xdrift',document.querySelector('footer'));
let t=0,last=0,wide=0,wire=null,line=[];
const page=()=>{sg.clearRect(0,0,sc.width,sc.height);sg.fillStyle='#6f65ab';snow(sg,sc.width,sc.height,t,950)};
const lights=()=>{lg.clearRect(0,0,lc.width,lc.height);lg.drawImage(wire,0,0);bulbs(lg,line,t,2,3)};
const size=()=>{if(innerWidth===wide&&sc.clientHeight<=sc.height*4)return;wide=innerWidth;sc.width=Math.ceil(sc.clientWidth/4);sc.height=Math.ceil(sc.clientHeight/4);
 const w=lc.width=dc.width=Math.ceil(lc.clientWidth/3);lc.height=10;dc.height=8;wire=document.createElement('canvas');wire.width=w;wire.height=10;line=[];const n=Math.max(2,R(w/44)),g=wire.getContext('2d');for(let i=0;i<n;i++)line.push(...hang(g,w*i/n,0,w*(i+1)/n,0,4,11,'#2f8a5b'));
 for(let x=0;x<w;x++){const y=R(4-2*Math.sin(x/17)-1.6*Math.sin(x/7+2));dg.fillStyle='#f4f8ff';dg.fillRect(x,y,1,8);dg.fillStyle='#b4c3ee';dg.fillRect(x,y+3,1,8)}
 page();lights()};
size();addEventListener('resize',size);
const loop=n=>{requestAnimationFrame(loop);if(document.hidden||n-last<72)return;last=n;t++;page();if(t%9===0)lights()};if(!still)requestAnimationFrame(loop);
})();
