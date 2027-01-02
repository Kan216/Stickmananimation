"""Three thumbnail ideas for the Bernardmyo film, from clean frames of its own 3D places (no photograph of the people exists).
    python3 episodes/bernardmyo-1888/thumbs.py frames   then   python3 episodes/bernardmyo-1888/thumbs.py [A|B|C]"""
import sys; sys.path.insert(0, '.claude/skills/thi-think-long/scripts')
from thumb_kit import *
kit = Kit('bernardmyo-1888')
if 'frames' in sys.argv:
    kit.frames(('soldier','c15',2.2,still([-1.5,1.7,-1.9],[-1.5,1.75,-6],eventAt=20)), ('soldier2','c08',2,still([-.9,1.5,-5.6],[-1.5,1.55,-9])),
               ('basket','a07',3,still([-1.1,.9,1.7],[-1.0,.42,-.3],eventAt=-5,tone='cold')))
    raise SystemExit

def fire(a, m, X, Y):
    """The subject m hot, everything else cold, with a light behind it."""
    L = lum(a); o = ramp(np.clip(L * 1.5, 0, 1), COLD)
    o = add(o, hexc('#ff5a14'), (blur(m, 130) + blur(m, 40) * .5) * (1 - m) * (.25 + L * 1.5)) + rays(X, Y, seed=8)[..., None] * hexc('#ff8a30') * .5 * (1 - m[..., None])
    o = o * (1 - m[..., None]) + ramp(np.clip(L * 1.25 + .06, 0, 1), FIRE) * m[..., None]
    return fin(dust(dark_left(o, .7, 1000, 150), '#ffb060', n=150, x0=800))

def A():
    """The soldier on the path, his back to us."""
    a = kit.take('soldier2', 130, 120, 1160)
    m = cut(a, (1120, 30, 1640, 1080), sure=[[(1290,90),(1400,90),(1400,220),(1290,220)],[(1260,260),(1440,260),(1430,1060),(1270,1060)]])
    im = fire(a, m, 1350, 420)
    im = text(im, 'အမေနဲ့သမီးကို', 215, (40, 205), WHITE, rot=4, stroke=22, extrude=15, maxw=880)
    im = text(im, 'သတ်ခဲ့သူ', 360, (40, 525), YELLOW, rot=4, stroke=28, extrude=20, maxw=920)
    return slab(im, 'ကြိုးစင် မတက်ခဲ့ရဘူး', 126, (50, 885), rot=4)

def B():
    """The family's basket on the path."""
    a = kit.take('basket', 330, 120, 1590); m = blur(sm(.02, .10, a[..., 0] - a[..., 2]) * sm(.16, .24, lum(a)) * (yy < 760), 2)
    m = np.maximum(m, shape(cv2.ellipse2Poly((1106, 490), (172, 104), 72, 0, 360, 4)))
    im = fire(a, m, 1150, 420)
    im = text(im, 'အာလူးရောင်းသွားတဲ့', 190, (40, 200), WHITE, rot=4, stroke=22, extrude=15, maxw=900)
    im = text(im, 'မိသားစု', 370, (40, 525), YELLOW, rot=4, stroke=28, extrude=20, maxw=860)
    return slab(im, 'ဘာလို့ ပြန်မလာတော့တာလဲ?', 112, (50, 885), rot=4)

def C():
    """The soldier and his rifle; the witness heard two shots, minutes apart."""
    a = kit.take('soldier', 260, 180, 1600)
    m = cut(a, (840, 130, 1720, 1080), sure=[[(1420,200),(1600,200),(1600,290),(1420,290)],[(1480,460),(1610,460),(1610,1060),(1500,1060)],[(1040,497),(1380,497),(1380,508),(1040,508)]],
            no=[[(840,130),(1370,130),(1300,470),(840,470)],[(840,660),(1400,700),(1420,900),(1490,1080),(840,1080)]])
    im = fire(a, m, 1520, 420)
    im = text(im, 'သေနတ်သံ နှစ်ချက်ကြားက', 180, (40, 195), WHITE, rot=4, stroke=22, extrude=15, maxw=960)
    im = text(im, '၆ မိနစ်', 350, (40, 520), YELLOW, rot=4, stroke=28, extrude=20, maxw=760)
    return slab(im, 'ဘာဖြစ်ခဲ့တာလဲ?', 150, (50, 880), rot=4)

for n, fn in (('A', A), ('B', B), ('C', C)):
    if len(sys.argv) < 2 or n in sys.argv[1:]: kit.save(n, fn())
