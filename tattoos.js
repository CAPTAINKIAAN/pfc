/* Tattoos drawn for one man, for faceoff.js. Each is our own small pixel drawing of what he has and where; no photo is copied or traced.
   Letters: # black ink, + faded ink, r red, g green, b blue, o gold, p pink, k solid black, . skin.
   A man's entry can have torso (a list, with at as the height on his body: 40 collarbone, 48 chest, 62 ribs, 74 waist), neck,
   near and fore (the arm on the left of the picture: upper, lower), far and farfore (his lead arm). x and y nudge a piece. How to add one: tools/LOOKS.md */
(()=>{
const INK={'#':['#161c30',.78],'+':['#1c2340',.4],r:['#c02a24',.74],g:['#2f7a3a',.76],b:['#2a5aa8',.74],o:['#d8902a',.8],p:['#d86a8a',.7],k:['#0c0e18',.94]};
/* full sleeves by kind, repeated down the arm */
const TILE={
 tribal:['..####....##....','.##..##..####..#','##.##.#.##..####','#.#..##.#.##..##','#.##.#.##.#.#...','##..##.##.##.###','.####.###....##.','...#####.####...','##.....####..##.','.###..##...##.##','...##.#.###.#..#','##..#.#.#.#.#.##','.##.#.##..##.##.','..#.##..##..##..','#.##..####.##..#','##...##..###..##'],
 japan:['.rrr.##gggg##.rr','rrorr#gg##gg#rrr','rooor#g#..#g#roo','rrorr##.oo.##rro','.rrr.#.oooo.#.rr','####...oooo..###','gg##rr..oo..##gg','ggg#rrr.##.##ggg','g#gg#rrr##rr#gg#','##.gg#rrrrr#gg##','oo.#gg#rrr#gg#oo','ooo.#gg###gg#ooo','ooo#.#ggggg#.#oo','oo##rr#ggg#rr##o','###rrrr###rrrr##','.#rrorrr#rrorr#.'],
 smoke:['##++..+###+..+##','#++..+##+++..+##','++..+##+..+...++','...+##+..+#+...+','..+###+..+##+...','.+####+...+##+..','+##+###+...+##+.','+#+..+##+...+##+','++....+##+...+#+','+..++..+##+...++','..+##+..+##+...+','.+####+..+##+...','+##++##+..+#+..+','##+..+##+..++.+#','##+...+##+...+##','###+..+###+.+###'],
 dark:['#####+#######+##','###+######+#####','##+###+######+##','#+#####+###+###+','######+##+######','###+######+#####','##+###+######+##','+######+###+####'],
 black:['k']};
const M={
/* red dragon tail over the shoulder, grey dragon on the far side of the chest, red dragon on the ribs, a word at the waist, colour on the upper arm, a feather below it */
pereira:{torso:[{at:46,x:-7,a:['.rr.........','..rr........','..rpr.......','...rr.......','....rr......','.....rpr..r.','......rrrr..','.......rr.r.','........r...']},
 {at:47,x:8,a:['...##.#.','..#++##.','.##.#+##','##+##.#.','.#+.##+#','##+#+##.','.#.##+#.','##+.+##.','.##+#.#.','..#.##..','..##.#..']},
 {at:63,x:0,a:['....rr.rr..r..','..rrprrprrr...','.rrprr.rrprr..','rrpr....rrpr.r','.rrrr..rrrrr..','..r.rrrrpr.r..','.....rr.rr....']},
 {at:74,x:0,a:['#..#.........#....','#.#.#..##.#..##.#.','##..#.#.#.##.#.#.#','#.#.#.##..#.#.##.#']}],
 near:{tile:'japan',y0:-7,y1:11},
 fore:{a:['.#+.','#+#.','.#+#','#+#.','.#..']},farfore:{tile:'smoke'},far:{tile:'smoke'}},
/* a pair of red wings with a green body, a dark bird on the stomach, colour down the lead arm, writing at the wrist */
omalley:{torso:[{at:46,x:-1,a:['r#...................#r','rr#r.......g.......r#rr','#rrr#r....ggg....r#rrr#','.#rprr#r.#gog#.r#rrpr#.','.rr#rprr##ggg##rrpr#rr.','..#rr#rrr#gog#rrr#rr#..','..rr#rr#r#ggg#r#rr#rr..','...#rr#rr.#g#.rr#rr#...','....#.#r#..g..#r#.#....','......#....#....#......']},
 {at:63,x:3,a:['...####.....','.##+++##.#..','#+o##+++##..','###++##++##.','..#+++##+++#','...##+++##+#','....#+##++#.','...##..###..','..#.#...#...']}],
 fore:{a:['.#.#.','#.#.#','.#.#.','#.#..']},far:{tile:'japan'}},
/* a tribal collar coming to a point on the breastbone, name in an arc on the stomach, tribal arms */
holloway:{torso:[{at:47.5,x:-1,a:['##..................##','.###..............###.','#.####.##.##.##.####.#','##..####.#..#.####..##','.###..##+##+##+..###..','..#.##.+.+#.+#.+##.#..','##.###..+..+..+.###.##','.##..###.######.###.#.','...#..##..####..##.#..','..###..##.#..#.##.###.','.#..##..##....##.##..#','......#..##..##..#....','..........#..#........','..........####........','...........##.........','...........#..........']},
 {at:65,x:2,a:['...####.###...','.##.#.##.#.##.','##.#.#..#.#.##','#.#........#.#']},{at:60,x:-6,a:['.#.#','###.','.##.']}],
 near:{tile:'tribal'},far:{tile:'tribal',y0:-20,y1:6}},
/* a tiger's face across the chest under a crowned T, treetops at the shoulders, one full dark arm */
topuria:{torso:[{at:47.5,x:-1,a:['.........#.#.#.........','.........#####.........','...+....##...##....+...','..+#+...#.###.#...+#+..','.+###+..#..#..#..+###+.','..+#+.#.##.#.##.#.+#+..','.+###+##++###++##+###+.','+##+####+++++++####+##+','..#+#++##+#+#+##++#+#..','..##+++++##+##+++++##..','..#+###+++#+#+++###+#..','..##+#oo#+++++#oo#+##..','...#++##+++.+++##++#...','...##+++++...+++++##...','....#+##+.###.+##+#....','....##+#+#####+#+##....','.....#+###+#+###+#.....','......##.#####.##......']}],
 far:{tile:'smoke'},farfore:{x:-3,y:3,a:['rr.r','.rrr','rr.r']}},
/* three portraits side by side, one full dark arm, a small one below them, writing up the neck, leaves on the lead arm */
oliveira:{torso:[{at:47,x:0,a:['..###.....###....###..','.#+++#...#+++#..#++##.','##...+#.#+...+##+..+##','#.#.#.###.#.#.##.#.#.#','#..+..#+#..+..##..+..#','##.#.+#.##.#.##+.###.#','.#+..#+.#+###+#.#...+#','.##+##...#####..##+##.','.+###+....###....+##..','..+.+......+......#...']},
 {at:57,x:7,a:['###.#..','.#.#.##','.#..#.#']}],neck:{x:-1,y:1,a:['..+#.#','.#+##.','#+#.#.','.##+#.','#.##..']},
 near:{tile:'dark'},farfore:{a:['.##..##.','#++##++#','.#+##+#.','..#++#..','.##..##.','#++##++#','.#+##+#.','..####..']},far:{a:['........','.....+..','...+#...','..#+....']}},
/* a solid black shoulder with a carved lower edge, a faded ruin across the chest, small pieces down that arm, a snake round the other */
aspinall:{torso:[{at:46,x:0,a:['.........+++++++.......','......+++#+#+#+#++.....','.....+#+#+#+#+#+#+#+...','....++++++++++++++++...','.++.+#+#+#+#+#+#+#+#+..','++#++++++++++++++++++..','+#+++#.+#.+#.+#.+#.+#++','.++++#.+#.+#.+#.+#.+#+.','.....++.++.++.++.++....','...++++#+++#++++#+++...','.....+++..+++++..++....']},{at:39,x:-7,a:['.#.','##.','.##']}],
 near:[{tile:'black',y0:-20,y1:8},{tile:'tribal',y0:9,y1:14}],fore:{a:['#..#.#.','..#...#','#..#.#.','.#...#.']},
 farfore:{a:['..###...','.#+.##..','.##..#..','...###..','..#+#...','.#+#..#.','.##..##.','..####..','.#..#...','..##....']}},
/* two lines of tall capitals across the chest, two small lines on the ribs */
lopes:{torso:[{at:43.5,x:2,a:['##..#.##.#.#..','#.#.##.#.###..','#.#.#..#.#.#..','##..#..##...#.']},{at:49,x:2,a:['#.##.#.#.##..#.','##.#.###.#.#.##','##.#.#.#.##..##','#.#..#.#.#...#.']},{at:62,x:-3,a:['#.##.##.#','.........','##.#.#.##']}],
 fore:{a:['..#.','.##.','###.','.##.']}}};
/* q is one piece: a drawing (a) centred on cx, cy, or a tile that covers the arm from y0 to y1, counted from cy */
const on=(L,q,cx,cy)=>{if(!q)return;if(Array.isArray(q)){for(const k of q)on(L,k,cx,cy);return}
 const g=L.g.getImageData(0,0,L.w,L.h),d=g.data,put=(c,x,y)=>{const n=INK[c];if(!n||x<0||y<0||x>=L.w||y>=L.h)return;const k=(y*L.w+x)*4;if(!d[k+3])return;for(let j=0;j<3;j++)d[k+j]=Math.round(d[k+j]*(1-n[1])+parseInt(n[0].slice(1+j*2,3+j*2),16)*n[1])};
 if(q.tile){const T=TILE[q.tile],X=Math.round(cx),Y=Math.round(cy);for(let y=Math.max(0,Y+(q.y0??-99));y<=Math.min(L.h-1,Y+(q.y1??99));y++){const l=T[((y-Y)%T.length+T.length)%T.length];for(let x=0;x<L.w;x++)put(l[((x-X)%l.length+l.length)%l.length],x,y)}}
 else{const w=Math.max(...q.a.map(l=>l.length)),x0=Math.round(cx-w/2)+(q.x||0),y0=Math.round(cy-q.a.length/2)+(q.y||0);q.a.forEach((l,j)=>[...l].forEach((c,i)=>put(c,x0+i,y0+j)))}
 L.g.putImageData(g,0,0)};
window.Tattoos={get:k=>M[k]&&{...M[k],on},has:k=>!!M[k]}
})();
