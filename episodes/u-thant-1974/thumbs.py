"""Three thumbnail ideas for the U Thant film. The photographs of 1974 are copyrighted, so each starts from a clean frame of the film's 3D places.
    python3 episodes/u-thant-1974/thumbs.py frames   then   python3 episodes/u-thant-1974/thumbs.py [A|B|C]"""
import sys; sys.path.insert(0, '.claude/skills/thi-think-long/scripts')
from thumb_kit import *
kit = Kit('u-thant-1974')
if 'frames' in sys.argv:
    kit.frames(('coffin', 'a11', 3, still([.9,1.75,-.5],[-1.05,1.55,-3.75],tone='warm')), ('tomb', 'f07', 3, still([1.9,1.35,2.7],[-1.85,1.15,-2.2])),
               ('alone', 'c11', 3, still([2.5,1.55,-1.9],[-3.2,1.1,-2.2])), ('alone2', 'c11', 3, still([2.1,1.7,.6],[-3.3,1.0,-2.3])))
    raise SystemExit

def red(a, k=2.1): return blur(((a[..., 0] > k * a[..., 1]) & (a[..., 0] > .06)).astype(np.float32), 1.2)
def heat(o, m, L, cx, cy, hot, seed=7):
    """The subject in fire colours, its light on the cold things round it."""
    o = add(o, hexc('#ff5a14'), (blur(m, 130) * 1.1 + blur(m, 40) * .5) * (1 - m) * (.2 + L * 1.6)) + rays(cx, cy, seed=seed)[..., None] * hexc('#ff8a30') * .5 * (1 - m[..., None])
    return o * (1 - m[..., None]) + hot * m[..., None]

def A():
    """The coffin over the heads of the crowd."""
    x, y, q = 330, 70, W / 1420; a = kit.take('coffin', x, y, 1420); L = lum(a); P = lambda pts: [((u - x) * q, (v - y) * q) for u, v in pts]
    box = shape(P([(924,278),(1040,234),(1350,222),(1584,362),(1572,540),(1418,604),(980,568)])); m = sm(.35, .65, box * red(a, 2.3)); m = m * (1 - sm(1.06, 1.0, np.hypot((xx - 1566) / 120, (yy - 535) / 122))) * (1 - shape([(850,455),(905,440),(935,470),(930,640),(850,640)], r=3)) * (1 - shape([(1590,560),(1700,560),(1700,700),(1590,700)], r=3)); fl = shape(P([(1060,240),(1130,190),(1400,185),(1490,270),(1470,290),(1350,226)])) * sm(.16, .3, L)
    o = ramp(np.clip(L * 1.15, 0, .8), COLD); hot = ramp(np.clip(L * 2.6 + .22, 0, 1), FIRE); o = heat(o, m, L, 1330, 430, hot); o = o * (1 - fl[..., None]) + ramp(np.clip(L * 1.5 + .2, 0, 1), FIRE) * fl[..., None]
    o = dust(dark_left(o, .7, 1000, 150), '#ffb060', n=150, x0=800); im = fin(o)
    im = text(im, 'ဦးသန့်ရဲ့', 250, (40, 205), WHITE, rot=4, stroke=22, extrude=15, maxw=760)
    im = text(im, 'ခေါင်းတလားကို', 330, (40, 520), YELLOW, rot=4, stroke=27, extrude=19, maxw=930)
    return slab(im, 'ဘာကြောင့် လုယူခဲ့လဲ?', 128, (50, 880), rot=4)

def B():
    """The brick tomb, lit from inside, at two in the morning."""
    a = kit.take('tomb', 130, 40, 1790); q = W / 1790; L = lum(a); P = lambda pts: [((u - 130) * q, (v - 40) * q) for u, v in pts]
    m = shape(P([(678,372),(850,326),(1466,264),(1590,296),(1806,428),(1762,440),(1760,776),(1550,1038),(1452,1036),(1250,986),(800,880),(768,826),(768,500),(790,430),(678,420)]))
    o = ramp(np.clip(L * 1.25, 0, 1), COLD); hot = ramp(np.clip(L * 2.7 * (1 - .55 * sm(.3, .6, L)) + .12, 0, 1), FIRE); o = heat(o, m, L, 1250, 600, hot, 9)
    o = dust(dark_left(o, .65, 950, 150), '#ffb060', n=150, x0=800); im = fin(o)
    im = text(im, 'မနက် ၂ နာရီမှာ', 225, (40, 205), WHITE, rot=4, stroke=22, extrude=15, maxw=900)
    im = text(im, 'အုတ်ဂူကို', 350, (40, 525), YELLOW, rot=4, stroke=28, extrude=20, maxw=780)
    return slab(im, 'ရိုက်ခွဲခဲ့တယ်', 165, (56, 870), rot=4)

def C():
    """Hardly anyone came to meet him."""
    a = kit.take('alone2', flip=True); L = lum(a); m = shape([(W - 2*u, 2*(v - 540)) for u, v in [(0,922),(18,910),(490,861),(554,882),(609,902),(606,921),(594,925),(594,1008),(605,1012),(604,1022),(560,1036),(360,1082),(0,1082)]])
    o = ramp(np.clip(L * 1.35, 0, 1), COLD); hot = ramp(np.clip(L * 4.2 + .16, 0, 1), FIRE); o = heat(o, m, L, 1450, 760, hot, 4)
    o = dust(dark_left(o, .6, 950, 150), '#ffb060', n=120, x0=800); im = fin(o)
    im = text(im, 'ကမ္ဘာကျော် ဦးသန့်ကို', 190, (40, 190), WHITE, rot=4, stroke=21, extrude=14, maxw=1150)
    im = text(im, 'ဘာကြောင့်', 350, (40, 500), YELLOW, rot=4, stroke=28, extrude=20, maxw=850)
    return slab(im, 'အေးစက်ခဲ့ကြလဲ?', 150, (56, 850), rot=4)

for n, fn in (('A', A), ('B', B), ('C', C)):
    if len(sys.argv) < 2 or n in sys.argv[1:]: kit.save(n, fn())
