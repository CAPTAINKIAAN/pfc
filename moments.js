/* The scenes on the floors of the Deep Cut lift. Each set in data/trivia.json names five of them in "floors", as [scene, moment, card].
   They're drawn here from scratch, as plain red and blue fighters, so a floor never shows who an answer is.
   A scene is 228 wide and 66 high */
(function(root){
let g,ox=0,oy=0;
const W=228,P=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(Math.round(ox+x),Math.round(oy+y),w,h)};
/* a thick blocky line, for arms, legs and light beams */
const L=(c,x,y,x2,y2,w)=>{const n=Math.max(Math.abs(x2-x),Math.abs(y2-y),1);for(let i=0;i<=n;i++)P(c,x+(x2-x)*i/n-w/2,y+(y2-y)*i/n-w/2,w,w)};
const RED={s:'#d99a6c',far:'#b87c52',h:'#241018',t:'#e2263c'},BLUE={s:'#8a5a3c',far:'#6b432b',h:'#120c18',t:'#3d6fe0'};
/* a fighter from joints: head, neck, hip, then [elbow, hand] and [knee, foot] pairs, far limbs first */
function man(c,{head,neck,hip,arms,legs,bun}){
 legs.forEach(([k,f],i)=>{const s=i?c.s:c.far;L(s,...hip,...k,6);L(s,...k,...f,5);L(c.t,...hip,hip[0]+(k[0]-hip[0])*.6,hip[1]+(k[1]-hip[1])*.6,8)});
 const arm=([e,h],s)=>{L(s,...neck,...e,5);L(s,...e,...h,4);P('#16121f',h[0]-3,h[1]-3,6,6);P(c.t,h[0]-3,h[1]-1,6,1)};
 arm(arms[0],c.far);L(c.s,...neck,...hip,10);L(c.t,hip[0],hip[1]-1,hip[0],hip[1]+1,10);P('#f3e9d2',hip[0]-5,hip[1]-5,10,2);arm(arms[1],c.s);
 P(c.s,head[0]-4,head[1]-4,9,9);P(c.h,head[0]-5,head[1]-6,11,4);P(c.h,head[0]-5,head[1]-4,2,4);if(bun)P(c.h,head[0]-9,head[1]-7,5,5)}
const crowd=(y,h,cols,flash)=>{P('#0c0716',0,y,W,h);for(let r=0,q=y+1;q<y+h-3;r++,q+=6)for(let x=(r%2)*4;x<W;x+=8){const k=(x*7+r*13)%cols.length;P(cols[k],x+1,q,4,4);P(cols[k],x,q+4,6,2);if(flash&&(x*5+r*17)%61<4)P('#fff',x+2,q-1,2,2)}};
const cage=(y,h)=>{for(let x=-h;x<W;x+=7)for(let i=0;i<h;i++){P('#00000066',x+i,y+i,1,1);P('#00000066',x+h-i,y+i,1,1)}P('#2b2438',0,y-3,W,4);P('#574c70',0,y-3,W,1);for(let x=18;x<W;x+=64){P('#17121f',x,y-5,5,h+5);P('#d13b52',x,y-5,5,3)}};
const mat=(c='#d9d2e6',e='#a99fc0')=>{P(c,0,46,W,20);P(e,0,46,W,1);for(let x=6;x<W;x+=23)P(e,x,50+(x*3%13),7,1)};
const burst=(x,y)=>{for(const[a,b]of[[0,-8],[7,-6],[9,1],[6,7],[-1,9],[-7,6],[-9,0],[-6,-7]]){L('#ffc93c',x,y,x+a,y+b,2)}P('#fff',x-3,y-3,6,6)};
/* 3 by 5 digits for a scoreboard */
const GL={0:['111','101','101','101','111'],1:['010','110','010','010','111'],2:['111','001','111','100','111'],':':['0','1','0','1','0']};
const digits=(t,x,y,s,c)=>{for(const ch of t){const m=GL[ch];m.forEach((r,j)=>[...r].forEach((b,i)=>b==='1'&&P(c,x+i*s,y+j*s,s,s)));x+=(m[0].length+1)*s}};
const palm=(x,y,c)=>{L(c,x,y+22,x+2,y,2);for(const[a,b]of[[-9,3],[-7,-3],[0,-5],[8,-3],[10,3]]){L(c,x+2,y,x+2+a,y+b,2);P(c,x+1+a,y+b+1,2,3)}};

const SCENES={
 /* the cage on the South Lawn, with the White House behind it and the storm that just missed */
 whitehouse(){P('#16204e',0,0,W,40);P('#26357a',0,22,W,18);for(const[x,y]of[[12,5],[40,12],[70,4],[160,6],[186,13],[215,4],[205,20]])P('#fff',x,y,1,1);
  for(const[x,y,w]of[[0,2,26],[8,6,30],[182,1,40],[194,5,34]])P('#3b4579',x,y,w,4);for(const[a,b,c,d]of[[213,8,208,15],[208,15,214,16],[214,16,208,25]])L('#ffe27a',a,b,c,d,1);
  for(const[x,x2,c]of[[8,70,'#ff5a6e33'],[34,88,'#ffffff2e'],[220,158,'#5a8cff40'],[194,140,'#ffffff2e']])L(c,x,46,x2,0,5);
  P('#e9e6f2',44,17,140,24);P('#fff',42,14,144,3);P('#bdb8d0',42,17,144,1);for(let x=49;x<180;x+=11)if(x<88||x>136)for(const y of[21,31]){P('#ffd977',x,y,5,6);P('#8c86a6',x,y+6,5,1)}
  P('#f7f5fc',90,11,48,30);P('#fff',88,8,52,3);P('#c4bfd6',90,11,48,1);for(let x=92;x<138;x+=9){P('#565078',x+3,13,5,27);P('#ffd977',x+3,19,5,8);P('#fff',x,12,3,28)}P('#d6d2e4',90,25,48,2);
  P('#9a93b5',113,-1,1,9);P('#d13b52',114,-1,9,5);P('#fff',114,1,9,1);P('#fff',114,3,9,1);P('#2c4bb0',114,-1,4,3);
  P('#1f6a3c',0,40,W,26);for(let x=0;x<W;x+=24)P('#2a7f49',x,40,12,26);for(const[x,w]of[[24,20],[184,20]])for(let i=0;i<3;i++){P('#13472a',x-i*2,36+i*3,w+i*4,4)}
  P('#0c0a18',62,60,104,6);P('#e4deee',66,56,96,5);P('#d13b52',66,60,96,2);for(let x=66;x<162;x+=4)P('#0000004d',x,42,1,15);for(let y=43;y<56;y+=4)P('#0000004d',66,y,96,1);
  for(const[x,s,t,d]of[[101,RED.s,RED.t,1],[122,BLUE.s,BLUE.t,-1]]){P(s,x,40,4,4);P('#1a1020',x,39,4,2);P(s,x-1,44,6,6);P(s,x+(d>0?5:-4),45,4,2);P('#111',x+(d>0?8:-5),44,2,3);P(t,x-1,50,6,3);P(s,x-1,53,2,4);P(s,x+3,53,2,4)}
  P('#17121f',64,40,3,20);P('#17121f',161,40,3,20);P('#e2263c',64,39,3,3);P('#3d6fe0',161,39,3,3);P('#d6d0e6',66,41,96,1)},
 /* winning a title with one good leg */
 oneleg(){P('#3a1650',0,0,W,46);P('#ff6f91',0,20,W,26);P('#ff9a76',0,31,W,15);P('#ffd27a',30,16,26,22);P('#ffd27a',27,20,32,14);for(const x of[10,196,216])palm(x,14,'#3a1650');for(const[x,h]of[[66,12],[78,19],[92,14],[160,17],[174,11]])P('#7c2a63',x,46-h,11,h);cage(26,20);mat();
  man(BLUE,{head:[139,18],neck:[137,26],hip:[131,41],arms:[[[146,30],[155,24]],[[129,20],[124,12]]],legs:[[[143,46],[151,56]],[[124,50],[133,60]]]});
  man(RED,{head:[91,13],neck:[92,21],hip:[89,38],arms:[[[84,29],[92,28]],[[109,14],[127,16]]],legs:[[[74,43],[64,36]],[[91,49],[88,61]]]});
  burst(130,16);P('#fff',72,38,7,8);P('#ff2f4d',74,40,3,4);P('#ff2f4d',73,41,5,2);for(const[a,b,c,d]of[[64,46,60,51],[70,49,69,55],[59,41,54,43]])L('#ff2f4d',a,b,c,d,2);
  P('#8a5a18',184,52,34,7);P('#ffc93c',194,49,14,13);P('#fff1b8',198,52,6,6);P('#ffc93c',186,53,6,5);P('#ffc93c',210,53,6,5)},
 /* over before most people sat down */
 twelve(){crowd(0,32,['#46206b','#5b2a80','#8a5a18','#33174f'],true);cage(29,17);mat();P('#0a0612',82,1,64,27);P('#574c70',82,1,64,1);P('#574c70',82,27,64,1);digits('0:12',87,4,4,'#ffc93c');
  man(BLUE,{head:[88,57],neck:[96,56],hip:[114,57],arms:[[[92,50],[82,50]],[[102,62],[92,63]]],legs:[[[127,53],[140,55]],[[127,60],[142,62]]]});for(const[x,y]of[[76,46],[84,43],[92,45]]){P('#ffc93c',x,y,3,3);P('#fff1b8',x+1,y+1,1,1)}
  man(RED,{head:[178,16],neck:[178,24],hip:[178,40],arms:[[[167,17],[163,6]],[[189,17],[193,6]]],legs:[[[172,50],[169,61]],[[184,50],[188,61]]]})},
 /* back from surgery, and a choke under the famous round ceiling */
 garden(){P('#2a1a10',0,0,W,46);for(let i=0;i<=16;i++)L(i%2?'#8a5a2c':'#a8733a',114,4,-40+i*19.3,33,3);for(const[w,y]of[[34,3],[92,10],[160,18]]){P('#ffd98a',114-w/2,y,w,2);for(let x=114-w/2;x<114+w/2;x+=8)P('#fff6d8',x,y,2,2)}P('#fff1b8',104,0,20,5);
  crowd(27,12,['#27496b','#b85a28','#35608a','#1d3550'],true);cage(35,11);mat();
  man(RED,{head:[104,22],neck:[102,31],hip:[96,53],arms:[[[112,37],[124,34]],[[110,40],[118,33]]],legs:[[[118,47],[134,58]],[[116,56],[136,61]]],bun:1});
  man(BLUE,{head:[118,27],neck:[116,37],hip:[118,55],arms:[[[126,44],[121,36]],[[128,47],[137,52]]],legs:[[[138,49],[150,60]],[[136,57],[156,62]]],bun:1});
  L(RED.s,104,33,113,38,5);L(RED.s,113,38,125,35,5);P('#16121f',123,32,6,6);P(RED.t,123,34,6,1);L(RED.s,97,56,118,51,5);L(RED.s,118,51,131,57,5);
  P('#8a5a18',26,54,36,7);P('#ffc93c',37,51,14,13);P('#fff1b8',41,54,6,6);P('#ffc93c',28,55,7,5);P('#ffc93c',53,55,7,5)},
 /* one of the rarest finishes there is, with a real twister behind it */
 twister(){P('#1d3a45',0,0,W,46);P('#2d5560',0,28,W,18);cage(35,11);for(let i=0;i<17;i++){const w=7+(16-i)*4.2,x=184+Math.sin(i*.75)*6;P(i%2?'#8fb3b8':'#6b9299',x-w/2,i*2.7,w,3);P('#c4dde0',x-w/2+3,i*2.7,w*.3,1)}for(const[x,y,w]of[[170,43,34],[164,45,46]])P('#8fb3b8',x,y,w,2);for(const[x,y,c]of[[128,12,'#e2263c'],[214,18,'#3d6fe0'],[136,28,'#ffc93c'],[205,33,'#f3e9d2'],[222,6,'#ffc93c']])P(c,x,y,5,3);
  /* the city's cracked bell on the banner */
  P('#7a3b20',26,2,30,4);P('#c98a3c',33,7,16,5);P('#c98a3c',31,12,20,8);P('#c98a3c',28,20,26,5);P('#8f5a22',28,23,26,2);P('#8f5a22',39,25,4,4);L('#4a2c12',43,24,41,18,1);L('#4a2c12',41,18,44,13,1);  P('#b23048',0,46,W,20);for(let x=0;x<W;x+=16){P('#1f5a3a',x,46,6,20);P('#ffc93c',x+10,46,1,20)}for(const y of[50,60]){P('#1f5a3a99',0,y,W,4);P('#ffc93c',0,y+6,W,1)}P('#d9d2e6',50,47,130,17);P('#a99fc0',50,63,130,2);
  /* one man flat on his side, legs trapped, the other wrapped behind him and turning his head the wrong way */
  man(BLUE,{head:[88,42],neck:[96,47],hip:[121,53],arms:[[[90,55],[78,58]],[[104,58],[94,61]]],legs:[[[140,47],[153,55]],[[138,58],[156,60]]]});
  man(RED,{head:[104,31],neck:[107,39],hip:[127,44],arms:[[[96,34],[84,36]],[[98,47],[84,47]]],legs:[[[144,40],[150,53]],[[146,52],[132,60]]]});
  for(const[a,b,c,d]of[[72,44,71,36],[71,36,76,29],[76,29,85,26],[85,26,92,28]])L('#fff',a,b,c,d,2);P('#fff',89,24,3,9);P('#fff',92,26,3,5)}};
root.Moments={has:n=>n in SCENES,draw(ctx,name,x,y){g=ctx;ox=x;oy=y;ctx.save();ctx.beginPath();ctx.rect(x,y,W,66);ctx.clip();SCENES[name]?.();ctx.restore()}};
})(typeof window!=='undefined'?window:globalThis);
