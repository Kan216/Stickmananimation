"""Three thumbnail ideas for the Ma Chun film. No free photograph of the case exists, so they start from clean
frames of the film's own places (written by `plates`), relit in the channel's thumbnail look.

    python3 episodes/ma-chun/thumbs.py [A|B|C]    ->  out/mystery/ma-chun/thumbnail-a.png ...

The drawing helpers are the ones in episodes/mingun-bell/thumbs.py."""
import sys, math, os, json, subprocess
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter
R=str(__import__('pathlib').Path(__file__).resolve().parents[2])+'/'; T=R+'out/mystery/ma-chun/thumbnail-'; P=R+'out/mystery/plates/frames/'
W,H=1920,1080
FONT=R+'examples/burmese-internet/fonts/NotoSansMyanmar-Black.ttf'
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
hexc=lambda c:np.array([int(c[i:i+2],16) for i in (1,3,5)],np.float32)/255

def ramp(v,stops):
    xs=[a for a,_ in stops]; cs=np.array([[int(c[i:i+2],16) for i in (1,3,5)] for _,c in stops],np.float32)/255
    return np.stack([np.interp(v,xs,cs[:,k]) for k in range(3)],-1).astype(np.float32)

def sm(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)

def blur(a,r): return cv2.GaussianBlur(a.astype(np.float32),(0,0),r)

def over(dst,col,a): return dst*(1-a[...,None])+np.asarray(col,np.float32)*a[...,None]

def add(dst,col,a): return dst+np.asarray(col,np.float32)*a[...,None]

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

def plates():
    """The clean frames the thumbnails are painted on."""
    c=lambda f,l:{'from':f,'to':f,'look':l}
    S=[dict(id='t1',set='village',state='night',tone='cold',rise=[0,0],people=False,camera=c([.3,3.0,3.0],[-.5,3.1,-2.4])),
       dict(id='t3',set='betel',tone='warm',eventAt=-3,camera=c([-.9,2.5,2.3],[-.55,.35,-.1])),
       dict(id='t4',set='court',state='bench',tone='cold',people=False,eventAt=-3,camera=c([-2.75,2.72,-.95],[-1.72,2.72,-2.4]))]
    for i,s in enumerate(S): s.update(type='world',recreated=False,start=i*5,end=i*5+5)
    os.makedirs(R+'public/mystery/plates',exist_ok=True)
    json.dump(dict(slug='plates',title='t',fps=30,width=W,height=H,durationSec=15,shots=S,captions=[],burnCaptions=False),open(R+'public/mystery/plates/episode.json','w'))
    subprocess.run(['python3','.claude/skills/thi-think-long/scripts/frames.py','plates','--at','0.5'],cwd=R,check=True)

def plate(name,zoom=1.0,dx=0,dy=0):
    a=np.asarray(Image.open(P+name+'_050.jpg').convert('RGB').resize((W,H),Image.LANCZOS),np.float32)/255
    M=np.array([[zoom,0,W/2*(1-zoom)+dx],[0,zoom,H/2*(1-zoom)+dy]],np.float32)
    return cv2.warpAffine(a,M,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)

GOLD=('#fff36b','#ffb400'); WHITE=('#ffffff','#f1eadc')
def words(im,lines,rot=4):
    for s,look,size,x,y,room in lines:
        if look=='label': im=slab(im,s,size,(x,y),rot=rot)
        else: im=text(im,s,size,(x,y),GOLD if look=='gold' else WHITE,rot=rot,stroke=max(16,size//13),extrude=max(12,size//18),maxw=room)
    return im

def figure(kind,cx,foot,h):
    """A person as an outline, drawn at four times the size and made smooth. h is the standing height."""
    k=4; m=Image.new('L',(W*2,H*2)); d=ImageDraw.Draw(m); u=h/100*2; X=lambda x:cx*2+x*u; Y=lambda y:foot*2-y*u
    def limb(pts,w0,w1):
        n=len(pts)-1
        for i in range(n):
            for t in np.linspace(0,1,40):
                q=(i+t)/n; r=(w0+(w1-w0)*q)*u/2; x=pts[i][0]*(1-t)+pts[i+1][0]*t; y=pts[i][1]*(1-t)+pts[i+1][1]*t
                d.ellipse([X(x)-r,Y(y)-r,X(x)+r,Y(y)+r],fill=255)
    poly=lambda p:d.polygon([(X(x),Y(y)) for x,y in p],fill=255)
    if kind=='man':
        poly([(-11,54),(-12,30),(-10,0),(-3,0),(0,6),(4,0),(13,0),(13,28),(11,54)])                       # longyi
        poly([(-11,52),(-13,70),(-15,80),(-9,85),(9,85),(15,80),(12,68),(11,52)])                         # body
        limb([(0,84),(1,91)],8,7); d.ellipse([X(-6),Y(102),X(8),Y(86)],fill=255)                          # neck, head
        limb([(-5,98),(7,97)],7,7); d.ellipse([X(-3.5),Y(108.5),X(4),Y(100)],fill=255)                       # head cloth and topknot
        limb([(-12,80),(-25,94),(-13,110)],8.5,4.6); limb([(-12.5,111.5),(-7.5,115.5)],9.5,9); limb([(-8,109),(-4.5,112)],3.6,3.2)  # raised arm and fist: the court heard of fists, hands and heels, not sticks
        limb([(13,79),(22,66),(33,62)],8,4.5); limb([(33,62),(38,63)],4.5,3)                               # other arm, pointing down at her
    else:
        d.ellipse([X(-24),Y(16),X(20),Y(-2)],fill=255); poly([(-20,10),(-15,28),(6,30),(17,8)])             # folded legs
        limb([(-6,24),(-3,38),(2,47)],21,15); limb([(3,50),(5,56)],7,6)
        d.ellipse([X(-2),Y(70),X(12),Y(54)],fill=255); d.ellipse([X(8),Y(68),X(16),Y(60)],fill=255)         # head bowed back, knot behind
        limb([(-3,46),(-16,52),(-19,66)],7,4.5); limb([(3,46),(-9,57),(-10,70)],7,4.5)                      # both hands up
        limb([(-19,66),(-21,72)],5,3); limb([(-10,70),(-11,76)],5,3)
    return np.asarray(m.resize((W,H),Image.LANCZOS).filter(ImageFilter.GaussianBlur(1.3)),np.float32)/255

def A():
    """The lit door from the yard, the two outlines in it."""
    a=plate('t1',1.62,560,40); g=a.mean(-1); lum=np.clip(g,0,1)
    door=np.clip((a[...,0]-.8)*6,0,1)*np.clip((a[...,1]-.62)*6,0,1); door=blur(door,1.2)
    xs=np.where(door.mean(0)>.35)[0]; ys=np.where(door.mean(1)>.12)[0]; cx=(xs[0]+xs[-1])/2; cy=(ys[0]+ys[-1])/2
    wall=ramp(np.clip(lum*2.1,0,1),[(0,'#010609'),(.3,'#06222c'),(.65,'#0f5566'),(1,'#3fb6c4')])
    near=np.exp(-(((xx-cx)/470)**2+((yy-cy)/560)**2)); hot=ramp(np.clip(lum*1.9,0,1),[(0,'#120201'),(.35,'#7a1605'),(.7,'#f0560f'),(1,'#ffc04a')])
    o=wall*(1-near[...,None])+hot*near[...,None]
    light=ramp(np.clip(1.08-np.hypot((xx-cx)/430,(yy-cy)/640),0,1),[(0,'#ff3b0a'),(.45,'#ff8a12'),(.75,'#ffd34a'),(1,'#fffbe0')])
    o=o*(1-door[...,None])+light*door[...,None]
    o=add(o,hexc('#ff5a14'),blur(door,90)*(1-door)*.95); o=add(o,hexc('#ff8a30'),rays(cx,cy,30,6)*(1-door)*.38)
    foot=ys[-1]-16
    f=np.maximum(figure('man',cx-74,foot,610),figure('woman',cx+122,foot+4,610)); f=f*np.clip(blur((door>.4).astype(np.float32),1)*1.4,0,1)
    o=o*(1-f[...,None])+hexc('#090102')*f[...,None]
    e=np.clip(blur(f,5)-f,0,1); o=add(o,hexc('#ffb040'),e*0)
    o*=1-.72*sm(1080,160,xx)[...,None]
    o=dust(o,'#ffb050',n=130,x0=900); im=fin(o)
    return words(im,[('အမေ့ကို','gold',300,60,225,900),('တစ်ညလုံး','white',230,60,540,820),('ဘာကြောင့် ရိုက်ခဲ့ကြတာလဲ?','label',112,56,880,0)])

def B():
    """The betel leaf, burning red."""
    a=plate('t3',1.08,170,20); hsv=cv2.cvtColor(np.clip(a,0,1),cv2.COLOR_RGB2HSV); lum=a.max(-1)
    leaf=((a[...,1]>.2)&(a[...,0]>.72)&(xx>780)).astype(np.uint8); n,lab,st,_=cv2.connectedComponentsWithStats(cv2.morphologyEx(leaf,cv2.MORPH_OPEN,np.ones((9,9),np.uint8))); i=1+st[1:,4].argmax()
    m=(lab==i).astype(np.uint8); c,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); m=np.zeros_like(m); cv2.fillPoly(m,[max(c,key=len)],1); m=blur(cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((31,31),np.uint8)),6); m=np.clip((m-.5)*5+.5,0,1)
    q=np.argwhere(m>.5); cy,cx=q.mean(0)
    back=ramp(np.clip(1-np.hypot((xx-cx)/1.2,yy-cy)/960,0,1)**1.3,[(0,'#01080c'),(.35,'#053641'),(.68,'#0f8a94'),(1,'#7ff0e6')])+rays(cx,cy,40,9)[...,None]*hexc('#5fe0e0')*.35
    tray=np.clip(blur((lum>.3).astype(np.float32),2),0,1)*.0
    o=back
    sh=blur(np.roll(m,(38,26),(0,1)),26); o=o*(1-.75*sh*(1-m))[...,None]
    v=np.clip((a[...,1]*1.05-.12)/.75,0,1); lf=ramp(v,[(0,'#7a0503'),(.28,'#e01a08'),(.55,'#ff5a12'),(.8,'#ffb030'),(1,'#fff0a0')])
    o=o*(1-m[...,None])+lf*m[...,None]; dist=cv2.distanceTransform((m>.5).astype(np.uint8),cv2.DIST_L2,5)
    o=add(o,hexc('#ffe08a'),np.exp(-dist/6)*m*.85); o=add(o,hexc('#ff4a10'),blur(m,60)*(1-m)*1.0)
    o*=1-.6*sm(1000,120,xx)[...,None]*(1-m[...,None]); o=dust(o,'#ff9a40',n=170,x0=760,big=4); im=fin(o)
    return words(im,[('ကွမ်းရွက် ဝါးပြီး','white',190,60,215,860),('“စပ်တယ်” လို့','gold',300,40,530,960),('ပြောမိတာနဲ့...','label',150,56,870,0)])

def C():
    """The scales tipping, gold on the cold court."""
    a=plate('t4',1.3,260,-190); lum=a.mean(-1)
    gold=np.clip((a[...,0]-a[...,2]*1.12-.03)*9,0,1)*np.clip((a[...,1]-a[...,2]*1.08)*12,0,1); gold=blur(gold*((yy<830)*(xx>1030)*(xx<1850)+(yy>=830)*(np.abs(xx-1485)<200)*(yy<1015)>0),1.2)
    red=np.clip((a[...,0]-a[...,1]*1.7)*7,0,1)*np.clip(a[...,0]*4-.4,0,1); red=blur(red*(xx>1100)*(xx<1760),1.5)
    o=ramp(np.clip(lum*1.9,0,1),[(0,'#01070b'),(.35,'#062a35'),(.7,'#127080'),(1,'#7fe0e6')])
    cx,cy=1450,330; air=np.exp(-(((xx-cx)/430)**2+((yy-cy)/420)**2)); o=add(o,hexc('#ff3a10'),air*.75); o=add(o,hexc('#ffb040'),air**4*.5); o=add(o,hexc('#ff7a30'),rays(cx,cy,34,4)*.3)
    o=o*(1-red[...,None])+ramp(np.clip(lum*2.6,0,1),[(0,'#2a0200'),(.5,'#c8140a'),(1,'#ff5a30')])*red[...,None]
    v=np.clip(lum*2.1,0,1); o=o*(1-gold[...,None])+ramp(v,[(0,'#3a1200'),(.35,'#c86a08'),(.65,'#ffc93a'),(1,'#fff8c8')])*gold[...,None]
    o=add(o,hexc('#ffb030'),blur(gold,12)*.55)
    o*=1-.62*sm(1080,120,xx)[...,None]; o=dust(o,'#ffc060',n=120,x0=800); im=fin(o)
    return words(im,[('သေဒဏ်ကို','gold',300,50,230,900),('ဘာကြောင့်','white',230,60,545,760),('ပယ်ဖျက်ခဲ့တာလဲ?','label',138,56,890,0)])

if __name__=='__main__':
    if not os.path.exists(P+'t4_050.jpg') or 'plates' in sys.argv: plates()
    for n in ([a for a in sys.argv[1:] if a in 'ABC'] or 'ABC'):
        im=globals()[n]().convert('RGB').resize((1280,720),Image.LANCZOS); f=T+n.lower()+'.png'; im.save(f,optimize=True); print(f,round(os.path.getsize(f)/1e6,2),'MB')
