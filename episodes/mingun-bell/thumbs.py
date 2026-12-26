"""Three thumbnail ideas for the Mingun bell, built from Bourne & Shepherd's 1873 photograph (public domain).

    python3 episodes/mingun-bell/thumbs.py [A1|A2|A3|B|C]    ->  out/mystery/mingun-bell/thumbnail-a1.png ...

For another episode copy this file: trace the new subject (BODY and the rest) and change the ideas at the end.
scene, text and slab carry the channel's thumbnail look."""
import sys, math
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter
R=str(__import__('pathlib').Path(__file__).resolve().parents[2])+'/'; T=R+'out/mystery/mingun-bell/thumbnail-'
W,H=1920,1080
FONT=R+'examples/burmese-internet/fonts/NotoSansMyanmar-Black.ttf'
rng=np.random.default_rng(7)
src=Image.open(R+'public/mystery/mingun-bell/Mingun_Bell_1873.jpg').convert('L')

g=lambda pts:[(960+x/2,280+y/2) for x,y in pts]          # from the 2x measuring grid
BODY=g([(285,960),(234,990),(200,1090),(180,1180),(160,1270),(130,1370),(100,1450),(70,1530),(60,1560),(60,1620),(62,1718),(200,1712),(380,1702),(500,1695),(720,1692),(860,1695),(1003,1700),(990,1660),(960,1600),(925,1545),(895,1500),(865,1430),(830,1340),(800,1250),(780,1180),(765,1110),(750,1040),(742,985),(735,975),(655,960)])
RING=g([(265,850),(262,905),(285,962),(655,962),(672,915),(670,860),(640,840),(300,836)])
CROWN=g([(300,845),(285,790),(270,700),(300,690),(285,655),(258,650),(255,630),(290,612),(292,590),(330,570),(360,600),(362,625),(400,595),(440,583),(470,600),(480,720),(560,790),(645,740),(655,850)])
SHACK=g([(370,100),(400,65),(450,50),(490,55),(530,90),(555,160),(570,300),(585,440),(600,540),(625,590),(648,660),(642,740),(610,792),(560,802),(510,770),(482,720),(468,650),(470,590),(482,520),(480,400),(470,230),(450,160),(420,120),(395,110)])
MAN=g([(775,1500),(790,1481),(815,1483),(827,1505),(823,1535),(815,1555),(827,1570),(826,1610),(823,1640),(830,1668),(852,1700),(871,1720),(867,1760),(857,1800),(862,1832),(828,1826),(846,1790),(838,1730),(800,1700),(770,1670),(752,1662),(740,1685),(733,1650),(721,1610),(728,1580),(758,1560),(783,1545),(776,1520)])

def empty(everyone):
    """The photo without the person at the right edge, or without both people."""
    a=cv2.cvtColor(np.asarray(src),cv2.COLOR_GRAY2BGR)
    for (x0,y0,x1,y1),dx in (((1538,1008,1604,1200),66),((1312,1008,1404,1206),-104))[:1+everyone]:
        p=a[y0:y1,x0+dx:x1+dx].copy(); m=np.zeros(p.shape[:2],np.uint8); cv2.rectangle(m,(3,3),(p.shape[1]-4,p.shape[0]-4),255,-1)
        a=cv2.seamlessClone(p,a,m,((x0+x1)//2,(y0+y1)//2),cv2.NORMAL_CLONE)
    return Image.fromarray(a[...,0])

def warp(im,s,ox,oy):  # photo point (ox,oy) goes to the canvas corner
    return im.transform((W,H),Image.AFFINE,(1/s,0,ox,0,1/s,oy),Image.BICUBIC)
def mask(polys,s,ox,oy,blur=1.2):
    m=Image.new('L',(W*2,H*2)); d=ImageDraw.Draw(m)
    for p in polys: d.polygon([((x-ox)*s*2,(y-oy)*s*2) for x,y in p],fill=255)
    return np.asarray(m.resize((W,H),Image.LANCZOS).filter(ImageFilter.GaussianBlur(blur)),np.float32)/255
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

GOLD=[(0,'#0e0200'),(.2,'#4a1602'),(.42,'#a84c06'),(.64,'#f29412'),(.84,'#ffce4a'),(1,'#fff2b8')]
COLD=[(0,'#01060a'),(.35,'#0a2b36'),(.7,'#2f7480'),(1,'#a5dcdc')]
EMBER=[(0,'#070101'),(.35,'#330806'),(.7,'#8a1d0c'),(1,'#ff8a4a')]

def scene(s,ox,oy,sky,struct,glow,glowc,bell=GOLD,rim='#66f0ff',struct_gain=.62,left_dark=.75,haze=.5,people=True):
    L=np.asarray(warp(empty(not people),s,ox,oy),np.float32)/255
    L8=cv2.createCLAHE(3.2,(6,6)).apply((L*255).astype(np.uint8)).astype(np.float32)/255
    mb=mask([BODY,RING,CROWN,SHACK],s,ox,oy); mm=mask([MAN],s,ox,oy,1.0)*people; mb=mb*(1-mm)
    py=yy/s+oy; px=xx/s+ox
    skyzone=((py<790)&~((px>770)&(px<985)&(py>530))&~((px>1360)&(py>640))&~((px>1500)&(px<1660)&(py>270))).astype(np.float32)
    ms=sm(.62,.8,L)*blur(skyzone,2)*(1-mb)
    out=ramp(np.clip((L8*.55+L*.45)**1.35*struct_gain,0,1),struct)
    out=out*(1-ms[...,None])+sky*ms[...,None]
    near=np.exp(-(((xx-glow[0])/620)**2+((yy-glow[1])/430)**2))
    out=add(out,hexc(glowc)*.42,near*(1-ms)*(.25+L8*.9))                     # light spilling round the bell
    # light in the air behind the bell: it lifts the bell off the background
    air=np.exp(-(((xx-glow[0])/520)**2+((yy-glow[1]+170)/400)**2)); out=add(out,hexc(glowc),air*haze); out=add(out,hexc('#fff0b8'),air**4*haze*.7)
    # the bell
    v=np.clip((L8*.62+L*.38-.2)/.62,0,1)
    dist=cv2.distanceTransform((mb>.5).astype(np.uint8),cv2.DIST_L2,5)
    side=np.exp(-dist/20)
    cx=(1222-ox)*s
    form=1.13-.5*np.clip((xx-cx)/(260*s),0,1)**1.5-.3*np.clip((cx-xx)/(260*s),0,1)**1.6
    form*=1.04-.34*sm(980,1140,py)
    b=ramp(np.clip(v*form*1.02,0,1),bell)
    b=b+blur(b,14)*.12
    out=out*(1-mb[...,None])+b*mb[...,None]
    right=np.clip((xx-cx)/(200*s),0,1); left=np.clip((cx-xx)/(200*s),0,1)
    out=add(out,hexc(rim)*.95,np.exp(-dist/7)*right*mb)
    out=add(out,hexc('#ffe9a8')*.7,np.exp(-dist/5)*left*mb)
    halo=blur(mb,46)*(1-mb); out=add(out,hexc(glowc)*.8,halo*(1-mm)*.75)
    # the man on the bell's foot: the scale. Colour only, nothing about him is changed.
    man=ramp(np.clip((L8-.03)*1.45,0,1),[(0,'#080200'),(.4,'#4a2412'),(.75,'#b8784a'),(1,'#ffe6c0')])
    out=out*(1-mm[...,None])+man*mm[...,None]
    dm=cv2.distanceTransform((mm>.5).astype(np.uint8),cv2.DIST_L2,5)
    out=add(out,hexc('#fff2cf')*.9,np.exp(-dm/2.2)*mm)
    out*=1-left_dark*sm(1050,120,xx)[...,None]*(1-mb[...,None])
    out*=(1-.55*sm(.75,1.25,np.hypot((xx-W*.6)/W*1.5,(yy-H/2)/H*1.5)))[...,None]
    return out,mb,mm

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

def A(lines):
    """The bell lit from behind. The lines read on as one sentence: size, colour and place of each below."""
    s,ox,oy=1.66,418,540; gc=((1222-ox)*s,(760-oy)*s)
    d=np.hypot((xx-gc[0])/1.25,yy-gc[1]+60)
    sky=ramp(np.clip(1-d/980,0,1)**1.25,[(0,'#02131c'),(.35,'#07505f'),(.62,'#e0801c'),(.82,'#ffc648'),(1,'#fff6c8')])+rays(gc[0],gc[1]-60)[...,None]*hexc('#ffcf70')*.5
    o,_,_=scene(s,ox,oy,sky,COLD,gc,'#ff9a22',struct_gain=.8,left_dark=.6,haze=.62); o=dust(o,'#ffc860'); im=fin(o)
    for words,look,size,x,y,room in lines:
        if look=='label': im=slab(im,words,size,(x,y),rot=4)
        else: im=text(im,words,size,(x,y),('#fff36b','#ffb400') if look=='gold' else ('#ffffff','#f1eadc'),rot=4,stroke=max(16,size//13),extrude=max(12,size//18),maxw=room)
    return im

A1=[('တန် ၉၀','gold',380,40,235,830),('ခေါင်းလောင်းကြီးကို','white',205,40,592,940),('ဘယ်လို ချိတ်ဆွဲခဲ့သလဲ?','label',112,56,880,0)]
A2=[('ဝန်ချီစက် မရှိဘဲ','white',205,40,200,860),('တန် ၉၀ ကို','gold',350,40,535,920),('ဘယ်လို တင်ခဲ့ကြသလဲ?','label',118,56,880,0)]
A3=[('တန် ၉၀','gold',380,40,235,830),('ခေါင်းလောင်းကြီးရဲ့','white',205,40,592,940),('လျှို့ဝှက်ချက်','label',165,56,875,0)]

def cracks(cx,cy,seed=5):
    """Gaps in the ground: wide at the bell, closing as they run out towards us."""
    r=np.random.default_rng(seed); m=np.zeros((H,W),np.uint8)
    def go(x,y,a,w,n):
        P=[(x,y)]; b=a
        for i in range(n):
            st=r.uniform(46,96); b=a+(1 if i%2 else -1)*r.uniform(.15,.6); x,y=x+math.cos(b)*st,y+math.sin(b)*st*.6; P.append((x,y))
            if i==2 and w>14: go(x,y,a+r.choice([-1,1])*r.uniform(.5,.8),w*.5,4)
        P=np.array(P); wd=w*np.linspace(1,.05,len(P))*r.uniform(.75,1.25,len(P)); t=np.gradient(P,axis=0); q=np.stack([-t[:,1],t[:,0]],1)/np.hypot(*t.T)[:,None]*wd[:,None]/2
        cv2.fillPoly(m,[np.concatenate([P+q,(P-q)[::-1]]).astype(np.int32)],255,cv2.LINE_AA)
    for a,dx,w in ((math.pi*.96,-330,30),(math.pi*.78,-190,38),(math.pi*.5,20,34),(math.pi*.24,200,40),(math.pi*.05,350,30)): go(cx+dx,cy,a,w,8)
    return m.astype(np.float32)/255

def rubble(out,mb,cx,cy,seed=11):
    r=np.random.default_rng(seed)
    for _ in range(46):
        a=r.uniform(math.pi*1.02,math.pi*1.98); d=r.uniform(420,980); x,y=cx+math.cos(a)*d,cy+math.sin(a)*d*.8; q=r.uniform(9,34)*(.6+d/900)
        k=int(r.integers(5,8)); an=np.sort(r.uniform(0,2*math.pi,k)); pts=np.stack([x+np.cos(an)*q*r.uniform(.7,1.2,k),y+np.sin(an)*q*r.uniform(.6,1.1,k)],1)
        m=np.zeros((H,W),np.uint8); cv2.fillPoly(m,[pts.astype(np.int32)],255,cv2.LINE_AA); f=blur(m,q*.09+.6)/255*(1-mb)
        lit=np.clip(((cx-xx)*math.cos(a)*-1+(cy-yy)*0)*0+((x-xx)*math.cos(a)+(y-yy)*math.sin(a))/q*.5+.35,0,1)
        out=out*(1-f[...,None])+ramp(lit,[(0,'#160403'),(.5,'#5e1a0c'),(1,'#ffa050')])*f[...,None]
    return out

def B():
    s,ox,oy=1.6,455,585; gc=((1222-ox)*s,(800-oy)*s)
    d=np.hypot((xx-gc[0])/1.3,yy-gc[1])
    sky=ramp(np.clip(1-d/1050,0,1)**1.2,[(0,'#120202'),(.4,'#8c0d08'),(.7,'#ff4a14'),(.9,'#ffb040'),(1,'#fff0c0')])+rays(gc[0],gc[1],seed=8)[...,None]*hexc('#ff8a40')*.5
    o,mb,mm=scene(s,ox,oy,sky,EMBER,gc,'#ff4a10',rim='#ffd080',haze=.5,struct_gain=.85,people=False)
    by=(1142-oy)*s; k=cracks((1225-ox)*s,by)*(1-mb); e=blur(k,3)
    o=add(o,hexc('#ff4a0c'),blur(k,34)*1.3*(1-mb)); o=o*(1-np.clip(blur(k,7)*1.5,0,.9)*(1-k))[...,None]
    o=o*(1-k[...,None])+ramp(np.clip(e**2.2,0,1),[(0,'#2a0400'),(.45,'#d83406'),(.8,'#ff9a1e'),(1,'#ffe58a')])*k[...,None]
    o=rubble(o,np.maximum(mb,mm),(1225-ox)*s,(1000-oy)*s)
    o=dust(o,'#ff9a40',n=240,big=4.2); im=fin(o)
    im=text(im,'ပြုတ်ကျတာ',250,(70,270),('#ffffff','#f1eadc'),rot=4,stroke=26,extrude=20,maxw=800)
    return text(im,'မကွဲဘူး?',420,(45,700),('#fff36b','#ffb400'),rot=4,stroke=30,extrude=22,maxw=960)

def Cc():
    s,ox,oy=2.12,600,752; gc=((1222-ox)*s,(860-oy)*s)
    d=np.hypot((xx-gc[0])/1.3,yy-gc[1]); sky=ramp(np.clip(1-d/1100,0,1),[(0,'#02080d'),(.5,'#0a4a5a'),(1,'#9ff0ea')])
    f=ImageFont.truetype(FONT,172,layout_engine=ImageFont.Layout.RAQM)
    o,mb,mm=scene(s,ox,oy,sky,COLD,gc,'#18c8d8',struct_gain=.5); o=o*(1-.0); im=fin(o)
    m=Image.new('L',(W,H)); w=f.getlength('၅၅၅၅၅'); ImageDraw.Draw(m).text((gc[0]-w/2-8,170),'၅၅၅၅၅',font=f,fill=255)
    a=np.asarray(m,np.float32)
    n=np.zeros((H,W),np.float32); u=(xx-gc[0])/(330*1.0); yb=yy-26*(1-u**2)+18; a=cv2.remap(a,xx,yb,cv2.INTER_LINEAR)/255
    base=np.asarray(im.convert('RGB'),np.float32)/255
    base=base*(1-.55*blur(a,26)[...,None]); base=over(base,hexc('#ff1f0f'),blur(a,12)*.9); base=over(base,hexc('#fff2d8'),a)
    base=add(base,hexc('#ff3a18'),blur(a,34)*.7*(1-a)); im=Image.fromarray((np.clip(base,0,1)*255).astype(np.uint8)).convert('RGBA')
    im=text(im,'ဒီဂဏန်း',300,(45,300),('#fff36b','#ffb400'),rot=4,stroke=28,extrude=20,maxw=760)
    return slab(im,'ဘာလဲ?',250,(70,740),rot=4)

for n,fn in (('A1',lambda:A(A1)),('A2',lambda:A(A2)),('A3',lambda:A(A3)),('B',B),('C',Cc)):
    if len(sys.argv)>1 and n!=sys.argv[1]: continue
    im=fn().convert('RGB').resize((1280,720),Image.LANCZOS); im.save(f'{T}{n.lower()}.png')
