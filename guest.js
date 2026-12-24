/* Guests: anyone who isn't one of the league's players can play the games too. They get practice sets the league never plays for points
   (data/guest.json, and in Walkout a fighter picked at random), because with the league's own questions a player could log out, see the answers
   and then play for real. A guest's goes stay in their own browser. Nothing is sent to Firebase, so they can't reach the table */
(function(root){
let loading=null;const key=k=>'pfc-guest-'+k,mem={};
const get=k=>{try{return JSON.parse(localStorage.getItem(key(k)))??mem[k]??null}catch{return mem[k]??null}},put=(k,v)=>{mem[k]=v;try{localStorage.setItem(key(k),JSON.stringify(v))}catch{}};
/* {trivia: sets, sprawl: rounds, throw: sets of letters}, oldest first */
const load=()=>loading??=fetch('data/guest.json').then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).then(j=>JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(j.x),c=>c.charCodeAt(0))))).catch(e=>{loading=null;throw e});
/* stands in for a Firebase document, kept in this browser */
const doc=k=>{const snap=()=>{const v=get(k);return{exists:!!v,data:()=>v,metadata:{}}},subs=new Set(),write=v=>{put(k,{...v,t:Date.now()});for(const f of subs)f(snap())};
 return{get:async()=>snap(),set:async v=>write(v),update:async v=>write({...get(k),...v}),onSnapshot:f=>{subs.add(f);queueMicrotask(()=>subs.has(f)&&f(snap()));return()=>subs.delete(f)}}};
root.Guest={get,put,load,doc};
})(window);
