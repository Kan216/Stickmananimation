"""Three thumbnail ideas for the Thayetmyo jail film. No free photograph of the jail was found, so each starts
from a clean frame of the film's own 3D place, recoloured hot on cold.

    python3 episodes/thayet-jail/thumbs.py frames     draws the clean frames (needs a built episode)
    python3 episodes/thayet-jail/thumbs.py [A|B|C]    ->  out/mystery/thayet-jail/thumbnail-a.png ...

The lettering (text, slab) is the channel's, from episodes/mingun-bell/thumbs.py."""
import sys, math, json, os, subprocess
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter
R=str(__import__('pathlib').Path(__file__).resolve().parents[2])+'/'; O=R+'out/mystery/thayet-jail/'
W,H=1920,1080
FONT=R+'examples/burmese-internet/fonts/NotoSansMyanmar-Black.ttf'

def frames():
    e=json.load(open(R+'public/mystery/thayet-jail/episode.json')); S={s['id']:s for s in e['shots']}
    cam=lambda f,l:{'from':f,'to':f,'look':l}
    def mk(src,id,i,**k):
        s={a:b for a,b in S[src].items() if a not in ('text','textPos','recreated','evidence','credit','lookTo')}
        s.update(id=id,start=i*6,end=i*6+6,**{'in':'cut'}); s.update(k); return s
    e.update(slug='thayet-thumb',durationSec=18,captions=[],burnCaptions=False)
    e['shots']=[mk('h02','gate',0,tone='cold',eventAt=.3,camera=cam([-2.6,1.2,9.5],[-2.7,2.3,0])),
        mk('a09','ward',1,camera=cam([-.9,2.5,2.3],[-1.95,.35,-.9])),
        mk('f11','well',2,eventAt=.2,camera=cam([-.45,2.75,1.0],[-1.3,-1.6,.28]))]
    os.makedirs(R+'public/mystery/thayet-thumb',exist_ok=True); os.makedirs(O+'th',exist_ok=True)
    json.dump(e,open(R+'public/mystery/thayet-thumb/episode.json','w'),ensure_ascii=False)
    json.dump([{'name':s['id'],'frame':int((s['start']+t)*e['fps'])} for s,t in zip(e['shots'],(4.6,5.5,5.5))],open(O+'th/jobs.json','w'))
    subprocess.run(['node','.claude/skills/thi-think-long/scripts/stills.mjs','out/mystery/thayet-jail/th'],cwd=R,check=True,env={**os.environ,'REMOTION_EPISODE':'thayet-thumb'})


def ramp(v,stops):
    xs=[a for a,_ in stops]; cs=np.array([[int(c[i:i+2],16) for i in (1,3,5)] for _,c in stops],np.float32)/255
    return np.stack([np.interp(v,xs,cs[:,k]) for k in range(3)],-1).astype(np.float32)

def sm(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)

def blur(a,r): return cv2.GaussianBlur(a.astype(np.float32),(0,0),r)

def over(dst,col,a): return dst*(1-a[...,None])+np.asarray(col,np.float32)*a[...,None]

def add(dst,col,a): return dst+np.asarray(col,np.float32)*a[...,None]

hexc=lambda c:np.array([int(c[i:i+2],16) for i in (1,3,5)],np.float32)/255

yy,xx=np.mgrid[0:H,0:W].astype(np.float32)

def rays(cx,cy,n=46,seed=3):
    r=np.random.default_rng(seed); a=np.arctan2(yy-cy,xx-cx); v=np.zeros_like(a)
    for _ in range(n):
        c=r.uniform(-math.pi,math.pi); w=r.uniform(.012,.05); d=np.abs((a-c+math.pi)%(2*math.pi)-math.pi); v+=r.uniform(.3,1)*np.exp(-(d/w)**2)
    return np.clip(v,0,1.4)*np.exp(-np.hypot(xx-cx,yy-cy)/900)

def dust(out,col,n=150,seed=4,x0=500,big=3.4):
    r=np.random.default_rng(seed); a=np.zeros((H,W),np.float32)
    for _ in range(n):
        x,y=r.uniform(x0,W),r.uniform(0,H); q=r.uniform(.8,big); cv2.circle(a,(int(x),int(y)),max(1,int(q)),float(r.uniform(.3,1)),-1,cv2.LINE_AA)
    return add(out,hexc(col),blur(a,1.1)+blur(a,7)*1.5)

def fin(out):
    out=np.clip(out,0,None); out=out/(1+np.maximum(out-.85,0)*.6)
    out=out+(out-np.stack([blur(out[...,k],2.2) for k in range(3)],-1))*.55
    return Image.fromarray((np.clip(out,0,1)*255).astype(np.uint8)).convert('RGBA')

def text(im,s,size,xy,fill,rot=0,stroke=26,extrude=16,outline='#070304',glow=None,maxw=None):
    """Fat letters with a two-tone fill, a heavy outline and a solid drop, set on a slant. xy is the left middle."""
    f=ImageFont.truetype(FONT,size,layout_engine=ImageFont.Layout.RAQM)
    if maxw:
        w=f.getlength(s)
        if w>maxw: f=ImageFont.truetype(FONT,int(size*maxw/w),layout_engine=ImageFont.Layout.RAQM)
    x0,y0,x1,y1=f.getbbox(s); p=90; w,h=int(x1-x0+2*p),int(y1-y0+2*p); o=(p-x0,p-y0)
    big=Image.new('L',(w,h)); ImageDraw.Draw(big).text(o,s,font=f,fill=255,stroke_width=stroke,stroke_fill=255)
    face=Image.new('L',(w,h)); ImageDraw.Draw(face).text(o,s,font=f,fill=255)
    lay=Image.new('RGBA',(w+60,h+60))
    if glow:
        gl=Image.new('RGBA',lay.size,glow+'00'); gl.putalpha(Image.new('L',lay.size)); m=Image.new('L',lay.size); m.paste(big,(0,0)); m=m.filter(ImageFilter.GaussianBlur(26)); lay=Image.composite(Image.new('RGBA',lay.size,glow+'cc'),lay,m)
    sh=Image.new('L',lay.size); 
    for k in range(extrude,-1,-1): sh.paste(255,(int(k*.75),k),big)
    lay.paste(Image.new('RGBA',lay.size,outline),(0,0),sh)
    ink=np.asarray(face)>0; ys=np.where(ink.any(1))[0]; a,b=ys[0],ys[-1]
    grad=np.zeros((h,w,4),np.uint8); t=np.clip((np.arange(h)-a)/(b-a),0,1)
    c0,c1=hexc(fill[0]),hexc(fill[1])
    grad[...,:3]=((c0*(1-t[:,None])+c1*t[:,None])*255)[:,None,:]; grad[...,3]=255
    lay.paste(Image.fromarray(grad),(0,0),face)
    # a light top edge, so the letters look solid
    up=np.asarray(face,np.float32)/255; hi=np.clip(up-np.roll(up,5,0),0,1); hi=Image.fromarray((hi*190).astype(np.uint8))
    lay.paste(Image.new('RGBA',(w,h),'#ffffff'),(0,0),hi)
    lay=lay.rotate(rot,Image.BICUBIC,expand=True)
    im.alpha_composite(lay,(max(0,int(xy[0]-p)),max(0,int(xy[1]-lay.height/2)))) ; return im

def slab(im,s,size,xy,rot=0,bg=('#ff2a1a','#c40d08'),fg='#ffffff',pad=(46,30),edge='#ffffff'):
    f=ImageFont.truetype(FONT,size,layout_engine=ImageFont.Layout.RAQM); x0,y0,x1,y1=f.getbbox(s)
    w,h=int(x1-x0+2*pad[0]),int(y1-y0+2*pad[1]); m=40; lay=Image.new('RGBA',(w+2*m,h+2*m))
    box=lambda dx,dy,g:[(m-g+14+dx,m-g+dy),(m+w+g+dx,m-g+6+dy),(m+w+g-14+dx,m+h+g+dy),(m-g+dx,m+h+g-6+dy)]
    def poly(b):
        q=Image.new('L',(lay.width*4,lay.height*4)); ImageDraw.Draw(q).polygon([(x*4,y*4) for x,y in b],fill=255); return q.resize(lay.size,Image.LANCZOS)
    for b,c in ((box(10,14,8),'#070304'),(box(0,0,8),edge)): lay=Image.composite(Image.new('RGBA',lay.size,c),lay,poly(b))
    t=np.linspace(0,1,h+2*m)[:,None]; gr=(hexc(bg[0])*(1-t)+hexc(bg[1])*t)*255
    gi=Image.fromarray(np.dstack([np.repeat(gr[:,None,:],w+2*m,1).astype(np.uint8),np.full((h+2*m,w+2*m),255,np.uint8)])); lay=Image.composite(gi.convert('RGBA'),lay,poly(box(0,0,0)))
    o=(m+pad[0]-x0,m+pad[1]-y0)
    d=ImageDraw.Draw(lay); d.text((o[0]+4,o[1]+6),s,font=f,fill='#5a0000'); d.text(o,s,font=f,fill=fg)
    lay=lay.rotate(rot,Image.BICUBIC,expand=True); im.alpha_composite(lay,(int(xy[0]-m),max(0,int(xy[1]-lay.height/2)))); return im

def take(name,x,y,w,flip=False):
    """Part of a clean frame, w pixels wide from (x, y), filling the picture."""
    im=Image.open(O+f'th/{name}.jpg').convert('RGB'); im=im.transpose(Image.FLIP_LEFT_RIGHT) if flip else im
    im=im.crop((x,y,x+w,y+w*9//16)).resize((W,H),Image.LANCZOS); return np.asarray(im,np.float32)/255
def lum(a): return a@np.array([.3,.59,.11],np.float32)
def dark_left(o,k,a=1000,b=100): return o*(1-k*sm(a,b,xx))[...,None]
YELLOW=('#fff36b','#ffb400'); WHITE=('#ffffff','#f1eadc')
FIRE=[(0,'#1a0300'),(.25,'#a01804'),(.5,'#ff5a0c'),(.75,'#ffb52a'),(1,'#fff6c8')]
COLD=[(0,'#01060a'),(.35,'#0a2f3c'),(.7,'#2f8494'),(1,'#c4f0f0')]

if 'frames' in sys.argv: frames(); raise SystemExit

def A():
    """The jail gate stands open on a fire of light; the men inside are only shapes."""
    X,Y,K=230,120,1420; q=W/K; P=lambda pts:np.array([((x-X)*q,(y-Y)*q) for x,y in pts],np.int32)
    a=take('gate',X,Y,K); L=lum(a); m=np.zeros((H,W),np.uint8)
    arch=[(1105,880)]+[(1105+(1.0-math.cos(t))*250,430-math.sin(t)*180) for t in np.linspace(0,math.pi,40)]+[(1640,880)]
    cv2.fillPoly(m,[P(arch)],255); m=blur(m/255,2.5)
    teal=sm(.02,.075,blur(a[...,2]-a[...,0],4))*sm(.085,.15,blur(L,1.2))*(yy<(790-Y)*q)
    teal=np.maximum(teal,sm((350-Y)*q,(335-Y)*q,yy)*(xx<(1560-X)*q)*(L<.3))   # the backdrop ends just under the arch
    cx,cy=(1265-X)*q,(640-Y)*q; d=np.hypot(xx-cx,(yy-cy)*1.05)
    v=(1-teal)*np.clip(L*1.35,0,.95)+teal*np.clip(1.06-d/900,.3,1)
    fire=ramp(v,FIRE)+rays(cx,cy,seed=5)[...,None]*hexc('#ffd070')*.55*teal[...,None]
    o=ramp(np.clip(L*1.15,0,1),COLD)*.8; o=o*(1-m[...,None])+fire*m[...,None]
    o=add(o,hexc('#ff6a14'),blur(m,70)*(1-m)*.75); fl=sm((800-Y)*q,H,yy)*np.exp(-((xx-cx)/560)**2); o=add(o,hexc('#ff7a1c'),fl*.6*(.4+L))
    o=dust(dark_left(o,.72,900,120),'#ffc060',n=170,x0=760); im=fin(o)
    im=text(im,'ထောင်ထဲက လူတွေကို',205,(40,205),WHITE,rot=4,stroke=22,extrude=15,maxw=900)
    im=text(im,'ဘယ်ရောဂါက',330,(40,520),YELLOW,rot=4,stroke=27,extrude=19,maxw=900)
    return slab(im,'သတ်ခဲ့တာလဲ?',158,(50,870),rot=4)

def B():
    """The row of sick men, red against a cold ward."""
    a=take('ward',190,60,1620,flip=True); L=lum(a)
    m=((a[...,0]-a[...,2]>.1)&(a[...,0]>a[...,1]*1.45)&(yy>200)).astype(np.float32); m=blur(m,1.6)
    o=ramp(np.clip(L*1.75,0,1),COLD); red=ramp(np.clip((L-.05)*2.6,0,1),[(0,'#1c0202'),(.35,'#8f0d08'),(.65,'#ff2f14'),(.88,'#ff8a3a'),(1,'#ffe0a8')])
    o=o*(1-m[...,None])+red*m[...,None]; o=add(o,hexc('#ff2a10'),blur(m,60)*(1-m)*.8)
    o=dust(dark_left(o,.7,980,200),'#ff9060',n=130,x0=800); im=fin(o)
    im=text(im,'ဆရာဝန်တွေတောင်',215,(40,205),WHITE,rot=4,stroke=22,extrude=15,maxw=930)
    im=text(im,'သဘောမတူနိုင်ခဲ့တဲ့',300,(40,480),YELLOW,rot=4,stroke=25,extrude=18,maxw=1060)
    return slab(im,'ရောဂါဆိုး',200,(56,830),rot=4)

def C():
    """Straight down the jail well; the record says its water was full of lime."""
    a=take('well',0,0,1920); L=lum(a); hsv=cv2.cvtColor(a,cv2.COLOR_RGB2HSV)
    n,lab,st,cen=cv2.connectedComponentsWithStats(cv2.morphologyEx((L>.5).astype(np.uint8),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(41,41)))); k=1+int(np.argmax(st[1:,4]))
    c=max(cv2.findContours((lab==k).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)[0],key=len); e=cv2.fitEllipse(cv2.convexHull(c))
    pool=np.zeros((H,W),np.uint8); cv2.ellipse(pool,(e[0],(e[1][0]*1.01,e[1][1]*1.01),e[2]),1,-1,cv2.LINE_AA); (cx,cy)=e[0]
    tub=blur(((pool==1)&(lab!=k)&(np.hypot(xx-cx,yy-cy)<min(e[1])*.45)).astype(np.float32),1.2); m=blur(pool.astype(np.float32),1.5)
    o=ramp(np.clip(L*1.5,0,1),COLD); g=ramp(np.clip(L*1.1-np.hypot(xx-cx,yy-cy)/2600,0,1),[(0,'#041002'),(.35,'#2f8a0a'),(.62,'#a8f020'),(.95,'#fbffc0')])
    g=g*(1-.88*tub[...,None]); o=o*(1-m[...,None])+g*m[...,None]; o=add(o,hexc('#8cf01c'),(blur(m,120)*1.1+blur(m,40)*.5)*(1-m)*(.35+L*1.6))
    o=dust(dark_left(o,.72,980,200),'#c8ff60',n=120,x0=760); im=fin(o)
    im=text(im,'ထောင်ရေတွင်းထဲမှာ',215,(40,220),WHITE,rot=4,stroke=22,extrude=15,maxw=930)
    im=text(im,'ဘာတွေ',400,(40,540),YELLOW,rot=4,stroke=30,extrude=21,maxw=860)
    return slab(im,'ပါနေခဲ့တာလဲ?',165,(56,880),rot=4)

for n,fn in (('A',A),('B',B),('C',C)):
    if len(sys.argv)>1 and n!=sys.argv[1]: continue
    fn().convert('RGB').resize((1280,720),Image.LANCZOS).save(O+f'thumbnail-{n.lower()}.png')
