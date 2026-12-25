/* Guests: anyone who isn't one of the league's players can play the games too. They get a day's worth of puzzles of their own, which the league never plays for points
   (data/guest/, picked by date in daily.js, and in Walkout a fighter at random), because with the league's own questions a player could log out, see the answers
   and then play for real. A guest's goes stay in their own browser. Nothing is sent to Firebase, so they can't reach the table */
(function(root){
const key=k=>'pfc-guest-'+k,mem={};
const get=k=>{try{return JSON.parse(localStorage.getItem(key(k)))??mem[k]??null}catch{return mem[k]??null}},put=(k,v)=>{mem[k]=v;try{localStorage.setItem(key(k),JSON.stringify(v))}catch{}};
/* one day of puzzles: {trivia: a set, sprawl: a round, throw: letters} */
const load=n=>fetch(`data/guest/${n}.json`).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).then(j=>JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(j.x),c=>c.charCodeAt(0)))));
/* stands in for a Firebase document, kept in this browser */
const doc=k=>{const snap=()=>{const v=get(k);return{exists:!!v,data:()=>v,metadata:{}}},subs=new Set(),write=v=>{put(k,{...v,t:Date.now()});for(const f of subs)f(snap())};
 return{get:async()=>snap(),set:async v=>write(v),update:async v=>write({...get(k),...v}),onSnapshot:f=>{subs.add(f);queueMicrotask(()=>subs.has(f)&&f(snap()));return()=>subs.delete(f)}}};
/* goes from other days are thrown away. Every key that belongs to a day ends in guest- and its date */
const tidy=day=>{try{for(const k of Object.keys(localStorage))if(/^pfc-guest-.*guest(\d|-\d{4}-)/.test(k)&&!k.endsWith(day))localStorage.removeItem(k)}catch{}};
root.Guest={get,put,load,doc,tidy};
})(window);
