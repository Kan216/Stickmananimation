"""What every thumbnail needs: clean frames of the film's own 3D places, recolouring, light and fat letters.
In episodes/<slug>/thumbs.py: from thumb_kit import *; kit = Kit('<slug>'); examples: nagai-camera, thayet-jail."""
import sys, math, json, os, subprocess
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter
R = str(__import__('pathlib').Path(__file__).resolve().parents[4]) + '/'
W, H = 1920, 1080
FONT = R + 'examples/burmese-internet/fonts/NotoSansMyanmar-Black.ttf'

class Kit:
    def __init__(k, slug): k.slug, k.out = slug, R + f'out/mystery/{slug}/'
    def frames(k, *want):
        """want: (name, shot id to copy, second, changed fields). Draws each without words, labels or subtitles."""
        e = json.load(open(R + f'public/mystery/{k.slug}/episode.json')); S = {s['id']: s for s in e['shots']}; shots = []; jobs = []
        for i, (name, src, t, more) in enumerate(want):
            s = {a: b for a, b in S[src].items() if a not in ('text', 'textPos', 'recreated', 'evidence', 'credit', 'shake')}
            s.update(id=name, start=i * 6, end=i * 6 + 6, **{'in': 'cut'}); s.update(more); shots.append(s); jobs.append({'name': name, 'frame': int((i * 6 + t) * e['fps'])})
        tmp = k.slug + '-thumb'; e.update(slug=tmp, durationSec=6 * len(want), captions=[], burnCaptions=False, shots=shots)
        os.makedirs(R + f'public/mystery/{tmp}', exist_ok=True); os.makedirs(k.out + 'th', exist_ok=True)
        json.dump(e, open(R + f'public/mystery/{tmp}/episode.json', 'w'), ensure_ascii=False); json.dump(jobs, open(k.out + 'th/jobs.json', 'w'))
        subprocess.run(['node', '.claude/skills/thi-think-long/scripts/stills.mjs', f'out/mystery/{k.slug}/th'], cwd=R, check=True, env={**os.environ, 'REMOTION_EPISODE': tmp})
    def take(k, name, x=0, y=0, w=W, flip=False):
        """Part of a clean frame, w pixels wide from (x, y), filling the picture."""
        im = Image.open(k.out + f'th/{name}.jpg').convert('RGB'); im = im.transpose(Image.FLIP_LEFT_RIGHT) if flip else im
        return np.asarray(im.crop((x, y, x + w, y + w * 9 // 16)).resize((W, H), Image.LANCZOS), np.float32) / 255
    def save(k, name, im): im.convert('RGB').resize((1280, 720), Image.LANCZOS).save(k.out + f'thumbnail-{name.lower()}.png')

def still(f, look, **k): return {'camera': {'from': f, 'to': f, 'look': look}, **k}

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

def lum(a): return a@np.array([.3,.59,.11],np.float32)
def dark_left(o,k,a=1000,b=100): return o*(1-k*sm(a,b,xx))[...,None]
YELLOW=('#fff36b','#ffb400'); WHITE=('#ffffff','#f1eadc')
FIRE=[(0,'#1a0300'),(.25,'#a01804'),(.5,'#ff5a0c'),(.75,'#ffb52a'),(1,'#fff6c8')]
COLD=[(0,'#01060a'),(.35,'#0a2f3c'),(.7,'#2f8494'),(1,'#c4f0f0')]

def cut(a, rect, sure=(), no=(), it=6):
    """The subject's outline, found from a box round it and a few strokes inside (sure) and outside (no)."""
    s = .5; im = cv2.resize((a[..., ::-1] * 255 * 1.6).clip(0, 255).astype(np.uint8), None, fx=s, fy=s, interpolation=cv2.INTER_AREA); m = np.full(im.shape[:2], cv2.GC_BGD, np.uint8)
    x0, y0, x1, y1 = [int(v * s) for v in rect]; m[y0:y1, x0:x1] = cv2.GC_PR_FGD
    for pts, c in [(p, cv2.GC_FGD) for p in sure] + [(p, cv2.GC_BGD) for p in no]: cv2.fillPoly(m, [(np.array(pts) * s).astype(np.int32)], c)
    cv2.grabCut(im, m, None, np.zeros((1, 65)), np.zeros((1, 65)), it, cv2.GC_INIT_WITH_MASK)
    g = ((m == 1) | (m == 3)).astype(np.uint8); g = cv2.morphologyEx(g, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)); n, lab, st, _ = cv2.connectedComponentsWithStats(g); g = (lab == 1 + int(np.argmax(st[1:, 4]))).astype(np.float32)
    return sm(.35, .65, blur(cv2.resize(g, (W, H), interpolation=cv2.INTER_LINEAR), 2.2))

def shape(*polys, r=1.5):
    """A soft-edged mask from outlines, given in pixels of the 1920 x 1080 picture."""
    m = np.zeros((H, W), np.uint8)
    for p in polys: cv2.fillPoly(m, [np.array(p, np.int32)], 255, cv2.LINE_AA)
    return blur(m / 255, r)
