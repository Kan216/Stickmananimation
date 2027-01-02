"""Three thumbnail ideas for the Henzada film, from clean frames of its own 3D places (no photograph of the cases exists).
    python3 episodes/henzada-1926/thumbs.py frames   then   python3 episodes/henzada-1926/thumbs.py [A|B|C]"""
import sys; sys.path.insert(0, '.claude/skills/thi-think-long/scripts')
from thumb_kit import *
kit = Kit('henzada-1926')
if 'frames' in sys.argv:
    kit.frames(('attack','f08',3.2,still([-3.0,1.8,3.4],[-.6,3.1,-4],eventAt=1.3)), ('file','b06',4,still([.1,2.1,1.9],[-.62,.1,0],eventAt=.5,tone='warm')),
               ('gang','g03',4.5,still([-.2,1.2,-1.4],[-2.4,1.9,-9])), ('ring','e09',2,still([-1.2,1.2,-1],[-2.6,1.5,-9],tone='warm')))
    raise SystemExit
