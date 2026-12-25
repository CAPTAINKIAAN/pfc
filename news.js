/* The News tab: The Daily Clinch, an 8-bit newspaper of a few short UFC headlines, each linking to the full story.
   The edition is data/news.json, written every morning from ESPN and MMA Junkie (tools/news.mjs lists and checks it).
   Anything newer that ESPN has put out since then is read straight from its feed and shown as "Just in".
   The picture is our own arcade fighter printed in ink, never a news photo. */
(()=>{
const FEED='https://site.api.espn.com/apis/site/v2/sports/mma/ufc/news?limit=20',HOUR=36e5,DAY=864e5,INK=[33,26,43],PAPER=[236,224,194],MID=[168,151,133];
let X,paper=null,late=[],read=0,busy=false,failed=false,drawn='';
const day=(d,o)=>new Date(d).toLocaleDateString('en-GB',{timeZone:'Europe/London',...o}),short=d=>day(d,{day:'numeric',month:'short'});
const safe=u=>/^https:\/\/(www\.espn\.com|sports\.yahoo\.com)\//.test(u||'')?u:'';
const storyId=u=>/\/id\/(\d+)/.exec(u)?.[1]||u;
const slug=s=>s.replace(/ł/g,'l').replace(/Ł/g,'L').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');

/* ESPN headlines newer than the edition. Lists it keeps re-dating, such as rankings, and video clips are left out */
const newer=(list,made,have)=>{const old=Date.now()-made>3*DAY;return(list||[]).filter(a=>a.type!=='Media'&&a.headline&&Date.parse(a.published)>made&&safe(a.links?.web?.href)&&!have.has(storyId(a.links.web.href))&&!/rankings|how to watch|schedule|odds|betting/i.test(a.headline)&&(a.categories||[]).some(c=>c.type==='league'&&c.leagueId===3321))
 .sort((a,b)=>Date.parse(b.published)-Date.parse(a.published)).slice(0,old?5:2).map(a=>({h:a.headline,src:'ESPN',at:a.published,url:a.links.web.href}))};
async function load(){if(busy||Date.now()-read<HOUR/4)return;busy=true;
 try{const r=await fetch('data/news.json');if(!r.ok)throw 0;paper=await r.json();failed=false;read=Date.now()}catch{failed=!paper}
 if(paper)try{const r=await fetch(FEED);if(!r.ok)throw 0;late=newer((await r.json()).articles,Date.parse(paper.made),new Set([paper.lead,...paper.briefs].map(s=>storyId(s.url))))}catch{/* the edition stands on its own */}
 busy=false;draw()}

/* one or two fighters in front of the cage, turned into three shades of newsprint */
const B=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
function picture(c,ids){const two=ids.length>1,w=c.width=two?168:132,h=c.height=104,g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;
 g.fillStyle='#fff';g.fillRect(0,0,w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++)if((x+y)%12===0||(x-y+1200)%12===0){g.fillStyle='#8c8c8c';g.fillRect(x,y,1,1)}
 g.fillStyle='#3a3a3a';g.fillRect(0,0,w,7);g.fillStyle='#fff';g.fillRect(0,7,w,1);
 const flip=s=>{const m=document.createElement('canvas');m.width=s.width;m.height=s.height;const q=m.getContext('2d');q.translate(s.width,0);q.scale(-1,1);q.drawImage(s,0,0);return m},l=ids.map((id,i)=>i?flip(Faceoff.sprite(id,'b')):Faceoff.sprite(id,'a')),at=two?[-6,w-102]:[Math.round((w-108)/2)];
 /* a pale edge keeps dark hair and shorts clear of the cage */
 l.forEach((s,i)=>{const m=document.createElement('canvas');m.width=s.width;m.height=s.height;const q=m.getContext('2d');q.drawImage(s,0,0);q.globalCompositeOperation='source-in';q.fillStyle='#fff';q.fillRect(0,0,m.width,m.height);for(const[x,y]of[[-2,0],[2,0],[0,-2],[-1,-1],[1,-1]])g.drawImage(m,at[i]+x,8+y);g.drawImage(s,at[i],8)});
 const d=g.getImageData(0,0,w,h),p=d.data;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,v=(p[i]*.3+p[i+1]*.59+p[i+2]*.11)/255,t=(B[(y%4)*4+x%4]+.5)/16-.5,k=Math.max(0,Math.min(2,Math.round(Math.pow(v,.8)*2+t*.7)));const o=[INK,MID,PAPER][k];p[i]=o[0];p[i+1]=o[1];p[i+2]=o[2];p[i+3]=255}
 g.putImageData(d,0,0)}

const line=s=>`${X.esc(s.src)}, ${short(s.at)}`,link=(s,cls)=>`<a${cls?` class="${cls}"`:''} href="${X.esc(safe(s.url))}" target="_blank" rel="noopener">`;
function draw(){const box=X.$('nw');if(!box||document.body.dataset.view!=='news')return;
 if(!paper){box.innerHTML=`<p class="soft">${failed?'The paper didn’t arrive. Reload the page to try again.':'Fetching the paper…'}</p>`;drawn='';return}
 const L=paper.lead,who=(L.who||[]).map(slug).filter(id=>window.Faceoff?.has(id)).slice(0,2);
 const html=`<article class="np"><header><p class="npd"><span>${day(paper.made,{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</span><span>Free</span></p><h2>The Daily Clinch</h2></header>
${late.length?`<section class="npj"><h3>Just in</h3><ul>${late.map(s=>`<li>${link(s)}<b>${X.esc(s.h)}</b><small>${line(s)}</small></a></li>`).join('')}</ul></section>`:''}
${link(L,'npl'+(who.length?'':' solo'))}${who.length?`<canvas role="img" aria-label="Arcade drawing of ${X.esc(L.who.filter(n=>who.includes(slug(n))).join(' and '))}"></canvas>`:''}<div><h3>${X.esc(L.h)}</h3><p>${X.esc(L.d)}</p><small>${line(L)}</small></div></a>
<ul class="npb">${paper.briefs.map(s=>`<li>${link(s)}<b>${X.esc(s.h)}</b><small>${line(s)}</small></a></li>`).join('')}</ul></article>`;
 if(html===drawn)return;drawn=html;box.innerHTML=html;const c=box.querySelector('canvas');if(c)picture(c,who)}
window.News={init(x){X=x;if(document.body.dataset.view==='news')this.show()},show(){if(!X)return;draw();load()}};
})();
