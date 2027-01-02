"""Three thumbnail ideas for the Bernardmyo film, from clean frames of its own 3D places (no photograph of the people exists).
    python3 episodes/bernardmyo-1888/thumbs.py frames   then   python3 episodes/bernardmyo-1888/thumbs.py [A|B|C]"""
import sys; sys.path.insert(0, '.claude/skills/thi-think-long/scripts')
from thumb_kit import *
kit = Kit('bernardmyo-1888')
if 'frames' in sys.argv:
    kit.frames(('soldier','c15',2.2,still([-1.5,1.7,-1.9],[-1.5,1.75,-6],eventAt=20)), ('soldier2','c08',2,still([-.9,1.5,-5.6],[-1.5,1.55,-9])), ('basket','a07',3,still([-1.1,.9,1.7],[-.55,.42,-.3],eventAt=-5,tone='cold')),
               ('noose','a10',1,still([-.9,1.9,1.8],[-1.1,2.2,-2],eventAt=50)), ('leaves','d12',3,still([-.6,1.4,-.5],[-.7,.3,-4],eventAt=-9)))
    raise SystemExit
