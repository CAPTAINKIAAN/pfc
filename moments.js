/* The scenes on the floors of the Deep Cut lift. Each set names five of them in "floors", as [scene, moment, card].
   The first five are from 2026. The daily sets pick from all of them, see root.Moments.LIST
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
const GL={0:['111','101','101','101','111'],1:['010','110','010','010','111'],2:['111','001','111','100','111'],3:['111','001','111','001','111'],5:['111','100','111','001','111'],':':['0','1','0','1','0']};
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
  for(const[a,b,c,d]of[[72,44,71,36],[71,36,76,29],[76,29,85,26],[85,26,92,28]])L('#fff',a,b,c,d,2);P('#fff',89,24,3,9);P('#fff',92,26,3,5)}, /* the first night: no gloves, a fence nobody had seen before, and a man in a gi with his arm round a neck */
 gi(){P('#101a33',0,0,W,46);crowd(0,26,['#23305c','#2e3d70','#4a3a2a','#1a2448']);for(const x of[40,114,188]){P('#fff6d8',x-8,0,16,2);L('#fff6d81c',x,2,x-18,46,9);L('#fff6d81c',x,2,x+18,46,9)}cage(27,19);mat('#c9cfe0','#8d95b3');
  man(RED,{head:[106,30],neck:[107,38],hip:[122,52],arms:[[[96,47],[91,55]],[[100,48],[96,57]]],legs:[[[132,58],[146,60]],[[118,61],[104,62]]]});
  const GI='#f7f5fc',GD='#c4c9dc';L(GD,132,24,135,46,12);L(GI,130,25,133,45,11);L(GD,135,46,150,52,8);L(GI,132,46,128,59,8);P('#d99a6c',146,51,7,5);P('#d99a6c',125,59,9,4);L(GI,131,27,114,33,6);L(GI,114,33,103,38,6);P('#d99a6c',99,36,6,5);P('#1c1826',127,42,13,3);P('#1c1826',138,44,3,7);P('#d99a6c',126,12,10,10);P('#241018',125,10,12,4);P('#241018',134,12,3,5)},
 /* the bell, one step, one knee */
 fiveknee(){crowd(0,32,['#46206b','#23456b','#8a2b3a','#33174f'],true);cage(29,17);mat();P('#0a0612',158,1,64,27);P('#574c70',158,1,64,1);P('#574c70',158,27,64,1);digits('0:05',163,4,4,'#ff5a4e');
  man(BLUE,{head:[128,44],neck:[136,45],hip:[152,50],arms:[[[134,54],[126,60]],[[141,55],[132,62]]],legs:[[[162,56],[176,58]],[[158,59],[172,62]]]});
  man(RED,{head:[97,18],neck:[99,26],hip:[104,41],arms:[[[90,33],[84,26]],[[108,30],[114,22]]],legs:[[[94,49],[82,54]],[[120,42],[112,53]]]});burst(124,40);for(const y of[30,37,44])L('#ffffff66',62-y/3,y,82-y/3,y,2)},
 /* a left high kick in front of the biggest crowd the UFC had seen */
 headkick(){P('#0d1430',0,0,W,46);for(let r=0;r<5;r++)for(let x=(r%2)*3;x<W;x+=6)P(['#2c4b8a','#a83d4d','#c9a24a','#3b2f6b','#1f2d5a'][(x*5+r*7)%5],x,8+r*6,3,3);for(const x of[20,74,154,208]){P('#fff',x-6,1,12,3);L('#ffffff22',x,4,114,46,6)}cage(33,13);mat();
  man(BLUE,{head:[134,16],neck:[137,24],hip:[139,41],arms:[[[145,32],[139,38]],[[130,33],[126,40]]],legs:[[[134,50],[130,61]],[[146,50],[151,61]]]});
  man(RED,{head:[86,20],neck:[90,27],hip:[99,41],arms:[[[80,33],[74,27]],[[97,34],[88,38]]],legs:[[[97,51],[95,61]],[[113,29],[128,16]]]});burst(129,13)},
 /* ten years of a champion, one left hand */
 thirteen(){P('#0d2415',0,0,W,46);crowd(0,32,['#1f7a45','#f3e9d2','#d97a2b','#155231'],true);cage(29,17);mat();P('#0a0612',6,1,64,27);P('#574c70',6,1,64,1);P('#574c70',6,27,64,1);digits('0:13',11,4,4,'#ffc93c');
  man(BLUE,{head:[150,28],neck:[148,35],hip:[142,49],arms:[[[158,40],[166,34]],[[140,36],[131,35]]],legs:[[[136,57],[127,61]],[[150,57],[160,61]]]});
  man(RED,{head:[92,24],neck:[95,32],hip:[88,46],arms:[[[89,39],[96,41]],[[112,31],[140,30]]],legs:[[[79,53],[71,61]],[[98,53],[100,61]]]});burst(144,27)},
 /* two men pointing at the floor with ten seconds left */
 lastten(){P('#1c0f33',0,0,W,46);crowd(0,32,['#6b2a80','#8a5a18','#b03a4e','#33174f'],true);cage(29,17);mat('#e9dfc4','#b9a878');P('#0a0612',6,1,64,27);P('#574c70',6,1,64,1);P('#574c70',6,27,64,1);digits('0:10',11,4,4,'#ff5a4e');
  man(BLUE,{head:[133,24],neck:[135,32],hip:[138,46],arms:[[[143,40],[136,47]],[[127,40],[120,52]]],legs:[[[132,54],[128,62]],[[145,54],[150,62]]]});
  man(RED,{head:[97,24],neck:[95,32],hip:[92,46],arms:[[[87,40],[94,47]],[[103,40],[110,52]]],legs:[[[98,54],[102,62]],[[85,54],[80,62]]]});for(const x of[108,115,122])P('#ffc93c',x,57,3,3)},
 /* an octagon on the sand, with nobody watching */
 island(){P('#ff9a5a',0,0,W,46);P('#ffb870',0,14,W,16);P('#ffe0a0',98,12,34,18);P('#ffe0a0',94,16,42,14);P('#2a86a8',0,30,W,16);for(let x=4;x<W;x+=17)P('#8fd6e0',x,33+(x*7%11),9,1);for(const x of[60,66,72])P('#ffd98a',x+40,31+(x%5)*2,14,1);
  for(const[x,h]of[[150,12],[158,18],[167,14],[176,21],[186,11]])P('#a8574a',x,30-h,7,h);P('#e8c98a',0,42,W,24);for(let x=3;x<W;x+=13)P('#cfa968',x,45+(x*5%17),5,1);palm(24,16,'#3a2a1c');palm(206,14,'#3a2a1c');L('#3a2a1c',24,36,22,52,3);L('#3a2a1c',206,34,208,52,3);
  P('#17121f',66,58,96,6);P('#d9d2e6',70,54,88,6);P('#a99fc0',70,59,88,1);for(let x=70;x<158;x+=4)P('#0000004d',x,38,1,17);for(let y=39;y<54;y+=4)P('#0000004d',70,y,88,1);for(const x of[68,97,129,157]){P('#17121f',x,36,3,22);P('#ffc93c',x,35,3,3)}P('#17121f',70,37,88,2);
  for(const[x,s,t,d]of[[104,RED.s,RED.t,1],[121,BLUE.s,BLUE.t,-1]]){P(s,x,39,4,4);P('#1a1020',x,38,4,2);P(s,x-1,43,6,6);P(s,x+(d>0?5:-4),44,4,2);P(t,x-1,49,6,3);P(s,x-1,52,2,4);P(s,x+3,52,2,4)}},
 /* straight up the middle, and nobody saw it coming */
 frontkick(){P('#1a1436',0,0,W,46);crowd(0,30,['#35608a','#8a5a18','#46206b','#1d3550'],true);cage(27,19);mat();for(const x of[10,212])palm(x,6,'#0c0716');
  man(BLUE,{head:[139,13],neck:[137,24],hip:[138,41],arms:[[[146,32],[142,40]],[[131,33],[128,41]]],legs:[[[132,50],[127,61]],[[146,50],[152,61]]]});
  man(RED,{head:[84,19],neck:[88,27],hip:[97,41],arms:[[[79,34],[86,39]],[[96,35],[90,41]]],legs:[[[94,51],[90,61]],[[114,36],[131,21]]]});burst(135,18);P('#fff',143,6,2,2);P('#fff',148,10,2,2)},
 /* four and a half rounds behind, then the legs lock */
 triangle(){P('#2a1230',0,0,W,46);crowd(0,30,['#b85a28','#ffc93c','#46206b','#5b2a80'],true);cage(27,19);mat();P('#0a0612',6,3,40,21);P('#574c70',6,3,40,1);P('#574c70',6,23,40,1);digits('3:10',10,6,3,'#ff5a4e');
  man(BLUE,{head:[121,41],neck:[129,41],hip:[149,47],arms:[[[120,50],[110,54]],[[124,48],[113,50]]],legs:[[[158,55],[170,60]],[[150,59],[164,62]]]});
  man(RED,{head:[82,53],neck:[90,56],hip:[111,58],arms:[[[96,49],[108,49]],[[99,53],[112,52]]],legs:[[[121,47],[134,36]],[[128,51],[131,37]]]});L(RED.s,111,57,119,33,6);L(RED.s,119,33,136,36,5);L(RED.t,111,57,114,48,8);for(const[a,b,c,d]of[[146,31,151,26],[150,36,157,34],[140,28,142,22]])L('#fff',a,b,c,d,2)},
 /* a wheel kick that spun all the way round */
 wheel(){P('#0f3d2a',0,0,W,46);crowd(0,30,['#1f8a4a','#ffc93c','#2c4b8a','#155231'],true);cage(27,19);mat();
  for(let i=0;i<22;i++){const a=-2.7+i*.13;P(i>14?'#fff':'#ffffff88',104+Math.cos(a)*34,30+Math.sin(a)*21,3,2)}
  man(BLUE,{head:[147,22],neck:[147,30],hip:[146,45],arms:[[[156,36],[161,28]],[[139,37],[133,33]]],legs:[[[138,53],[133,61]],[[153,53],[159,61]]]});
  man(RED,{head:[80,24],neck:[86,29],hip:[99,39],arms:[[[80,37],[70,38]],[[92,38],[84,45]]],legs:[[[97,50],[95,61]],[[117,31],[139,20]]]});burst(141,19)},
 /* one night under the biggest screen in the world */
 sphere(){P('#08051a',0,0,W,66);for(let y=0;y<44;y+=2){const w=Math.sqrt(1-((44-y)/46)**2)*220;for(let x=114-w/2;x<114+w/2;x+=4){const k=Math.sin(x*.05+y*.13)+Math.sin(x*.021-y*.09);P(k>1?'#ffc93c':k>.4?'#ff7a4e':k>-.2?'#c8355e':k>-.9?'#6a2a8a':'#2a3f9a',x,y,3,1)}}
  for(let i=0;i<9;i++){const x=20+i*23.5;P('#fff6d8',x,8+(i*7%19),2,2)}P('#0c0716',0,42,W,24);for(let r=0;r<2;r++)for(let x=r*4;x<W;x+=8)P(['#2e1a4f','#3b2468','#241440'][(x+r)%3],x,44+r*5,4,3);
  P('#fff6d8',72,49,84,1);P('#d9d2e6',66,56,96,7);P('#a99fc0',66,62,96,1);for(let x=66;x<162;x+=4)P('#00000066',x,48,1,9);P('#17121f',64,46,3,17);P('#17121f',161,46,3,17);P('#e2263c',64,45,3,3);P('#3d6fe0',161,45,3,3);
  for(const[x,s,t,d]of[[103,RED.s,RED.t,1],[121,BLUE.s,BLUE.t,-1]]){P(s,x,43,4,4);P('#1a1020',x,42,4,2);P(s,x-1,47,6,5);P(s,x+(d>0?5:-4),48,4,2);P(t,x-1,52,6,3);P(s,x-1,55,2,4);P(s,x+3,55,2,4)}},
 /* the first card back: every seat empty, every punch heard */
 empty(){P('#131828',0,0,W,46);for(let r=0;r<5;r++)for(let x=(r%2)*4+1;x<W;x+=9){P('#2b3a5e',x,3+r*6,6,3);P('#1e2a47',x,6+r*6,6,1)}for(const x of[46,182]){P('#fff',x-9,0,18,2);L('#ffffff1e',x,2,114,46,12)}cage(35,11);mat();
  man(BLUE,{head:[139,21],neck:[138,29],hip:[137,44],arms:[[[147,36],[139,31]],[[130,36],[127,28]]],legs:[[[130,52],[126,61]],[[144,52],[150,61]]]});
  man(RED,{head:[95,21],neck:[96,29],hip:[95,44],arms:[[[90,37],[98,36]],[[111,28],[128,24]]],legs:[[[87,52],[82,61]],[[101,52],[105,61]]]});burst(133,22);P('#1c1826',190,49,18,10);P('#7fd8ff',192,50,14,6);P('#1c1826',18,49,18,10);P('#7fd8ff',20,50,14,6)},
 /* the night the UFC filled a baseball stadium */
 stadium(){P('#1a2a5a',0,0,W,18);for(let i=0;i<12;i++)P(i%2?'#2a3c74':'#31458a',i*19,0,19,14);for(let r=0;r<6;r++)for(let x=(r%2)*2;x<W;x+=5){const y=12+r*4+Math.abs(x-114)*-.045;P(['#c8355e','#f3e9d2','#3d6fe0','#7a2036','#e8a878'][(x*3+r*11)%5],x,y,2,2)}
  P('#1f6a3c',0,34,W,32);for(let x=0;x<W;x+=22)P('#2a7f49',x,34,11,32);for(const[x,w]of[[2,58],[168,58]])for(let r=0;r<4;r++)for(let i=0;i<w;i+=5)P(['#2b2250','#3d2f70','#5b2a80'][(i+r)%3],x+i,42+r*6,3,3);
  for(const x of[30,198]){P('#8a93b8',x,2,2,34);P('#fff6d8',x-7,0,16,6);L('#fff6d81c',x,5,114,50,12)}P('#17121f',66,59,96,6);P('#e4deee',70,55,88,5);P('#ffc93c',70,59,88,2);for(let x=70;x<158;x+=4)P('#0000004d',x,40,1,16);
  for(const[x,s,t,d]of[[102,RED.s,RED.t,1],[122,BLUE.s,BLUE.t,-1]]){P(s,x,39,4,4);P('#1a1020',x,38,4,2);P(s,x-1,43,6,6);P(s,x+(d>0?5:-4),44,4,2);P(t,x-1,49,6,3);P(s,x-1,52,2,4);P(s,x+3,52,2,4)}P('#17121f',68,37,3,23);P('#17121f',157,37,3,23);P('#e2263c',68,36,3,3);P('#3d6fe0',157,36,3,3)}};
/* what each scene is called on a floor, and the card it's from */
const LIST={whitehouse:['White House fight night','UFC Freedom 250, Washington'],oneleg:['The one-legged title win','UFC 327, Miami'],twelve:['The 12-second upset','UFC 331, Los Angeles'],garden:['The comeback at the Garden','UFC 334, New York'],twister:['The Scottish twister','UFC 330, Philadelphia'],
 gi:['The first night','UFC 1, Denver'],fiveknee:['The five-second knee','UFC 239, Las Vegas'],headkick:['The head kick in Melbourne','UFC 193, Melbourne'],thirteen:['Thirteen seconds','UFC 194, Las Vegas'],lastten:['The last ten seconds','UFC 300, Las Vegas'],island:['Fight Island','UFC 251, Abu Dhabi'],
 frontkick:['The front kick','UFC 126, Las Vegas'],triangle:['The fifth-round triangle','UFC 117, Oakland'],wheel:['The wheel kick in Rio','UFC 142, Rio de Janeiro'],sphere:['Under the Sphere','UFC 306, Las Vegas'],empty:['The empty arena','UFC 249, Jacksonville'],stadium:['The 55,000','UFC 129, Toronto']};
root.Moments={LIST,has:n=>n in SCENES,draw(ctx,name,x,y){g=ctx;ox=x;oy=y;ctx.save();ctx.beginPath();ctx.rect(x,y,W,66);ctx.clip();SCENES[name]?.();ctx.restore()}};
})(typeof window!=='undefined'?window:globalThis);
