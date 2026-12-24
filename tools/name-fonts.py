"""Makes name-fonts.js, the free username fonts in Edit profile: 8-bit versions of ten open-licence fonts.
Each letter is drawn on a coarse grid and rebuilt from square cells. All of them share VT323's line height, so
changing a name's font never moves the lines around it. Licences: fonts/NAME-FONTS-LICENSES.txt

  pip install fonttools brotli pillow numpy
  python tools/name-fonts.py FOLDER     the folder needs the .ttf files named below, and VT323-Regular.ttf,
                                        all from github.com/google/fonts

A player's choice is saved as a place in this list, so only ever add to the end. Give it a name in
NAMES, then update name-fonts.js?v= (the first 8 of its sha1)."""
import base64,json,os,sys,tempfile
import numpy as np
from PIL import Image,ImageDraw,ImageFont
from fontTools.ttLib import TTFont
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
if len(sys.argv)<2:sys.exit(__doc__)
SRC=sys.argv[1]
# key: file, height of a capital in cells, how much of a cell must be covered, gap added after each letter in cells, height of a capital in em
F={'poster':('Anton-Regular',21,.6,1,.80),'varsity':('Graduate-Regular',17,.3,1,.68),'marker':('PermanentMarker-Regular',19,.4,1,.70),'stencil':('BlackOpsOne-Regular',17,.5,0,.64),
'knockout':('Bangers-Regular',19,.55,1,.80),'west':('Rye-Regular',20,.3,0,.70),'robe':('Lobster-Regular',22,.5,0,.80),'tattoo':('PirataOne-Regular',21,.4,1,.86),'horror':('Creepster-Regular',20,.5,1,.80),'metal':('MetalMania-Regular',21,.38,1,.82)}
NAMES={'poster':'Fight Poster','varsity':'Varsity','marker':'Marker','stencil':'Stencil','knockout':'Knockout','west':'Old West','robe':'Ring Robe','tattoo':'Tattoo','horror':'Horror','metal':'Heavy Metal'}
vt=TTFont(f'{SRC}/VT323-Regular.ttf');U=vt['head'].unitsPerEm;ASC,DES=vt['hhea'].ascent,vt['hhea'].descent
def outline(bm):
    """turn a bitmap into closed contours that follow the cell edges, filled cells on the right"""
    h,w=bm.shape;g=np.zeros((h+2,w+2),bool);g[1:-1,1:-1]=bm;E={}
    for y,x in zip(*np.nonzero(g)):
        for a,b,n in(((x,y),(x+1,y),(y-1,x)),((x+1,y),(x+1,y+1),(y,x+1)),((x+1,y+1),(x,y+1),(y+1,x)),((x,y+1),(x,y),(y,x-1))):
            if not g[n]:E.setdefault(a,[]).append(b)
    out=[]
    while E:
        s=next(iter(E));p=[s];d=None;c=s
        while True:
            l=E[c]
            if len(l)>1 and d: # at a pinch, turn right so corners stay separate shapes
                r=(-d[1],d[0]);k=next((i for i,b in enumerate(l) if (b[0]-c[0],b[1]-c[1])==r),0)
            else:k=0
            b=l.pop(k)
            if not l:del E[c]
            d=(b[0]-c[0],b[1]-c[1]);c=b
            if c==s:break
            p.append(c)
        q=[p[i] for i in range(len(p)) if (p[i][0]-p[i-1][0],p[i][1]-p[i-1][1])!=(p[(i+1)%len(p)][0]-p[i][0],p[(i+1)%len(p)][1]-p[i][1])]
        out.append([(x-1,y-1) for x,y in q])
    return out
CH=[chr(c) for c in [*range(32,127),*range(0xa1,0x180),0x2019,0x2018,0x2013,0x2014] if c!=0xad]
def make(key,out):
    f,cap,th,tr,em=F[key];path=f'{SRC}/{f}.ttf';t=TTFont(path);cm=t.getBestCmap();S=8
    capr=-ImageFont.truetype(path,1000).getbbox('H',anchor='ls')[1]/1000
    font=ImageFont.truetype(path,round(cap*S/capr));cell=em*U/cap
    gl={'.notdef':TTGlyphPen(None).glyph()};me={'.notdef':(int(U*.5),0)};c2={}
    for ch in CH:
        if ord(ch) not in cm:continue
        n='u%04X'%ord(ch);adv=font.getlength(ch)/S;P=6
        W,H=int(adv+2*P+12),cap*3;im=Image.new('L',(W*S,H*S));ImageDraw.Draw(im).text((P*S,cap*2*S),ch,255,font=font,anchor='ls')
        a=np.asarray(im,dtype=float).reshape(H,S,W,S).mean((1,3))/255;bm=a>=th
        pen=TTGlyphPen(None)
        for c in outline(bm):
            pts=[(round((x-P)*cell),round((cap*2-y)*cell)) for x,y in c]
            pen.moveTo(pts[0]);[pen.lineTo(q) for q in pts[1:]];pen.closePath()
        gl[n]=pen.glyph();c2[ord(ch)]=n;me[n]=(round((round(adv)+tr)*cell),0)
    fb=FontBuilder(U,isTTF=True);fb.setupGlyphOrder(list(gl));fb.setupCharacterMap(c2);fb.setupGlyf(gl)
    fb.setupHorizontalMetrics({k:(me[k][0],fb.font['glyf'][k].xMin if hasattr(fb.font['glyf'][k],'xMin') else 0) for k in gl})
    fb.setupHorizontalHeader(ascent=ASC,descent=DES);fb.setupOS2(sTypoAscender=ASC,sTypoDescender=DES,sTypoLineGap=0,usWinAscent=ASC,usWinDescent=-DES)
    old=t['name'];fb.setupNameTable({'familyName':'PFC '+key.title(),'styleName':'Regular','copyright':(old.getDebugName(0) or '')+' Redrawn on a pixel grid for the PFC league site.','licenseDescription':old.getDebugName(13) or '','licenseInfoURL':old.getDebugName(14) or ''});fb.setupPost(keepGlyphNames=False);fb.font.flavor='woff2';fb.save(out)

JS="""/* Username fonts, made by tools/name-fonts.py; don't edit by hand. Licences: fonts/NAME-FONTS-LICENSES.txt
   They travel inside this file so they're ready before the first name is drawn, and nothing moves while they load.
   A player's choice is saved as a place in LIST, so only ever add to the end. */
window.NameFonts=(()=>{const D={
%s
};const LIST=Object.keys(D),NAMES=%s;let css='.nf{font-weight:400;font-synthesis:none}';
for(const k of LIST){try{const f=new FontFace('nf-'+k,Uint8Array.from(atob(D[k]),c=>c.charCodeAt(0)));document.fonts.add(f);f.load().catch(()=>{})}catch{}css+=`.nf.nf_${k}{font-family:nf-${k},VT,monospace}`}
document.head.append(Object.assign(document.createElement('style'),{textContent:css}));return{LIST,NAMES}})();
"""
rows=[]
with tempfile.TemporaryDirectory() as d:
    for k in F:make(k,f'{d}/{k}');rows.append(f"{k}:'{base64.b64encode(open(f'{d}/{k}','rb').read()).decode()}'")
out=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','name-fonts.js')
open(out,'w').write(JS%(',\n'.join(rows),json.dumps(NAMES)));print(len(rows),'fonts,',os.path.getsize(out),'bytes')
