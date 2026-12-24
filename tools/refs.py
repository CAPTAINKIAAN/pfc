"""Downloads UFC.com's photos of fighters to look at while writing their looks, into a folder outside the site. Never add these to the site or the repository.
   python3 tools/refs.py OUTDIR "Name One" "Name Two" ...      makes OUTDIR/sheet-1.png and so on, up to 6 men a sheet"""
import sys,re,os,html,subprocess,unicodedata
from PIL import Image,ImageDraw
out,names=sys.argv[1],sys.argv[2:]
if os.path.abspath(out).startswith(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))):sys.exit('Choose a folder outside the site.')
os.makedirs(out,exist_ok=True)
def slug(s):return re.sub(r'[^a-z0-9]+','-',unicodedata.normalize('NFD',s.replace('ł','l').replace('Ł','L')).encode('ascii','ignore').decode().lower()).strip('-')
def get(u,f=None):
    r=subprocess.run(['curl','-sL','-m','40','-A','Mozilla/5.0',u],capture_output=True).stdout
    if f:open(f,'wb').write(r)
    return html.unescape(r.decode('utf8','ignore'))
def find(t,s):
    last=s.split('-')[-1].upper()
    for k in('athlete_bio_full_body','athlete_detail_stance_thumbnail_full_body','event_fight_card_upper_body_of_standing_athlete'):
        l=re.findall(r'/images/styles/'+k+r'/[^" ]+',t);l=[x for x in l if k=='athlete_bio_full_body' or last in x.upper()]
        l=[x for x in l if 'silhouette' not in x.lower() and 'SHADOW' not in x.upper()]
        if l:return l[0]
got=[]
for n in names:
    s=slug(n);m=None
    for u in('https://www.ufc.com/athlete/'+s,'https://www.ufc.com/athletes/all?search='+s.split('-')[-1]):
        m=find(get(u),s)
        if m:break
    p=os.path.join(out,s+'.png')
    if m:
        get('https://www.ufc.com'+m,p)
        try:Image.open(p).verify();got.append((s,p,m.split('/')[-1][:40]));continue
        except Exception:pass
    print('NO PHOTO:',n,'(search the web, or leave him out so he shows as a plain fighter)')
for k in range(0,len(got),6):
    o=Image.new('RGB',(6*330,900),(120,130,140));d=ImageDraw.Draw(o)
    for i,(s,p,_) in enumerate(got[k:k+6]):
        im=Image.open(p).convert('RGBA');im=im.crop(im.getbbox());w=im.width
        t=im.crop((0,0,w,min(im.height,int(w*1.75))));t.thumbnail((324,560));o.paste(t,(i*330,20),t)
        top=im.crop((0,0,w,max(1,int(w*.25)))).getbbox() or (0,0,w,1);c=(top[0]+top[2])//2;r=int(w*.27)
        h=im.crop((c-r,0,c+r,int(r*2.5)));h=h.resize((int(330*h.width/h.height*.95),312));o.paste(h,(i*330+8,582),h);d.text((i*330+4,4),s,fill='white')
    f=os.path.join(out,f'sheet-{k//6+1}.png');o.save(f);print(f)
