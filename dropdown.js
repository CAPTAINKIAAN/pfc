/* Pixel drop-down lists. Replaces the browser's own list for every <select> and for text boxes with data-list="id of a <datalist>".
   The original control keeps its value and events, so the rest of the site doesn't need to know about this. */
(()=>{
const pop=document.createElement('div');pop.id='dd';pop.setAttribute('role','listbox');pop.setAttribute('aria-label','Choices');pop.hidden=true;
let el=null,rows=[],at=-1;
const flat=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9 ]+/g,' ');
const isSel=x=>x?.tagName==='SELECT',target=e=>e.target.closest?.('select,input[data-list]');
const all=()=>isSel(el)?[...el.options].map(o=>({v:o.value,t:o.text,off:o.disabled})):[...document.getElementById(el.dataset.list).options].map(o=>({v:o.value,t:o.dataset.t||o.value,s:o.dataset.s}));
function mark(i,scroll){pop.children[at]?.classList.remove('on');at=i;const c=pop.children[i];if(!c)return el?.removeAttribute('aria-activedescendant');c.classList.add('on');el.setAttribute('aria-activedescendant',c.id);if(scroll)c.scrollIntoView({block:'nearest'})}
function draw(q){const w=flat(q||'').split(' ').filter(Boolean),list=all();rows=w.length?list.filter(o=>{const h=flat(o.v);return w.every(x=>h.includes(x))}):list;
 pop.replaceChildren(...rows.map((o,i)=>{const d=document.createElement('div');d.id='dd'+i;d.setAttribute('role','option');d.setAttribute('aria-selected',o.v===el.value);if(o.off)d.setAttribute('aria-disabled','true');d.append(o.t);if(o.s){const s=document.createElement('small');s.textContent=o.s;d.append(s)}return d}));
 pop.hidden=!rows.length;el.setAttribute('aria-expanded',!pop.hidden);at=-1;if(!rows.length)return el.removeAttribute('aria-activedescendant');place();pop.scrollTop=0;const c=rows.findIndex(o=>o.v===el.value);if(c>=0){mark(c);pop.scrollTop=pop.children[c].offsetTop-60}else el.removeAttribute('aria-activedescendant')}
function place(){if(!el)return;if(!el.isConnected)return close();const b=el.getBoundingClientRect(),v=window.visualViewport,top=v?v.offsetTop:0,h=v?v.height:innerHeight,down=top+h-b.bottom-14,up=b.top-top-14;
 if(b.bottom<top||b.top>top+h)return close();
 const below=down>=200||down>=up,W=Math.min(Math.max(b.width,220),innerWidth-16);pop.style.width=W+'px';pop.style.left=Math.max(8,Math.min(b.left,innerWidth-W-14))+'px';pop.style.maxHeight=Math.max(96,Math.min(330,below?down:up))+'px';
 pop.style.top=below?b.bottom+4+'px':'auto';pop.style.bottom=below?'auto':innerHeight-b.top+4+'px'}
function open(x,q){if(x.disabled)return;if(el!==x){close();el=x;(x.closest('dialog')||document.body).append(pop);if(!isSel(x))x.setAttribute('role','combobox');x.setAttribute('aria-controls','dd')}draw(q)}
function close(){if(!el)return;pop.hidden=true;el.setAttribute('aria-expanded','false');el.removeAttribute('aria-activedescendant');el=null;rows=[];at=-1}
function pick(i){const o=rows[i],x=el;if(!o||o.off)return;const same=x.value===o.v;x.value=o.v;close();if(!same)for(const n of['input','change']){busy=true;x.dispatchEvent(new Event(n,{bubbles:true}));busy=false}}
let busy=false,touch=null;
const toggle=x=>el===x&&!pop.hidden?close():(x.focus({preventScroll:true}),open(x));
/* selects: stop the browser's own list from opening */
document.addEventListener('mousedown',e=>{if(pop.contains(e.target))return e.preventDefault();const x=target(e);if(isSel(x)&&e.button===0){e.preventDefault();toggle(x)}else if(x!==el)close()});
document.addEventListener('touchstart',e=>{touch=isSel(e.target)?[e.touches[0].clientX,e.touches[0].clientY]:null;if(el&&!pop.contains(e.target)&&target(e)!==el&&!isSel(e.target))close()},{passive:true});
document.addEventListener('touchend',e=>{const p=e.changedTouches[0];if(isSel(e.target)&&touch&&Math.hypot(p.clientX-touch[0],p.clientY-touch[1])<10){e.preventDefault();toggle(e.target)}},{passive:false});
document.addEventListener('click',e=>{const r=e.target.closest?.('#dd [role=option]');if(r)return pick([...pop.children].indexOf(r));const x=target(e);if(x&&!isSel(x)&&el!==x){open(x);if(rows.some(o=>o.v===x.value))x.select()}});
document.addEventListener('input',e=>{const x=target(e);if(x&&!busy&&!isSel(x))open(x,x.value)});
pop.addEventListener('mousemove',e=>{const i=[...pop.children].indexOf(e.target.closest('[role=option]'));if(i>=0&&i!==at)mark(i)});
document.addEventListener('focusout',e=>{if(e.target===el)close()});
document.addEventListener('keydown',e=>{const x=target(e);if(!x)return;const on=el===x&&!pop.hidden,k=e.key,stop=()=>{e.preventDefault();e.stopPropagation()};
 if(!on){if(k==='ArrowDown'||k==='ArrowUp'||isSel(x)&&(k===' '||k==='Enter')){stop();open(x)}return}
 if(k==='ArrowDown'||k==='ArrowUp'){stop();const n=rows.length,d=k==='ArrowDown'?1:-1;let i=at<0&&d<0?0:at;for(let c=0;c<n;c++){i=(i+d+n)%n;if(!rows[i].off)break}mark(i,true)}
 else if(k==='Enter'||k===' '&&isSel(x)){if(at>=0){stop();pick(at)}else if(isSel(x))stop();else close()}
 else if(k==='Escape'){stop();close()}else if(k==='Tab')close()},true);
document.addEventListener('change',e=>{if(e.target===el&&isSel(el)&&!busy)draw()});
addEventListener('scroll',e=>{if(el&&!pop.contains(e.target))place()},true);addEventListener('resize',place);window.visualViewport?.addEventListener('resize',place);window.visualViewport?.addEventListener('scroll',place);
})();
