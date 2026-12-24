/* Live cards. Reads the same live feed UFC.com's own event pages use, straight from the visitor's browser.
   Nothing here is ever saved: official results still come from data/ufc.json. */
(()=>{
const BASE='https://d29dxerjsp82wz.cloudfront.net/api/v3/',ms=t=>+new Date(t),WK=6048e5;
const load=async(p,k)=>{const r=await fetch(BASE+p);if(!r.ok)throw new Error('feed '+r.status);const d=(await r.json())[k];return d&&(d.EventId||d.FightId)?d:null};
const get=id=>load(`event/live/${id}.json`,'LiveEventDetail'),fight=id=>load(`fight/live/${id}.json`,'LiveFightDetail');
/* the day the card is on where it takes place, which is how the site dates cards */
const dayAt=d=>{const m=/([+-])(\d\d):(\d\d)/.exec(d.TimeZone||''),o=m?(m[1]==='-'?-1:1)*(+m[2]*60+ +m[3]):0;return new Date(ms(d.StartTime)+o*6e4).toISOString().slice(0,10)};
/* the feed numbers its cards roughly one a week, so start from a card we know and look either side */
const find=async date=>{const near=1353+Math.round((ms(date)-ms('2027-01-16'))/WK),ids=[near];for(let i=1;i<=16;i++)ids.push(near+i,near-i);
 for(let i=0;i<ids.length;i+=5){let bad=0;const l=await Promise.all(ids.slice(i,i+5).map(id=>get(id).catch(()=>{bad++;return null})));if(bad===l.length)throw new Error('feed unreachable');const d=l.find(d=>d&&d.StartTime&&/ufc/i.test(d.Name||'')&&dayAt(d)===date);if(d)return d.EventId}return null};
const METHOD=t=>/^KO|could not|doctor/i.test(t||'')?'ko':/^sub/i.test(t||'')?'sub':/^dec/i.test(t||'')?'dec':/^(dq|disq)/i.test(t||'')?'dq':'';
const nameOf=f=>[f.Name?.FirstName,f.Name?.LastName].filter(Boolean).join(' ');
const mmss=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
/* one fight as the site shows it. asOf replays an old card as it stood at that moment */
const read=(f,d,asOf)=>{const T=(f.FightNightTracking||[]).filter(t=>!asOf||ms(t.Timestamp)<=asOf),has=k=>T.some(t=>t.Type===k),official=asOf?has('results')||has('fight_complete'):f.Status==='Final';
 const[A,B]=f.Fighters||[];if(!A||!B)return null;const side=id=>id===A.FighterId?'a':id===B.FighterId?'b':null,R=T.filter(t=>t.Type==='round_start'||t.Type==='round_end').pop(),round=R?.RoundNumber||0;
 const x={id:f.FightId,order:f.FightOrder,a:nameOf(A),b:nameOf(B),aid:A.FighterId,bid:B.FighterId,div:f.WeightClass?.Description||'',of:f.RuleSet?.PossibleRounds||0,round,state:'up',clock:'',res:null,official,
  log:T.filter(t=>LOG[t.Type]).map(t=>({t:LOG[t.Type],s:side(t.FighterId),r:t.RoundNumber||round,at:t.RoundTime||''})).reverse()};
 if(official){const O=y=>y.Outcome?.Outcome,w=O(A)==='Win'?'a':O(B)==='Win'?'b':O(A)==='Draw'?'draw':O(A)==='No Contest'?'nc':null,q=f.Result||{};x.state='done';x.end=q.EndingTime||'';
  const bonus=y=>!!(y.PerformanceOfTheNight||y.KOOfTheNight||y.SubmissionOfTheNight||q.FightOfTheNight);
  if(w)x.res={w,m:METHOD(q.Method),r:q.EndingRound||round||null,...(bonus(A)?{bonusa:true}:{}),...(bonus(B)?{bonusb:true}:{})};return x}
 const u=T.filter(t=>/^unofficial_winner_/.test(t.Type)).pop();
 if(has('fight_over')){x.state='dec';const w=u&&side(u.FighterId);if(w)x.res={w,m:{kotko:'ko',submission:'sub',decision:'dec'}[u.Type.slice(18)]||'',r:round||null};return x}
 const mine=!asOf&&d.LiveFightId===f.FightId;
 if(!R){x.state=has('fight_open')||has('walkout')||mine&&!d.LiveRoundNumber?'walk':mine?'on':'up';if(mine&&d.LiveRoundNumber)x.round=d.LiveRoundNumber}
 else if(R.Type==='round_end')x.state='rest';
 else x.state=T.filter(t=>/^round_(un)?pause$/.test(t.Type)).pop()?.Type==='round_pause'?'pause':'on';
 if(x.state==='on')x.clock=asOf?mmss(Math.min(300,(asOf-ms(R.Timestamp))/1000)):mine&&/^\d+:\d\d/.test(d.LiveRoundElapsedTime||'')?d.LiveRoundElapsedTime.slice(0,5):'';
 return x};
const LOG={knockdown:'Knockdown',takedown:'Takedown',submission_attempt:'Submission attempt',reversal:'Reversal',pause_reason_low_blow:'Paused for a low blow',pause_reason_eye_poke:'Paused for an eye poke',pause_reason_generic:'Fight paused'};
const view=(d,asOf)=>{const fights=(d.FightCard||[]).filter(f=>f.Status!=='Canceled'&&f.Status!=='Cancelled').map(f=>read(f,d,asOf)).filter(Boolean).sort((a,b)=>a.order-b.order);
 const open=fights.filter(f=>['walk','on','rest','pause','dec'].includes(f.state));
 return{name:d.Name,start:ms(d.StartTime),fights,now:open.sort((a,b)=>a.order-b.order)[0]||null,next:[...fights].reverse().find(f=>f.state==='up')||null,started:fights.some(f=>f.state!=='up'),over:fights.length>0&&fights.every(f=>f.state==='done')}};
/* what each man did, round by round, latest first */
const rounds=(d,f,upTo=99)=>{const of=id=>d.RoundStats?.find(x=>x.FighterId===id)?.Rounds||[],s=r=>r?{sig:r.SigStrikesLanded||0,td:r.TakedownsLanded||0,kd:r.Knockdowns||0,ctl:r.ControlTime||'0:00'}:{sig:0,td:0,kd:0,ctl:'0:00'},A=of(f.aid),B=of(f.bid);
 return[...new Set([...A,...B].map(r=>r.RoundNumber))].filter(n=>n<=upTo).sort((a,b)=>b-a).map(n=>({n,a:s(A.find(r=>r.RoundNumber===n)),b:s(B.find(r=>r.RoundNumber===n))}))};
/* where a replay starts: just before the co-main event */
const replayFrom=d=>{const f=(d.FightCard||[]).find(f=>f.FightOrder===2),t=f?.FightNightTracking?.find(t=>t.Type==='round_start');return t?ms(t.Timestamp)-6e4:ms(d.StartTime)};
window.Live={get,fight,find,view,rounds,replayFrom};
})();
