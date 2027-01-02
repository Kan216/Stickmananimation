"""Three thumbnail ideas for the Henzada film, from clean frames of its own 3D places (no photograph of the cases exists).
    python3 episodes/henzada-1926/thumbs.py frames   then   python3 episodes/henzada-1926/thumbs.py [A|B|C]"""
import sys; sys.path.insert(0, '.claude/skills/thi-think-long/scripts')
from thumb_kit import *
kit = Kit('henzada-1926')
if 'frames' in sys.argv:
    kit.frames(('attack','f08',3.2,still([3.4,1.9,2.4],[.2,3.0,-4],eventAt=1.3)), ('file','b06',4,still([-.35,2.0,1.75],[-1.05,.1,-.05],state='file',eventAt=50,tone='warm')),
               ('gang','g03',4.5,still([-1.2,1.0,-3.0],[-2.6,1.75,-9])))
    raise SystemExit

def A():
    """Men with torches come down the village street."""
    a = kit.take('gang', 250, 170, 1340); L = lum(a); m = blur(sm(.0, .05, a[..., 0] - a[..., 2]), 2)
    o = ramp(np.clip(L * 1.7, 0, 1), COLD); hot = ramp(np.clip(L * 1.9 + .05, 0, 1), FIRE)
    o = add(o, hexc('#ff5a14'), blur(m, 90) * .5 * (1 - m) * (.2 + L)); o = o * (1 - m[..., None]) + hot * m[..., None]
    im = fin(dust(dark_left(o, .8, 1050, 250), '#ffb060', n=170, x0=700))
    im = text(im, 'လူသတ်သမားကို', 210, (40, 205), WHITE, rot=4, stroke=22, extrude=15, maxw=900)
    im = text(im, 'သိရက်နဲ့', 360, (40, 520), YELLOW, rot=4, stroke=28, extrude=20, maxw=960)
    return slab(im, 'အပြစ်မပေးနိုင်ခဲ့ဘူး', 128, (50, 880), rot=4)

def B():
    """Two shadows on the courtroom wall."""
    a = kit.take('attack'); L = lum(a)
    o = ramp(np.clip(L * 1.5, 0, 1), [(0,'#050000'),(.2,'#7a0c02'),(.5,'#ff4a10'),(.8,'#ffb52a'),(1,'#fff0c0')])
    im = fin(dust(dark_left(o, .85, 1050, 250), '#ffb060', n=120, x0=800))
    im = text(im, 'တရားသူကြီးရှေ့မှာ', 200, (40, 200), WHITE, rot=4, stroke=22, extrude=15, maxw=900)
    im = text(im, 'သက်သေကို', 330, (40, 510), YELLOW, rot=4, stroke=28, extrude=20, maxw=920)
    return slab(im, 'သတ်ခဲ့တာလား?', 160, (50, 870), rot=4)

def C():
    """The district's file."""
    a = kit.take('file'); L = lum(a); m = blur(sm(.0, .12, a[..., 1] - .30), 2)
    im = fin(dust(dark_left(np.clip(a * np.array([1.25, 1.1, .9]), 0, 1.4) * (.55 + .7 * m[..., None]), .85, 800, 150), '#ffb060', n=120, x0=800))
    im = text(im, 'လူသတ်မှု', 250, (40, 205), WHITE, rot=4, stroke=22, extrude=15, maxw=760)
    im = text(im, '၅၀ ကျော်', 350, (40, 520), YELLOW, rot=4, stroke=28, extrude=20, maxw=780)
    return slab(im, 'တရားခံ ဘယ်မှာလဲ?', 128, (50, 880), rot=4)

for n, fn in (('A', A), ('B', B), ('C', C)):
    if len(sys.argv) < 2 or n in sys.argv[1:]: kit.save(n, fn())
