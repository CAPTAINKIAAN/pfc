/* When a new auction starts, plays the chosen clip in YouTube's own player (it has to stay visible). If it can't play, the site's own fanfare plays instead */
(()=>{
const ID='ureRuDvUuxU';let api=null,box=null,pl=null,t1=0,t2=0;
const load=()=>api??=new Promise((ok,no)=>{if(window.YT?.Player)return ok();window.onYouTubeIframeAPIReady=ok;const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';s.onerror=()=>{api=null;no()};document.head.append(s)});
function close(){clearTimeout(t1);clearTimeout(t2);try{pl?.destroy()}catch{}pl=null;box?.remove();box=null;Sound.hush(false)}
function play(){if(!Sound.on||document.hidden)return;close();let going=false;const own=why=>{if(going)return;close();Sound.fx('open');if(test)say(`YouTube didn’t play the clip here (${why}), so the site’s fanfare played instead.`)};
 box=document.createElement('aside');box.id='intro';box.setAttribute('aria-label','Auction opening clip');box.innerHTML='<div class="split"><b>The auction is open!</b><button type="button">Skip</button></div><div id="introv"></div>';box.querySelector('button').onclick=()=>{going=true;close()};document.body.append(box);const mine=box;
 t1=setTimeout(()=>own('it took too long'),5000);
 load().then(()=>{if(box!==mine)return;pl=new YT.Player('introv',{width:300,height:200,host:'https://www.youtube-nocookie.com',videoId:ID,playerVars:{autoplay:1,playsinline:1,rel:0,origin:location.origin},events:{onReady:e=>e.target.playVideo(),onError:e=>own('error '+e.data),onStateChange:e=>{if(e.data===1&&!going){going=true;clearTimeout(t1);Sound.hush(true);t2=setTimeout(close,15000)}else if(e.data===0)close()}}})}).catch(()=>own('YouTube is blocked'))}
/* open the site with ?intro=1 on the end and tap once to hear it without starting an auction */
const test=/[?&]intro/.test(location.search),say=m=>{const n=document.getElementById('note');n.hidden=false;n.firstElementChild.textContent=m};
if(test)addEventListener('click',()=>setTimeout(play,50),{once:true});
window.Intro={play,load:()=>{load().catch(()=>{})}};
})();
