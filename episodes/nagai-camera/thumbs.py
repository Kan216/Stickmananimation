"""Three thumbnail ideas for the Nagai film. The famous photograph is Reuters' own, so each starts from a clean frame of the film's 3D places.
    python3 episodes/nagai-camera/thumbs.py frames   then   python3 episodes/nagai-camera/thumbs.py [A|B|C]"""
import sys; sys.path.insert(0, '.claude/skills/thi-think-long/scripts')
from thumb_kit import *
kit = Kit('nagai-camera')
if 'frames' in sys.argv:
    kit.frames(('road','a03',5,still([1.6,1.5,3.6],[-.95,.72,0],eventAt=-5)), ('held','a04',3,still([-.7,1.2,4.4],[-1.0,2.1,0])),
               ('reels','f02',3,still([-1.3,3.5,4.6],[-1.9,.25,0],tone='warm')), ('lens','b07',3,still([1.3,.9,2.7],[-.55,.72,.2],tone='cold')))
    raise SystemExit

def cut(a, rect, sure=(), no=(), it=6):
    """The subject's outline, found from a box round it and a few strokes inside (sure) and outside (no)."""
    s = .5; im = cv2.resize((a[..., ::-1] * 255 * 1.6).clip(0, 255).astype(np.uint8), None, fx=s, fy=s, interpolation=cv2.INTER_AREA); m = np.full(im.shape[:2], cv2.GC_BGD, np.uint8)
    x0, y0, x1, y1 = [int(v * s) for v in rect]; m[y0:y1, x0:x1] = cv2.GC_PR_FGD
    for pts, c in [(p, cv2.GC_FGD) for p in sure] + [(p, cv2.GC_BGD) for p in no]: cv2.fillPoly(m, [(np.array(pts) * s).astype(np.int32)], c)
    cv2.grabCut(im, m, None, np.zeros((1, 65)), np.zeros((1, 65)), it, cv2.GC_INIT_WITH_MASK)
    g = ((m == 1) | (m == 3)).astype(np.uint8); g = cv2.morphologyEx(g, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)); n, lab, st, _ = cv2.connectedComponentsWithStats(g); g = (lab == 1 + int(np.argmax(st[1:, 4]))).astype(np.float32)
    return sm(.35, .65, blur(cv2.resize(g, (W, H), interpolation=cv2.INTER_LINEAR), 2.2))

def A():
    """The hand keeps the camera up; the soldiers are cold shapes behind it."""
    a = kit.take('held'); L = lum(a)
    m = cut(a, (1000, 245, 1860, 1080), sure=[[(1060,330),(1230,330),(1230,560),(1060,560)],[(1290,330),(1500,300),(1560,620),(1120,690)],[(1560,420),(1620,520),(1740,1078),(1600,1078)],[(1380,270),(1480,280),(1560,350),(1480,330)]], no=[[(1000,760),(1500,760),(1540,1080),(1000,1080)]])
    o = ramp(np.clip(L * 1.5, 0, 1), COLD); hot = ramp(np.clip(L * 1.25 + .1, 0, 1), FIRE)
    light = blur(m, 130) * 1.0 + blur(m, 45) * .5
    o = add(o, hexc('#ff5a14'), light * (1 - m) * (.25 + L * 1.5)) + rays(1330, 480, seed=8)[..., None] * hexc('#ff8a30') * .5 * (1 - m[..., None])
    o = o * (1 - m[..., None]) + hot * m[..., None]; o = dust(dark_left(o, .7, 1000, 150), '#ffb060', n=150, x0=800); im = fin(o)
    im = text(im, 'နောက်ဆုံးအထိ', 230, (40, 215), WHITE, rot=4, stroke=22, extrude=15, maxw=900)
    im = text(im, 'မလွှတ်ခဲ့တဲ့', 340, (40, 530), YELLOW, rot=4, stroke=27, extrude=19, maxw=950)
    return slab(im, 'ကင်မရာ', 190, (56, 850), rot=4)

def B():
    """The lens looks at us; what it saw is still burning in it."""
    q = W / 1660; X, Y = 0, 120; a = kit.take('lens', X, Y, 1660); L = lum(a)
    cx, cy, rx, ry = (1410 - X) * q, (610 - Y) * q, 236 * q, 262 * q; d = np.hypot((xx - cx) / rx, (yy - cy) / ry); eye = sm(1.0, .97, d)
    ang = np.arctan2(yy - cy, xx - cx); r = np.random.default_rng(2); f = np.zeros_like(ang)
    for k in range(60): c = r.uniform(-math.pi, math.pi); f += r.uniform(.2, 1) * np.exp(-((np.abs((ang - c + math.pi) % (2 * math.pi) - math.pi)) / r.uniform(.02, .07)) ** 2)
    v = np.clip(1.05 - d * .95 + f * .16 * sm(.15, .7, d) * sm(1.05, .8, d), 0, 1); fire = ramp(v, FIRE); pup = sm(.34, .30, d)
    o = ramp(np.clip(L * 1.9, 0, 1), COLD); o = add(o, hexc('#ff5a14'), blur(eye, 150) * 1.1 * (.12 + L * 1.4) + blur(eye, 40) * .5 * (1 - eye))
    o = o * (1 - eye[..., None]) + fire * eye[..., None]; o = o * (1 - pup[..., None]) + np.array([.02, .005, .01], np.float32) * pup[..., None]
    gl = np.exp(-(((xx - cx + 110) / 58) ** 2 + ((yy - cy + 125) / 38) ** 2)); o = add(o, (1, .95, .85), gl * .9)
    o = dust(dark_left(o, .6, 900, 100), '#ffb060', n=150, x0=800); im = fin(o)
    im = text(im, 'ကင်မရာထဲက', 230, (40, 205), WHITE, rot=4, stroke=22, extrude=15, maxw=860)
    im = text(im, '၁၉ စက္ကန့်', 360, (40, 520), YELLOW, rot=4, stroke=28, extrude=20, maxw=920)
    return slab(im, 'ဘယ်ရောက်သွားလဲ?', 138, (50, 880), rot=4)

def C():
    """The cassette, and a stretch of it gone dark."""
    a = kit.take('reels'); L = lum(a); m = np.zeros((H, W), np.uint8)
    cv2.fillPoly(m, [np.array([(812,385),(830,362),(1770,286),(1800,292),(1960,400),(1960,930),(965,1073),(925,1050),(905,985)])], 255, cv2.LINE_AA); m = blur(m / 255, 1.5)
    hot = ramp(np.clip(L * 1.35 + .16 * sm(.03, .09, L), 0, 1), [(0,'#240402'),(.2,'#a81505'),(.45,'#ff4a10'),(.7,'#ffb52a'),(1,'#fff6d8')])
    o = ramp(np.clip(L * 2.6, 0, 1), COLD); o = add(o, hexc('#ff4a10'), (blur(m, 90) * .8 + blur(m, 25) * .4) * (1 - m) * (.15 + L * 2.5)); o = o * (1 - m[..., None]) + hot * m[..., None]
    o = dust(dark_left(o, .6, 1000, 150), '#ffb060', n=120, x0=800); im = fin(o)
    im = text(im, 'ဒီတိပ်ခွေကို', 215, (40, 200), WHITE, rot=4, stroke=22, extrude=15, maxw=760)
    im = text(im, 'တမင်', 350, (40, 545), YELLOW, rot=4, stroke=28, extrude=20, maxw=760)
    return slab(im, 'ဖျက်ခဲ့တာလား?', 148, (56, 880), rot=4)

for n, fn in (('A', A), ('B', B), ('C', C)):
    if len(sys.argv) < 2 or n in sys.argv[1:]: kit.save(n, fn())
