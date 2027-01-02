"""Three thumbnail ideas for the 1983 film. The news photographs belong to the agencies, so each starts from a clean frame of the film's 3D places.
    python3 episodes/rangoon-1983/thumbs.py frames   then   python3 episodes/rangoon-1983/thumbs.py [A|B|C]"""
import sys; sys.path.insert(0, '.claude/skills/thi-think-long/scripts')
from thumb_kit import *
kit = Kit('rangoon-1983')
if 'frames' in sys.argv:
    kit.frames(('grenade', 'h10', 3, still([-.9,1.15,1.9],[-.62,.38,0])), ('grenade2', 'h10', 3, still([.9,.95,1.9],[-.5,.42,0],tone='warm')),
               ('blast', 'f04', .55, still([5.4,1.5,9.5],[-3.2,4.2,-8],eventAt=.1)), ('blast2', 'f04', .9, still([-3,1.4,8.5],[-4.2,4.6,-8],eventAt=.1)),
               ('remote', 'a06', 3, still([.35,1.75,1.9],[-.62,.3,0],eventAt=1)), ('remote2', 'a06', 3, still([-.5,1.5,2.1],[-.75,.3,0],eventAt=1)))
    raise SystemExit

def A():
    """The grenade, hot on cold."""
    a = kit.take('grenade', 200, 120, 1660); q = W / 1660; L = lum(a); P = lambda pts: [((x - 200) * q, (y - 120) * q) for x, y in pts]
    m = cut(a, ((905-200)*q, (245-120)*q, (1700-200)*q, (945-120)*q), sure=[P([(1260,330),(1560,300),(1650,560),(1560,760),(1300,780),(1200,620)]), P([(950,560),(1020,520),(1180,480),(1220,640),(1050,700),(960,680)])], no=[P([(905,760),(1120,760),(1120,940),(905,940)]), P([(905,245),(1100,245),(905,460)])])
    ring = np.zeros((H, W), np.uint8); c = P([(1006, 764)])[0]; cv2.ellipse(ring, (int(c[0]), int(c[1])), (int(75*q), int(88*q)), 0, 0, 360, 255, int(15*q), cv2.LINE_AA); m = np.maximum(m, blur(ring / 255, 1.3))
    hot = ramp(np.clip(1.05 * np.clip(L * 1.4, 0, 1) ** .8 * .82 + .1, 0, 1), FIRE); o = ramp(np.clip(L * 1.1, 0, 1), COLD); o = add(o, hexc('#ff4a10'), (blur(m, 120) * 1.1 + blur(m, 35) * .5) * (1 - m) * (.2 + L * 1.6))
    o = o + rays(1380, 480, seed=5)[..., None] * hexc('#ff7a28') * .55 * (1 - m[..., None]); o = o * (1 - m[..., None]) + hot * m[..., None]
    o = dust(dark_left(o, .65, 950, 150), '#ffb060', n=150, x0=800); im = fin(o)
    im = text(im, 'ဗုံးသမားကို', 235, (40, 205), WHITE, rot=4, stroke=22, extrude=15, maxw=860)
    im = text(im, 'ဖမ်းခဲ့တဲ့', 350, (40, 520), YELLOW, rot=4, stroke=28, extrude=20, maxw=820)
    return slab(im, 'သာမန် အမျိုးသမီး', 128, (50, 890), rot=4)

def B():
    """The blast that missed the president, and the bugle that saved him."""
    a = kit.take('blast2', 100, 45, 1760); L = lum(a); cx, cy = (1355 - 100) * W / 1760, (540 - 45) * W / 1760; d = np.hypot((xx - cx), (yy - cy) * 1.15)
    near = np.exp(-(d / 620) ** 2); warm = np.clip((a[..., 0] - a[..., 2]) * 5, 0, 1); w = np.clip(near * 1.15 + warm * .55 * np.exp(-(d / 1000) ** 2), 0, 1)
    hot = ramp(np.clip(L * .95 + .1 * near, 0, 1), FIRE); o = ramp(np.clip(L * 1.15, 0, 1), COLD); o = o * (1 - w[..., None]) + hot * w[..., None]
    o = add(o, hexc('#ff6a18'), np.exp(-(d / 420) ** 2) * .7) + rays(cx, cy, seed=6)[..., None] * hexc('#ffa040') * .7; core = np.exp(-(d / 150) ** 2); o = add(o, (1, .93, .7), core)
    o = dust(dark_left(o, .7, 1000, 150), '#ffb060', n=170, x0=700); im = fin(o)
    im = text(im, 'သမ္မတကို', 250, (40, 205), WHITE, rot=4, stroke=22, extrude=15, maxw=800)
    im = text(im, 'ကယ်ခဲ့တဲ့', 350, (40, 530), YELLOW, rot=4, stroke=28, extrude=20, maxw=850)
    return slab(im, 'ခရာသံ', 200, (56, 860), rot=4)

def C():
    """The button, a moment too early."""
    x, y, q = 300, 236, W / 1500; a = kit.take('remote', x, y, 1500); L = lum(a); P = lambda pts: [((u - x) * q, (v - y) * q) for u, v in pts]; cx, cy = P([(1290, 812)])[0]
    m = sm(1.03, .97, np.hypot((xx - cx) / (158 * q), (yy - cy) / (156 * q))); th = shape(P([(1378,922),(1381,884),(1402,862),(1436,851),(1468,855),(1500,866),(1712,1082),(1560,1082)])); m = m * (1 - th)
    o = ramp(np.clip(L * .85, 0, 1), COLD); o = add(o, hexc('#ff2a10'), (blur(m, 130) * 1.9 + blur(m, 40) * .8) * (1 - m) * (.25 + L))
    v = np.clip(.62 - .25 * (yy - cy) / (156 * q) + .15 * (1 - np.hypot(xx - cx, yy - cy) / (158 * q)), 0, 1); red = ramp(v, [(0, '#5a0200'), (.4, '#e01808'), (.7, '#ff5a20'), (1, '#ffd9a0')])
    o = o * (1 - m[..., None]) + red * m[..., None]; o = dust(dark_left(o, .6, 900, 100), '#ff9060', n=110, x0=800); im = fin(o)
    im = text(im, 'ခလုတ်ကို', 250, (40, 205), WHITE, rot=4, stroke=22, extrude=15, maxw=760)
    im = text(im, 'စောပြီး', 380, (40, 530), YELLOW, rot=4, stroke=28, extrude=20, maxw=800)
    return slab(im, 'နှိပ်မိခဲ့တယ်', 165, (56, 870), rot=4)

for n, fn in (('A', A), ('B', B), ('C', C)):
    if len(sys.argv) < 2 or n in sys.argv[1:]: kit.save(n, fn())
