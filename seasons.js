/* Seasonal looks. Each one switches itself on and off by the UK date, every year, so nothing needs scheduling:
     New Year   31 December to 5 January
     Halloween  20 to 31 October
     Easter     Palm Sunday to Easter Monday, worked out for each year
     Ramadan    the browser's Islamic calendar, plus one day because the moon sighting can move it
     Christmas  25 November to 31 December
   Where two overlap, the one higher in that list wins. To change or drop one, edit WHEN.
   Outside those dates window.Season doesn't exist, and skyline.js and arena.js draw as normal. Must load before both. */
(()=>{
const DAY=864e5,uk=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/London'}),year=+uk.slice(0,4),md=uk.slice(5),noon=Date.parse(uk+'T12:00:00Z');
const easter=y=>{const a=y%19,b=y/100|0,c=y%100,h=(19*a+b-(b>>2)-((b-((b+8)/25|0)+1)/3|0)+15)%30,l=(32+2*(b%4)+2*(c>>2)-h-c%4)%7,m=(a+11*h+22*l)/451|0,n=h+l-7*m+114;return Date.UTC(y,(n/31|0)-1,n%31+1,12)};
const fasting=t=>{const f=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn',{month:'numeric',timeZone:'UTC'});return f.resolvedOptions().calendar==='islamic-umalqura'&&f.formatToParts(t).find(p=>p.type==='month')?.value==='9'};
const WHEN=[['newyear',()=>md>='12-31'||md<='01-05'],['halloween',()=>md>='10-20'&&md<='10-31'],['easter',()=>{const d=(noon-easter(year))/DAY;return d>=-7&&d<=1}],['ramadan',()=>fasting(noon)||fasting(noon-DAY)],['christmas',()=>md>='11-25']];
const name=WHEN.find(([,on])=>on())?.[0];if(!name)return;

/* ---- shared drawing ---- */
const R=Math.round,still=matchMedia('(prefers-reduced-motion:reduce)').matches,INK='#0d0820';
let sd=5;const rnd=()=>(sd=sd*16807%2147483647)/2147483647,hash=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)};
const layer=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
/* bits that fall or drift are placed from the clock alone, so there is nothing to keep between frames */
const FL=[...Array(700)].map(()=>[rnd(),rnd(),.35+rnd()*.8,rnd()*60,rnd()<.16?2:1]);
const snow=(g,w,h,t,gap)=>{const n=Math.min(FL.length,R(w*h/gap));for(let i=0;i<n;i++){const[x,y,v,s,z]=FL[i];g.fillRect(R(x*w+t*v*.25+Math.sin((t+s)/11)*2.5)%w,R(y*h+t*v)%h,z,z)}};
/* falling pieces that turn over: confetti and petals */
const flutter=(g,w,h,t,gap,cols,drift)=>{const n=Math.min(FL.length,R(w*h/gap));for(let i=0;i<n;i++){const[x,y,v,s]=FL[i],k=(t*.5+s|0)%4;g.fillStyle=cols[i%cols.length];g.fillRect(R(x*w+t*v*drift+Math.sin((t+s)/9)*3)%w,R(y*h+t*v*.8)%h,k===1?1:2,k===3?1:2)}};
/* a wire hanging between two points; returns where its bulbs go */
const hang=(g,x0,y0,x1,y1,sag,gap,wire)=>{const n=Math.max(1,R(Math.abs(x1-x0))),out=[],k=Math.max(1,R(n/gap));g.fillStyle=wire;const at=f=>[R(x0+(x1-x0)*f),R(y0+(y1-y0)*f+sag*4*f*(1-f))];for(let i=0;i<=n;i++)g.fillRect(...at(i/n),1,1);for(let i=0;i<k;i++)out.push(at((i+.5)/k));return out};
const lit=(i,t)=>(i*3+(t/9|0))%4>0;
const bulbs=(g,list,t,w,h,cols)=>list.forEach(([x,y],i)=>{const[c,l]=cols[i%cols.length],on=lit(i,t);g.globalAlpha=on?.22:0;g.fillStyle=c;g.fillRect(x-2,y,w+4,h+2);g.fillRect(x-1,y-1,w+2,h+4);g.globalAlpha=on?1:.45;g.fillRect(x,y+1,w,h);g.globalAlpha=1;if(on){g.fillStyle=l;g.fillRect(x,y+1,1,1)}});
/* sprites are rows of letters; a dot is see-through */
const PAL={k:INK,w:'#fff8e6',g:'#f2b928',l:'#ffe08a',d:'#a86f10',r:'#e2263c',o:'#ff8a1f',O:'#c4560c',y:'#fff3a8',v:'#8a4dff',p:'#ff8fc7',P:'#c95c98',b:'#6fc3ff',B:'#2f7fc4',m:'#7fe3b4',e:'#3fa35f',E:'#1f6b45',s:'#cfd6ee',S:'#8791b8',t:'#2bb3a3',T:'#14716e',n:'#8a5a34',N:'#5b3a22',x:'#efe6ff',X:'#b9a9e0'};
const art=(rows,swap={})=>{const[c,g]=layer(Math.max(...rows.map(r=>r.length)),rows.length);rows.forEach((r,y)=>[...r].forEach((k,x)=>{if(k!=='.'){g.fillStyle=PAL[swap[k]||k];g.fillRect(x,y,1,1)}}));return c};
const put=(g,s,x,y)=>g.drawImage(s,R(x-s.width/2),R(y));               /* hung from the middle of its top edge */
const stand=(g,s,x,y)=>g.drawImage(s,R(x-s.width/2),R(y-s.height));    /* stood on a line */
const glow=(g,x,y,rx,ry,col,a)=>{g.fillStyle=col;for(const[k,f]of[[1,.4],[.72,.6],[.45,.8]]){g.globalAlpha=a*f;for(let j=-ry*k;j<=ry*k;j++){const q=R(rx*k*Math.sqrt(Math.max(0,1-(j/(ry*k))**2)));g.fillRect(R(x-q),R(y+j),q*2,1)}}g.globalAlpha=1};
const FONT={A:'010101111101101',B:'110101110101110',D:'110101101101110',E:'111100110100111',H:'101101111101101',K:'101101110101101',L:'100100100100111',O:'111101101101111',P:'111101111100100',R:'110101110101101',S:'111100111001111',T:'111010010010010',U:'101101101101111',Y:'101101010010010',M:'1000111011101011000110001',N:'10011101101110011001',W:'1000110001101011101110001'};
const wide=l=>l===' '?1:FONT[l].length/5;
/* a greeting along the front of the octagon's apron */
const sign=(g,cx,y,room,text,col,shade)=>{const n=[...text].reduce((a,l)=>a+wide(l)+1,-1),z=n*2<=room?2:1;for(const[o,c]of[[1,shade],[0,col]]){let x=R(cx-n*z/2);g.fillStyle=c;for(const l of text){const q=wide(l);if(l!==' ')[...FONT[l]].forEach((b,i)=>b==='1'&&g.fillRect(x+i%q*z+o,y+R((5-5*z)/2)+(i/q|0)*z+o,z,z));x+=(q+1)*z}}};

/* on a phone the moon sits low behind the cage, clear of the league's name */
const moonAt=(w,base,q)=>w<260?[w*.5,base*.76]:[w*.775,Math.max(q+6,base*.37)];

/* ---- the looks ----
   top/drop: height of the strip along the top, and what hangs from it     fence, post: the back fence and what sits on its posts
   sky, ground: painted once behind and beside the cage                    behind: moving things that buildings hide, or only the cage if `over` is set
   front: moving things over the whole scene                               side: what stands in the bottom corners
   page: the faint layer behind every page                                 foot: the strip on top of the footer */
const LOOK={
christmas(){
 const BULB=[['#ff4d5e','#ffc2c8'],['#ffc93c','#fff3c4'],['#37d67a','#c8ffdd'],['#4fb4ff','#d3ecff'],['#ff7ad1','#ffd9f1']];
 return{line:'#b4c3ee',wire:'#2f8a5b',swag:'#0f3d2a',top:10,gap:11,span:44,sag:4,hung:(g,l,t)=>bulbs(g,l,t,2,3,BULB),
  rail:(g,l,t)=>bulbs(g,l,t,2,2,BULB),post(c,x,y){c.fillStyle='#f4f8ff';c.fillRect(x-4,y-8,9,2);c.fillRect(x-3,y-9,7,1);c.fillStyle='#b4c3ee';c.fillRect(x-3,y-6,3,1)},
  /* snow on whatever was drawn since `was` was taken: the top edge of each column, leaving masts and spokes bare */
  roofs(c,w,h,was){const a=was.data,b=c.getImageData(0,0,w,h).data,top=[];for(let x=0;x<w;x++){let y=0;for(;y<h;y++){const i=(y*w+x)*4;if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2])break}top.push(y)}
   top.forEach((y,x)=>{if(y>=h-2||(Math.abs(y-(top[x-1]??y))>3&&Math.abs(y-(top[x+1]??y))>3))return;c.fillStyle='#f4f8ff';c.fillRect(x,y-1,1,2);c.fillStyle='#b4c3ee';c.fillRect(x,y+1,1,(x*7)%5<2?2:1)})},
  front(g,w,h,t){g.fillStyle='#f4f8ff';snow(g,w,h,t,420)},page(g,w,h,t){g.fillStyle='#6f65ab';snow(g,w,h,t,950)},
  foot(g,w){for(let x=0;x<w;x++){const y=R(4-2*Math.sin(x/17)-1.6*Math.sin(x/7+2));g.fillStyle='#f4f8ff';g.fillRect(x,y,1,8);g.fillStyle='#b4c3ee';g.fillRect(x,y+3,1,8)}},low:8}},

newyear(){
 const GOLD=[['#ffc93c','#fff3c4'],['#e8ecff','#ffffff']],CONF=['#ffc93c','#e8ecff','#ff7ad1','#4fd6e8','#ff5b6e'],SH=['#ffc93c','#ff5b8a','#4fd6e8','#b98cff','#7dffb0','#fff3c4'];
 const star=art(['....l....','....l....','...lgg...','lllgggggg','.lgggggd.','..ggggd..','..gggdg..','.ggd.ddg.','.g.....d.']),bit=art(['..l..','..g..','llggg','.ggd.','.g.d.']);
 const flag=k=>art([k+k+k+k+k,k+k+k+k+k,'.'+k+k+k+'.','.'+k+k+k+'.','..'+k+'..']),FL2=[flag('g'),flag('s'),flag('p'),flag('b')];
 /* gold foil number balloons on strings, always showing the year being welcomed */
 const G={0:['.###.','##.##','##.##','##.##','##.##','##.##','.###.'],1:['..##.','.###.','..##.','..##.','..##.','..##.','.####'],2:['.###.','##.##','...##','..##.','.##..','##...','#####'],3:['####.','...##','...##','.###.','...##','...##','####.'],4:['...##','..###','.####','##.##','#####','...##','...##'],5:['#####','##...','####.','...##','...##','##.##','.###.'],6:['.###.','##...','####.','##.##','##.##','##.##','.###.'],7:['#####','...##','..##.','..##.','.##..','.##..','.##..'],8:['.###.','##.##','##.##','.###.','##.##','##.##','.###.'],9:['.###.','##.##','##.##','.####','...##','...##','.###.']};
 const foil=(d,z)=>{const[c,g]=layer(5*z+2,7*z+2),each=(o,k)=>{g.fillStyle=k;G[d].forEach((r,y)=>[...r].forEach((b,x)=>b==='#'&&g.fillRect(1+x*z+o[0],1+y*z+o[1],z,z)))};for(const o of[[-1,0],[1,0],[0,-1],[0,1]])each(o,INK);each([0,0],'#f2b928');G[d].forEach((r,y)=>[...r].forEach((b,x)=>{if(b!=='#')return;g.fillStyle='#ffe9a8';if(G[d][y-1]?.[x]!=='#'||r[x-1]!=='#')g.fillRect(1+x*z,1+y*z,z-1,1);g.fillStyle='#a86f10';if(G[d][y+1]?.[x]!=='#')g.fillRect(1+x*z,z+y*z,z,1)}));return c};
 const Y=String(md>'06'?year+1:year),sizes=[2,3].map(z=>[0,2].map(i=>[foil(Y[i],z),foil(Y[i+1],z)]));
 /* fireworks: five launchers, each taking turns; everything follows from the clock */
 const show=(g,w,lo,hi,t,size,cols,n,tip='#fff')=>{for(let k=0;k<n;k++){const T=t+k*23+24,life=58+k*7,turn=Math.floor(T/life),a=T%life,q=turn*7+k*31,x=R(w*(k+.15+hash(q)*.7)/n),y=R(lo+(hi-lo)*hash(q+1)*.75),col=cols[Math.floor(hash(q+2)*cols.length)],up=14;
   if(a<up){const z=hi-(hi-y)*(1-(1-a/up)**2);g.fillStyle=tip==='#fff'?'#fff3c4':tip;g.fillRect(x,R(z),1,3);continue}
   const b=a-up;if(b>38)continue;if(b<2){g.fillStyle=tip;g.fillRect(x-3,y-3,7,7)}
   const at=q=>1-Math.exp(-Math.max(0,q)/7),fade=Math.min(1,(1-b/38)*2.2);
   for(let i=0;i<28;i++){const an=i*Math.PI/14,f=size*(i%2?1:.58),e=at(b)*f,from=at(b-7)*f,cx=Math.cos(an),cy=Math.sin(an),fall=b*b*.012;
    g.fillStyle=col;for(let q=from;q<e;q++){g.globalAlpha=fade*(.25+.75*(q-from)/(e-from));g.fillRect(R(x+cx*q),R(y+cy*q+fall),1,1)}
    g.globalAlpha=fade;g.fillStyle=b<12||(b+i)%5===0?tip:col;g.fillRect(R(x+cx*e),R(y+cy*e+fall),2,2)}g.globalAlpha=1}};
 return{line:'#f2b928',wire:'#a86f10',swag:'#6d4a10',top:14,gap:8,span:52,sag:4,text:['HAPPY NEW YEAR','#ffe08a','#a86f10'],
  hung:(g,l,t)=>l.forEach(([x,y],i)=>{const s=i%5===2;put(g,s?star:FL2[i%4],x,y+1);if(s&&lit(i,t)){g.fillStyle='#fff';g.fillRect(x,y+4,1,1)}}),
  rail:(g,l,t)=>bulbs(g,l,t,2,2,GOLD),post:(c,x,y)=>stand(c,star,x,y-5),
  over:true,behind(g,w,h,t,base){show(g,w,base*.32,base*.86,t,Math.min(40,w/6),SH,w>300?7:4)},
  mat(c,x,y,w,h){for(let i=0;i<w*h/60;i++){const a=rnd()*6.28,q=Math.sqrt(rnd());c.fillStyle=CONF[i%5];c.fillRect(R(x+Math.cos(a)*q*w/2),R(y+Math.sin(a)*q*h/2),2,1)}},
  side(g,x,y,room,t,f){const big=room>60,b=sizes[+big][f<0?0:1],z=R(1.5*Math.sin(t/12+f));b.forEach((s,i)=>{const X=x+f*(big?8:0)+(i-.5)*(big?19:13),top=y-(big?44:30)+(i?-z:z);g.fillStyle='#e8ecff88';g.fillRect(R(X),top+s.height-1,1,y-top-s.height+1);put(g,s,X,top)})},
  front(g,w,h,t){flutter(g,w,h,t,1300,CONF,.2)},page(g,w,h,t){show(g,w,h*.1,h*.95,t,Math.min(30,w/6),['#4c3d78','#583a66','#34497a'],w>200?4:2,'#6a5b98')},
  foot(g,w){for(let x=0;x<w;x++){const y=7-R(1.5*Math.sin(x/19)+1.5*Math.sin(x/8+1));for(let j=y;j<12;j++){g.fillStyle=CONF[Math.floor(hash(x*13+(j>>1)*7)*5)];g.fillRect(x,j,1,1)}}for(let x=12;x<w;x+=47)stand(g,x%2?star:bit,x,7)},low:12}},

ramadan(){
 const LAMP=['...g...','..ggg..','...g...','.ggggg.','gdlyldg','gylylyg','gyywyyg','gylylyg','gdlyldg','.ggggg.','..gdg..'],lampG=art(LAMP),lampT=art(LAMP,{g:'t',d:'T'}),lampV=art(LAMP,{g:'v',d:'v'}),LAMPS=[lampG,lampT,lampV];
 const small=art(['..g..','.ggg.','glylg','gywyg','glylg','.ggg.']),moon=art(['..lgg.','.lgg..','lgg...','lgg...','lgg...','.lgg..','..lgg.']),star=art(['..l..','.lgl.','lgwgl','.lgl.','..l..']);
 const finial=art(['...ll..','..lg...','.lg....','.lg..l.','.lgg.l.','..lggg.','...gg..','...d...','..ddd..']);
 const big=art(['......g......','.....g.g.....','......g......','.....ggg.....','....gldgg....','...gglldgg...','..ggllllddg..','.ggggggggggg.','.dyygyyygyyd.','.gylgyyyglyg.','.gygylylygyg.','.ggylywylygg.','.gylywwwylyg.','.gyywwwwwyyg.','.gylywwwylyg.','.ggylywylygg.','.gygylylygyg.','.gylgyyyglyg.','.dyygyyygyyd.','.ggggggggggg.','..ddddddddd..','.ggggggggggg.']);
 const crescent=(c,x,y,q)=>{glow(c,x,y,q*2.1,q*2.1,'#ffe9a8',.13);for(let j=-q;j<=q;j++)for(let i=-q;i<=q;i++)if(i*i+j*j<=q*q&&(i-q*.42)**2+(j+q*.22)**2>(q*.86)**2){c.fillStyle=i<-q*.72?'#fff8e6':'#ffe08a';c.fillRect(R(x+i),R(y+j),1,1)}};
 const twinkle=(g,w,h,t,gap,cols)=>{const n=Math.min(260,R(w*h/gap));for(let i=0;i<n;i++){const[x,y,,s]=FL[i],k=(t+s*9)%70,X=R(x*w),Y=R(y*h);g.fillStyle=cols[i%cols.length];if(k<8){g.fillRect(X-2,Y,5,1);g.fillRect(X,Y-2,1,5)}else if(k<20){g.fillRect(X-1,Y,3,1);g.fillRect(X,Y-1,1,3)}else g.fillRect(X,Y,1,1)}};
 const HUNG=[0,'moon',1,'star',2,'moon',0,'star'];
 return{line:'#f2b928',wire:'#a86f10',swag:'#7a5118',top:17,gap:15,span:60,sag:4,text:['RAMADAN MUBARAK','#ffe08a','#a86f10'],
  hung:(g,l,t)=>l.forEach(([x,y],i)=>{const k=HUNG[i%8],s=k==='moon'?moon:k==='star'?star:LAMPS[k];if(k===0||k>0)glow(g,x+.5,y+6,7,7,'#ffd56b',lit(i,t>>1)?.3:.2);g.fillStyle='#a86f10';g.fillRect(x,y,1,2);put(g,s,x+.5,y+2)}),
  rail:(g,l,t)=>l.forEach(([x,y],i)=>{if(i%2){g.fillStyle=lit(i,t)?'#fff3a8':'#a86f10';g.fillRect(x,y+1,2,2)}else{glow(g,x+.5,y+4,5,5,'#ffd56b',lit(i,t>>1)?.3:.18);put(g,small,x+.5,y+1)}}),post:(c,x,y)=>stand(c,finial,x+.5,y-5),
  moon(c,w,base){const q=Math.max(9,Math.min(17,R(base*.1))),[x,y]=moonAt(w,base,q);crescent(c,x,y,q);put(c,star,x+q*.55,y-3);return true},
  behind(g,w,h,t,base){twinkle(g,w,base*.8,t,900,['#ffe08a','#fff8e6','#ffd56b'])},
  side(g,x,y,room,t,f){const n=room>75?3:room>44?2:1;for(let i=0;i<n;i++){const X=x-f*(n>1?(i-(n-1)/2)*17:0),Y=y-(i===1?0:i*2);glow(g,X,Y-11,15,14,'#ffc93c',.2+.05*Math.sin(t/7+i*2+f));stand(g,big,X,Y)}},
  front(g,w,h,t){const n=R(w*h/5200);for(let i=0;i<n;i++){const[x,y,v,s]=FL[i];g.globalAlpha=.35+.35*Math.sin((t+s*3)/8);g.fillStyle='#ffe08a';g.fillRect(R(x*w+Math.sin((t+s)/14)*4),R(((y*h-t*v*.35)%h+h)%h),1,1)}g.globalAlpha=1},
  page(g,w,h,t){twinkle(g,w,h,t,1500,['#5d4f8f','#6b5a78'])},
  /* a band of eight-pointed stars */
  foot(g,w){g.fillStyle='#14716e';g.fillRect(0,1,w,11);g.fillStyle='#f2b928';g.fillRect(0,0,w,1);for(let x=6;x<w+6;x+=13){g.fillStyle='#ffe08a';for(let j=-4;j<=4;j++){const q=4-Math.abs(j);g.fillRect(x-q,6+j,q*2+1,1)}g.fillRect(x-3,3,7,7);g.fillStyle='#14716e';g.fillRect(x-1,4,3,5);g.fillRect(x-2,5,5,3);g.fillStyle='#f2b928';g.fillRect(x,5,1,3);g.fillRect(x-1,6,3,1);g.fillStyle='#2bb3a3';g.fillRect(x+6,3,1,7);g.fillRect(x+5,5,3,3)}},low:12}},

easter(){
 const EGG=['..aaa..','.awaaa.','.aaaaa.','bbbbbbb','acacaca','bbbbbbb','aaaaaaa','.aaaaa.','..aaa..'],DOT=['..aaa..','.awaaa.','.aabaa.','aaaaaaa','abaaaba','aaaaaaa','aaabaaa','.aaaaa.','..aaa..'],ZIG=['..aaa..','.awaaa.','.aaaaa.','abaaaba','babbbab','aabaaba','ccccccc','.aaaaa.','..aaa..'];
 const C=[{a:'p',b:'w',c:'P'},{a:'b',b:'y',c:'B'},{a:'l',b:'p',c:'g'},{a:'m',b:'w',c:'e'},{a:'x',b:'v',c:'X'}],EGGS=[EGG,DOT,ZIG,EGG,DOT].map((e,i)=>art(e,C[i]));
 const bloom=(a,b)=>art(['.a.a.','aabaa','.bbb.','aabaa','.a.a.'].map(r=>r.replace(/a/g,a).replace(/b/g,b))),FLOW=[bloom('p','l'),bloom('w','g'),bloom('l','o'),bloom('x','g')];
 const sit=['..xx.xx......','..xp.xp......','..xp.xp......','..xx.xx......','..xxxxx......','.xxxkxxx.....','.xxxxxxp.....','..xxxxxxxx...','..xxxxxxxxx..','.xxxxxxxxxxw.','.xxXxxxxXxxww','.xxxxXxxxxxw.','..xxx..xxxx..'],leap=['.............','...xx........','..xpxx.......','.xxpxx.......','..xxxxxx.....','.xxkxxxxxxx..','.xxxxxxxxxxx.','.pxxxxxxxxxww','..xxxxxxxxxww','.xx.xxxxxxx..','xx.......xxx.','..........xx.'];
 const flip=c=>{const[d,g]=layer(c.width,c.height);g.scale(-1,1);g.drawImage(c,-c.width,0);return d},A=art(sit),L=art(leap),A2=flip(A),L2=flip(L);
 const basket=art(['......nnnnnnnn......','....nn........nn....','...n............n...','..n..pp...bb..ll.n..','..n.pwpp.bwbblwlln..','..nppppppbbbblllln..','.nNnNnNnNnNnNnNnNnN.','.NnNnNnNnNnNnNnNnNn.','..nNnNnNnNnNnNnNnN..','..NnNnNnNnNnNnNnNn..','...NnNnNnNnNnNnNn...','...NNNNNNNNNNNNNN...']);
 const PET=['#ffb3dc','#ffd9ee','#fff1f8'];
 const grass=(g,x0,x1,y,h,tall,k=1)=>{for(let x=x0;x<x1;x++){const u=R(tall*(.35+.65*hash(x*3.7*k)));g.fillStyle=x%3?'#2f8a55':'#46b06d';g.fillRect(x,y-u,1,u+1);g.fillStyle='#1f6b45';g.fillRect(x,y+1,1,h);if(hash(x*9.1)<.3){g.fillStyle='#2f8a55';g.fillRect(x,y+2+R(hash(x*5.3)*(h-3)),1,2)}}};
 /* the bunny crosses the front of the cage about twice a minute, hop by hop */
 const hop=(g,w,y,t,every)=>{const lap=Math.floor(t/every),a=t%every,go=w+40,step=20,d=Math.floor(a/6)*step*.5+(a%6)/6*step*.5;if(d>go)return;const right=lap%2===0,x=right?d-20:w+20-d,k=(a%12)/12,up=Math.sin(k*Math.PI),air=up>.45;stand(g,air?right?L2:L:right?A2:A,x,y-R(up*7))};
 return{line:'#46b06d',wire:'#2f8a55',swag:'#1f6b45',top:15,gap:12,span:56,sag:4,text:['HAPPY EASTER','#ffd9ee','#c95c98'],
  hung:(g,l,t)=>l.forEach(([x,y],i)=>{const w=still?0:R(Math.sin(t/14+i)*.6);g.fillStyle='#46b06d';g.fillRect(x-2,y+1,2,1);g.fillRect(x+1,y,2,1);if(i%3===1)put(g,FLOW[(i/3|0)%4],x+.5,y-1);else{g.fillRect(x,y,1,2);put(g,EGGS[i%5],x+.5+w,y+2)}}),
  rail:(g,l)=>l.forEach(([x,y],i)=>{g.fillStyle='#46b06d';g.fillRect(x-3,y+1,2,1);g.fillRect(x+3,y+2,2,1);put(g,FLOW[i%4],x+.5,y-1)}),post:(c,x,y)=>stand(c,EGGS[(x*3+y)%5],x+.5,y-5),
  ground(c,w,h,base,cage){const y=cage?base+3:h-3;grass(c,0,w,y,h-y,cage?6:5);for(let x=5;x<w;x+=11+R(hash(x)*9))put(c,FLOW[R(hash(x*2)*3)],x,y-5+R(hash(x*4)*(cage?h-y-8:2)));},
  side(g,x,y,room,t,f){if(room>70){stand(g,basket,x+f*10,y);stand(g,EGGS[f<0?1:3],x-f*8,y);stand(g,EGGS[f<0?4:0],x-f*17,y+1)}else{stand(g,EGGS[f<0?0:1],x-3,y);stand(g,EGGS[f<0?2:3],x+4,y+1)}},
  front(g,w,h,t){flutter(g,w,h,t,1500,PET,.55);hop(g,w,h-1,t,w>300?420:300)},page(g,w,h,t){flutter(g,w,h,t,1700,['#6d4a80','#5d4f8f','#7a527f'],.5)},
  foot(g,w){grass(g,0,w,9,4,7,2);for(let x=9;x<w;x+=17+R(hash(x)*14))hash(x*7)<.45?stand(g,EGGS[x%5],x,12):put(g,FLOW[x%4],x,2+R(hash(x)*3))},low:13}},

halloween(){
 const LITE=[['#ff8a1f','#ffe3b0'],['#a45cff','#e6d0ff'],['#7dff5b','#e2ffd6']];
 const pump=art(['....e....','..OoeoO..','.OooooOo.','OoyoooyoO','ooyyoyyoo','ooooooooo','OyoyoyoyO','.OyyyyyO.','..OOOOO..']);
 const huge=art(['........ee........','.......eE.........','...OOoooEoooOO....','..OoooOoooOoooO...','.OoooOoooooOoooO..','OooyooOoooOooyooO.','OoyyyoOoooOoyyyoO.','OoyyyyoOoOoyyyyoO.','OooooooyyyooooooO.','OoooOooyyyooOoooO.','OoyooooooooooooyO.','OoyyyoyyyoyyyoyyO.','OooyyyyyyyyyyyyoO.','.OooyyyoyyyoyyoO..','..OoooOoooOoooO...','...OOOOOOOOOOO....']);
 const bat=art(['k.........k','kk..k.k..kk','kkkkkkkkkkk','.kkkkrkrkk.','...kkkkk...','....k.k....']),batB=art(['....k.k....','...kkkkk...','.kkkrkrkkk.','kkkkkkkkkkk','kk..kkk..kk','k....k....k']);
 const hb=art(['k.........k','kk..k.k..kk','kkkkkkkkkkk','.kkkykykkk.','...kkkkk...','....k.k....'],{k:'v'});
 const ghost=art(['...www...','..wwwww..','.wwwwwww.','.wkkwkkw.','.wkkwkkw.','.wwwwwww.','.wwwkwww.','wwwwkwwww','wwwwwwwww','.wwwwwww.','.wwwwwww.','.ww.ww.w.','..w..w...']);
 const grave=art(['...SSSSSS...','..SssssssS..','.SsssssssSS.','.SskksksssS.','.SsksskskS..','.SskksksssS.','.SsssssssSS.','.SskkkkksSS.','.SsssssssSS.','.SskkkksSSS.','.SsssssssSS.','.SsssssssSS.','SSSSSSSSSSSS']);
 const web=(g,x,f,n,col)=>{g.fillStyle=col;for(const[a,b]of[[1,0],[.92,.38],[.7,.7],[.38,.92],[0,1]])for(let i=0;i<n*(a&&b?1:1);i++)g.fillRect(R(x+f*a*i),R(b*i),1,1);for(const q of[.35,.62,.9])for(let a=0;a<=90;a+=4){const z=n*q*(1-.1*Math.sin(a/22.5*Math.PI));g.fillRect(R(x+f*Math.cos(a*Math.PI/180)*z),R(Math.sin(a*Math.PI/180)*z),1,1)}};
 const tree=(c,x,y,f,z)=>{c.fillStyle='#07040f';const limb=(x,y,a,l,w)=>{for(let i=0;i<l;i++){c.fillRect(R(x+Math.cos(a)*i),R(y+Math.sin(a)*i),w,w);a+=(hash(l*3+i)-.5)*.12}const X=x+Math.cos(a)*l,Y=y+Math.sin(a)*l;if(l>5){limb(X,Y,a-.55,l*.62,Math.max(1,w-1));limb(X,Y,a+.5,l*.6,Math.max(1,w-1))}};limb(x,y,-Math.PI/2+f*.12,20*z,4)};
 const fly=(g,w,lo,hi,t,n,a,b)=>{for(let i=0;i<n;i++){const v=1.1+hash(i+3)*1.3,d=(t*v+hash(i)*2*w)%(w*1.7)-20,x=i%2?d:w-d,y=lo+(hi-lo)*hash(i+9)+Math.sin((t+i*9)/8)*5;g.drawImage((t+i*3>>2)%2?a:b,R(x),R(y))}};
 return{line:'#ff8a1f',wire:'#5b3aa0',swag:'#3a2070',top:15,gap:12,span:56,sag:4,text:['HAPPY HALLOWEEN','#ff8a1f','#7a2f08'],
  still(g,w){web(g,0,1,15,'#8f80c8');web(g,w-1,-1,15,'#8f80c8')},
  hung:(g,l,t)=>{const b=[];l.forEach(([x,y],i)=>{if(i%4===1){glow(g,x+.5,y+6,7,6,'#ff8a1f',lit(i,t)?.3:.14);put(g,pump,x+.5,y+1)}else if(i%4===3)put(g,hb,x+.5,y+1);else b.push([x,y])});bulbs(g,b,t,2,3,LITE)},
  rail:(g,l,t)=>bulbs(g,l,t,2,2,LITE),post:(c,x,y)=>{glow(c,x,y-9,9,8,'#ff8a1f',.25);stand(c,pump,x+.5,y-5)},
  moon(c,w,base){const q=Math.max(12,Math.min(22,R(base*.13))),[x,y]=moonAt(w,base,q).map(R);glow(c,x,y,q*1.7,q*1.7,'#ff9a3c',.2);for(let j=-q;j<=q;j++){const k=R(q*Math.sqrt(1-(j/(q+.5))**2));c.fillStyle='#ffc45c';c.fillRect(x-k,y+j,k*2,1);c.fillStyle='#f0a23c';c.fillRect(x+R(k*.55),y+j,R(k*.45),1)}c.fillStyle='#e8973a';for(const[a,b,z]of[[-.4,-.3,3],[.2,.35,4],[-.25,.5,2],[.25,-.5,2]])c.fillRect(R(x+a*q),R(y+b*q),z,z-1);return true},
  ground(c,w,h,base,cage){if(w<260)return;const y=cage?base+4:h;tree(c,w*.03,y,1,cage?1.3:1);tree(c,w*.97,y,-1,cage?1.3:1)},
  side(g,x,y,room,t,f){const a=.24+.08*Math.sin(t/3+f*2)*Math.sin(t/7);if(room>44){stand(g,grave,x+f*(room>75?24:12),y-3);glow(g,x-f*6,y-8,17,13,'#ff8a1f',a);stand(g,huge,x-f*6,y)}else{glow(g,x,y-8,16,12,'#ff8a1f',a);stand(g,huge,x,y)}},
  front(g,w,h,t,base){fly(g,w,base*.25,base*.75,t,w>300?6:4,bat,batB);
   const a=(t%520)/520,x=w*(1.15-a*1.3);g.globalAlpha=.72;g.drawImage(ghost,R(x),R(base*.62+Math.sin(t/10)*5));g.globalAlpha=1;
   for(let k=0;k<3;k++){g.fillStyle='#b9a9e0';g.globalAlpha=.1;for(let x=0;x<w;x+=2){const y=7+k*3+3*Math.sin((x+t*(k+1)*.6)/(17+k*6))+2*Math.sin((x-t*.7)/9+k);g.fillRect(x,R(h-y),2,R(y))}}g.globalAlpha=1},
  page(g,w,h,t){fly(g,w,h*.05,h*.9,t*.7|0,w>200?9:5,pageBat[0],pageBat[1])},
  foot(g,w){for(let x=0;x<w;x++){const y=9-R(1.4*Math.sin(x/21)+Math.sin(x/9));g.fillStyle='#2c1c55';g.fillRect(x,y,1,9);g.fillStyle='#46307c';g.fillRect(x,y,1,1)}for(let x=16;x<w;x+=52)stand(g,x%3===0?grave:pump,x,12)},low:14};
 }};
const pageBat=[['k.....k','kk.k.kk','kkkkkkk','..kkk..'],['..k.k..','.kkkkk.','kkkkkkk','k..k..k']].map(rows=>{const[c,g]=layer(7,4);g.fillStyle='#4f3f86';rows.forEach((r,y)=>[...r].forEach((k,x)=>k==='k'&&g.fillRect(x,y,1,1)));return c});
const L=LOOK[name]();

/* ---- hooks for skyline.js and arena.js ---- */
let rail=[],sky=null,mask=null,base=0;const[tmp,tg]=layer(1,1);
window.Season={name,
 moon:(c,w,b)=>{base=b;return L.moon?.(c,w,b)},
 sky(c,w,h){sky=L.behind?c.getImageData(0,0,w,h):null},
 snap:(c,w,h)=>L.roofs&&c.getImageData(0,0,w,h),
 roofs(c,w,h,was){L.roofs?.(c,w,h,was)},
 ground(c,w,h,b,cage){L.ground?.(c,w,h,b,cage);if(L.over)sky=c.getImageData(0,0,w,h)},
 mat(c,x,y,w,h){L.mat?.(c,x,y,w,h)},
 /* decorations along the back fence and on its posts; the first and last posts stand in front of their neighbours, so they're left out */
 fence(c,all,up){const posts=all.slice(1,-1);rail=[];posts.forEach(([x,y],i)=>{if(i){const[a,b]=posts[i-1];rail.push(...hang(c,a,b-up-4,x,y-up-4,5,11,L.swag))}});for(const[x,y]of posts)L.post(c,x,y-up)},
 /* once everything still is painted: remember which pixels are open sky, so moving things can pass behind the city */
 done(c,w,h){mask=null;if(!sky||sky.width!==w)return;const a=sky.data,now=c.getImageData(0,0,w,h),b=now.data;for(let i=0;i<b.length;i+=4)b[i+3]=a[i]===b[i]&&a[i+1]===b[i+1]&&a[i+2]===b[i+2]&&i/4/w<base?255:0;const[m,g]=layer(w,h);g.putImageData(now,0,0);mask=m;sky=null;tmp.width=w;tmp.height=h},
 scene(g,w,h,t,cage,o){if(mask){tg.globalCompositeOperation='source-over';tg.clearRect(0,0,w,h);L.behind(tg,w,h,t,base);tg.globalCompositeOperation='destination-in';tg.drawImage(mask,0,0);g.drawImage(tmp,0,0)}
  if(cage)L.rail(g,rail,t);
  if(L.side){const room=Math.max(16,cage?o.edge:w*.16);for(const f of[-1,1])L.side(g,f<0?room/2:w-room/2,h-1,room,t,f)}L.front(g,w,h,t,base);if(cage&&L.text)sign(g,o.x,h-10,o.flat,...L.text)}};

/* ---- the rest of the page: a strip along the top, something faint behind everything, and a strip on the footer ---- */
const TOP=L.top*3,LOW=L.low*3,grow=TOP-12;
document.head.insertAdjacentHTML('beforeend',`<style>#xsnow{position:fixed;left:0;top:0;width:100%;height:100vh;height:100lvh;z-index:-1}#xlights{position:absolute;left:0;top:0;width:100%;height:${TOP}px}#xdrift{position:absolute;left:0;bottom:100%;width:100%;height:${LOW}px}#xsnow,#xlights,#xdrift{pointer-events:none;image-rendering:pixelated}body #top>header .band{padding-top:${TOP+6}px}html body[data-view=auction] #scene{height:calc(clamp(610px,56vw,690px) + ${grow}px + var(--tb))}html body[data-view=home] #scene{height:calc(clamp(560px,86vh,860px) + ${grow}px + var(--tb))}footer{position:relative;border-top:3px solid ${L.line}}</style>`);
const add=(id,box)=>{const c=document.createElement('canvas');c.id=id;c.setAttribute('aria-hidden','true');box.prepend(c);return[c,c.getContext('2d')]};
const[sc,sg]=add('xsnow',document.body),[lc,lg]=add('xlights',document.querySelector('#top>header')),[dc,dg]=add('xdrift',document.querySelector('footer'));
let t=0,last=0,wideNow=0,wire=null,line=[];
const page=()=>{sg.clearRect(0,0,sc.width,sc.height);L.page(sg,sc.width,sc.height,t)};
const lights=()=>{lg.clearRect(0,0,lc.width,lc.height);lg.drawImage(wire,0,0);L.hung(lg,line,t)};
const size=()=>{if(innerWidth===wideNow&&sc.clientHeight<=sc.height*4)return;wideNow=innerWidth;sc.width=Math.ceil(sc.clientWidth/4);sc.height=Math.ceil(sc.clientHeight/4);
 const w=lc.width=dc.width=Math.ceil(lc.clientWidth/3);lc.height=L.top;dc.height=L.low;let g;[wire,g]=layer(w,L.top);line=[];const n=Math.max(2,R(w/L.span));for(let i=0;i<n;i++)line.push(...hang(g,w*i/n,0,w*(i+1)/n,0,L.sag,L.gap,L.wire));L.still?.(g,w);
 L.foot(dg,w);page();lights()};
size();addEventListener('resize',size);
const loop=n=>{requestAnimationFrame(loop);if(document.hidden||n-last<72)return;last=n;t++;page();if(t%9===0)lights()};if(!still)requestAnimationFrame(loop);
})();
