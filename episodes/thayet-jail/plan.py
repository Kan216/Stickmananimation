# The shot plan of the Thayetmyo jail film (1881).  python3 episodes/thayet-jail/plan.py  ->  shots.json
# The sick are only shapes under a cloth; the count is told with lamps that go out. The cause was never proved, so no shot says what it was.
import sys; sys.path.insert(0, '.claude/skills/thi-think-long/scripts')
from plan_kit import *

RIV = [[[97.35,25.4],[97.2,24.8],[97.25,24.3],[96.85,24.22],[96.35,24.1],[96.1,23.75],[95.98,23.3],[96.0,22.75],[95.97,22.5],[95.98,22.3],[96.03,22.15],[96.047,22.05],[96.055,21.98],[96.03,21.91],[95.99,21.873],[95.93,21.862],[95.82,21.87],[95.65,21.85],[95.45,21.75],[95.25,21.55],[95.12,21.35],[94.95,21.15],[94.85,20.9],[94.83,20.5],[94.95,20.1],[95.1,19.6],[95.19,19.32],[95.22,19.1],[95.2,18.8],[95.25,18.5],[95.3,18.1],[95.45,17.7],[95.3,17.2],[95.0,16.6],[94.9,16.0]]]
P = 'mystery/thayet-jail/'
# cameras outside the gate
GATE = cam([-6.8,1.7,15.5], [-4.6,1.8,12.4], [.6,3.1,0])
GATE_LOW = cam([5.4,.6,10.5], [4.4,.7,8.6], [-.4,3.4,0])
GATE_FAR = cam([-15,3.2,22], [-12.5,3,19.5], [1,3.2,0])
WALLS = cam([-15,1.6,7.5], [-10.5,1.7,6.6], [-1,3.0,0])
OUT = cam([-6.2,1.5,9.5], [-5.2,1.6,8.4], [.2,2.3,0])
LEAVES = cam([1.6,1.7,10.8], [1.0,1.7,9.2], [0,2.2,-1])
# cameras in the yard
YARD = cam([-2.6,2.3,5.4], [-1.4,2.4,3.4], [.4,3.0,-12])
MEN = cam([-3.4,1.5,1.4], [-2.4,1.5,.7], [.9,1.8,-9])
MEN2 = cam([3.6,1.5,1.4], [2.7,1.5,.7], [-1.5,2.0,-9])
UPPER = cam([-4.6,1.7,-4], [-3,1.9,-7.4], [.4,5.0,-20])
# cameras in the ward
AISLE = cam([.7,2.35,5.2], [.2,2.1,3.0], [0,1.0,-6])
SIDE = cam([1.3,1.25,3.4], [1.05,1.1,2.4], [-2.6,.7,-1.6])
LOW = cam([.2,.62,3.4], [.1,.66,2.3], [-.5,.95,-6])
HIGH = cam([0,3.35,4.4], [0,3.2,2.2], [0,.4,-4.6])
RIGHT = cam([-1.3,1.3,3.0], [-.9,1.2,1.8], [2.3,.6,-3.6])
CLOSE = cam([-.9,1.0,1.9], [-1.15,.92,1.55], [-3.3,.45,-.4])
# cameras at the desk
SHELF = cam([1.05,.75,2.0], [.7,.66,1.6], [0,.2,-.1])
FALL = cam([-.75,.5,1.75], [-.5,.45,1.5], [.2,.16,.1])
PAGE = cam([.75,1.5,1.55], [.4,1.4,1.3], [0,0,.1])
SCOPE = cam([-1.6,.95,2.5], [-1.25,.85,2.1], [-.12,.5,0])
SCOPE2 = cam([.95,.62,1.75], [.7,.66,1.4], [-.22,.42,0])
SCOPE3 = cam([-1.0,1.35,1.9], [-.7,1.2,1.7], [-.2,.35,0])
BOOK = cam([1.3,1.75,2.3], [.85,1.6,1.9], [.05,0,.0])

THAYET = {'lon': 95.18, 'lat': 19.32}
RAIN = [('rain', 0)]
NIGHT = [('rain-in', 0), ('lamp-bed', 0)]
ROOM = [('room', 0), ('lamp-bed', 0)]

def card(id, x, title, note, at, y=.5, w=780, hot=False, **k):
    return {'id': id, 'x': x, 'y': y, 'w': w, 'title': title, 'note': note, 'at': at, **({'hot': True} if hot else {}), **k}

def say(id, s, part, *rows, **k):
    sfx = k.pop('sfx', [('low-pulse', rows[-1][1])])
    sh(id, s, 'kinetic', part, in_=k.pop('in_', 'cut'), tone=k.pop('tone', 'cold'), lines=[T(r) for r in rows], sfx=sfx, **k)

def place(id, s, part, set, state=None, sfx=(), bed=None, **k):
    beds = bed if bed is not None else {'jail': RAIN, 'jail-yard': RAIN, 'ward': NIGHT, 'jail-well': RAIN, 'desk': ROOM, 'lawbooks': ROOM}[set]
    sh(id, s, WORLD, part, set=set, **({'state': state} if state else {}), in_=k.pop('in_', 'cut'), sfx=[*beds, *sfx], **k)

# --- cold open: a jail in the rain, and lamps that go out one by one
place('a01',0,[0,.34],'jail','wall',tone='cold',in_='dip',eventAt=1.25,camera=GATE,text=T(['၁၈၈၁',.4,True]),textPos='upper-left',sfx=[('thunder',1.25)])
place('a02',0,[.34,.62],'jail-yard','yard',tone='cold',camera=MEN,sfx=[('chain',.3)])
say('a03',0,[.62,1],['ထူးဆန်းပြီး ကြောက်မက်ဖွယ်',.15],['ကပ်ရောဂါတစ်ခု','@ကပ်ရောဂါ-0.2',True],tone='cold',sfx=[('low-pulse',.15),('sub-hit','@ကပ်ရောဂါ-0.2',-3)])
place('a04',1,[0,.56],'ward','out',tone='cold',camera=HIGH,rise=[.05,.75],sfx=[('lamp-out',.8),('lamp-out',2.0),('lamp-out',3.1)])
sh('a05',1,'number',[.56,1],value=100,unit='ကျော်',label='သေဆုံးသူ',tone='cold',in_='cut',evidence='claim',sfx=[('sub-hit',.3)])
place('a06',2,[0,.42],'ward','empty',tone='cold',camera=SIDE,sfx=[('water-drop',.7)],hush=.5)
say('a07',2,[.42,1],['သေဆုံးမှုထက်',.15],['ပိုထူးဆန်းတာ ရှိတယ်','@မဟုတ်ပါဘူး-0.7',True])
place('a08',3,[0,.38],'desk','microscope',tone='warm',camera=SCOPE,sfx=[('book-slide',.2)])
place('a09',3,[.38,.66],'ward','spread',tone='cold',camera=CLOSE,rise=[0,1],sfx=[('heart',.3)])
say('a10',3,[.66,1],['ဘာရောဂါမှန်း','@တိတိကျကျ-0.2'],['သဘော မတူနိုင်ခဲ့ကြ','@မရနိုင်-0.3',True],evidence='record',sfx=[('tick','@တိတိကျကျ-0.2'),('sub-hit','@မရနိုင်-0.3',-3)])
place('a11',4,None,'desk','medicine',tone='cold',camera=FALL,eventAt='@ဘာတစ်ခုမှ',evidence='record',sfx=[('bottles',.5),('bottle-fall','@ဘာတစ်ခုမှ+0.5')])

# --- where it was
sh('b01',[5,6],'clip',[0,.5],src=P+'title-sting.mp4',natural=True,credit=' ',in_='dip',hush=.5,sfx=[('whoosh',1.2),('bell-toll',1.6)])
sh('b02',[5,6],'map',[.5,1],from_=[88,8,104,30],to=[92.5,16.6,99,22.2],in_='whip',evidence='record',rivers=RIV,pins=[{**THAYET,'label':'သရက်မြို့','at':'@သရက်မြို့-0.2','hot':True,'side':'right'}],sfx=[('whoosh',.1),('low-pulse','@သရက်မြို့-0.2')])
sh('b03',7,'photo',None,src=P+'sailing-boat.jpg',credit='မြန်မာရွက်လှေ · ဓာတ်ပုံ Ferrars · ၁၉၀၀',mode='full',focus=[.58,.55],zoom=[1.02,1.16],tone='warm',in_='dip',sfx=[('wind',0,-4),('birds',.8)])
sh('b04',[8,9],'map',[0,.32],from_=[90,14,103,29],to=[91.5,15.4,101,25.4],in_='cut',evidence='record',rivers=RIV,pins=[{'lon':96.08,'lat':21.97,'label':'အထက်မြန်မာပြည် · သီပေါမင်း','at':1.8,'side':'right'},{'lon':96.16,'lat':16.8,'label':'အောက်မြန်မာပြည် · ဗြိတိသျှ','at':1.0,'side':'right'}],sfx=[('thread',1.0),('tick',1.8)])
sh('b05',[8,9],'photo',[.32,.52],src=P+'king-and-queen.jpg',credit='ပန်းချီ · Thibaw\'s Queen · ၁၈၉၉',mode='print',focus=[.5,.5],zoom=[1,1.08],caption='သီပေါမင်းနဲ့ စုဖုရားလတ်',tone='warm',in_='cut',sfx=[('card-place',.1)])
sh('b06',[8,9],'photo',[.52,1],src=P+'irrawaddy-prome.jpg',credit='ပြည်မြို့က ဧရာဝတီ · ဓာတ်ပုံ Ferrars · ၁၉၀၀',mode='full',focus=[.55,.6],zoom=[1.02,1.12],tone='warm',in_='cut',evidence='record',sfx=[('water',0)])
say('b07',10,[0,.4],['ဗြိတိသျှနဲ့ အိန္ဒိယစစ်သား',.2],['ထောင်နဲ့ချီ','@ထောင်နဲ့ချီ-0.2',True],tone='warm',evidence='record',sfx=[('march',.3),('march',1.0),('march',1.7)])
place('b08',10,[.4,.72],'jail','shut',tone='warm',bed=[('wind',0,-3)],camera=OUT,eventAt=1.6,sfx=[('gate',2.9)])
place('b09',10,[.72,1],'jail-yard','yard',tone='warm',camera=YARD,sfx=[('chain',.5)])
say('b10',11,[0,.34],['ခေတ်မီ',.2],['အနောက်တိုင်း ဆေးပညာ','@ဆေးပညာ-0.9',True],tone='warm',sfx=[('tick',.2)])
place('b11',11,[.34,.62],'lawbooks','prisons',tone='warm',eventAt=.7,camera=cam([2.0,1.4,4.2],[.9,1.25,3.3],[.1,.72,.2]),sfx=[('book-slide',.7)])
say('b12',11,[.62,1],['“အရင်ခေတ်ထက်','@အရင်ခေတ်'],['အများကြီး သာလွန်တယ်”','@အများကြီး',True],tone='warm')

# --- 22 June
say('c01',12,None,['၁၈၈၁','@၁၈၈၁'],['ဇွန်လ ၂၂ ရက်','@ဇွန်လ',True],hush=.8,evidence='record',in_='dip',sfx=[('clock',.2),('sub-hit','@ဇွန်လ')])
place('c02',13,None,'jail','wall',tone='cold',camera=WALLS,eventAt='@အိပ်မက်ဆိုး-0.1',people=False,sfx=[('thunder','@အိပ်မက်ဆိုး-0.1')])
say('c03',14,None,['ရုတ်တရက်','@ရုတ်တရက်-0.1'],['ကိုယ်တွေ ဖောရောင်','@ဖောရောင်-0.4',True],evidence='record',sfx=[('breath',.3),('sub-hit','@ဖောရောင်-0.4',-3)])
place('c04',[15,17],None,'ward','spread',tone='cold',camera=AISLE,rise=[.05,1],eventAt=.1,sfx=[('heart',.2),('heart',2.0),('sub-hit','@ရာနဲ့ချီ',-3)])
place('c05',18,[0,.3],'jail','wall',tone='cold',camera=GATE_LOW,sfx=[('cell-lock','@ဖြတ်တောက်')])
sh('c06',18,'number',[.3,.66],value=150,unit='ယောက်',label='အစိုးရစာရင်း · ဖျားနာသူ',tone='cold',in_='cut',evidence='record',sfx=[('sub-hit',.3,-2)])
say('c07',18,[.66,1],['ဘယ်လို','@ဘယ်လို'],['ဝင်လာတာလဲ?','@ဝင်ရောက်',True],sfx=[('tick','@ဘယ်လို'),('sub-hit','@ဝင်ရောက်',-3)])

# --- nothing works
sh('d01',19,'chapter',number='အခန်း ၁',title='ဘယ်ဆေးမှ မနိုင်ဘူး',tone='cold',in_='lantern',sfx=[('paper-unfold',.1)])
place('d02',20,None,'desk','medicine',tone='warm',camera=SHELF,evidence='record',sfx=[('bottles',.8),('bottles',2.6)])
sh('d03',21,'document',None,kind='report',masthead='RESOLUTION',date='21 April, 1882',quote='all that medicine could do was done … the medicine gave no relief.',mark={'text':'the medicine gave no relief','at':'@မတားဆီး-0.3'},in_='cut',evidence='record',sfx=[('paper-slide',0),('marker','@မတားဆီး-0.3')])
place('d04',22,None,'jail-yard','count',tone='cold',camera=cam([4.8,1.6,-3],[3.4,1.8,-6.6],[-.4,5.0,-20]),rise=[.2,1],sfx=[('low-pulse',1),('low-pulse',2.6)])
sh('d05',23,'number',None,value=55,unit='ယောက်',label='အစိုးရစာရင်း · ထောင်ထဲမှာ သေဆုံးသူ',tone='warm',in_='cut',evidence='record',sfx=[('sub-hit','@၅၅-0.2',-2)])
sh('d06',24,'board',None,in_='cut',evidence='claim',items=[card('a',.34,'၅၅ ယောက်','အစိုးရစာရင်း၊ ၁၈၈၂',0,w=820),card('b',.66,'၁၀၀ ကျော်','ဂျိုနသန်ဆာဟာ','@၁၀၀-0.2',w=820,hot=True)],links=[{'a':'a','b':'b','at':'@၁၀၀+0.4'}],focus=[{'at':0,'x':.5,'y':.52,'zoom':.92}],sfx=[('card-place',.1),('card-place','@၁၀၀-0.2'),('thread','@၁၀၀+0.4')])
place('d07',[25,26],[0,.5],'ward','out',tone='cold',camera=AISLE,rise=[.2,.9],sfx=[('lamp-out',1.2),('lamp-out',2.8)])
say('d08',[25,26],[.5,1],['ဘာရောဂါလဲ?','@ဘာရောဂါလဲ',True],['တညီတညွတ်တည်း မပြောနိုင်','@တညီတညွတ်'],sfx=[('sub-hit','@ဘာရောဂါလဲ',-2)])

# --- three names for one disease
sh('e01',27,'document',[0,.5],kind='report',masthead='THE INDIAN MEDICAL GAZETTE',date='March, 1884',headline='OUTBREAK OF SICKNESS IN THE THAYETMYO JAIL IN 1881.',in_='dip',evidence='record',sfx=[('paper-unfold',0)])
say('e02',27,[.5,1],['ရောဂါ နာမည်ကိုယ်တိုင်က','@ရောဂါအမည်'],['အငြင်းပွားစရာ','@အငြင်းပွား',True],evidence='record')
sh('e03',[28,30],'board',None,in_='cut',evidence='record',items=[
    card('a',.2,'“acute œdema”','ထောင်ဆရာဝန်','@ထောင်ဆရာဝန်',w=800),card('b',.5,'“acute anæmic dropsy”','စုံစမ်းရေးကော်မတီ','@စုံစမ်းရေး',w=800),card('c',.8,'“beri-beri”','ထောင်မင်းကြီး','@ထောင်မင်းကြီး',w=800)],
    focus=[{'at':0,'x':.25,'y':.5,'zoom':.95},{'at':'@စုံစမ်းရေး-0.4','x':.5,'y':.5,'zoom':.95},{'at':'@ထောင်မင်းကြီး-0.4','x':.5,'y':.52,'zoom':.66}],
    sfx=[('card-place','@ထောင်ဆရာဝန်'),('card-place','@စုံစမ်းရေး'),('card-place','@ထောင်မင်းကြီး')])
say('e04',31,None,['ကူးစက်တတ်သလား','@ကူးစက်တတ်'],['မကူးစက်တတ်ဘူးလား','@မကူးစက်'],evidence='record',sfx=[('tick','@ကူးစက်တတ်'),('tick','@မကူးစက်')])
place('e05',32,None,'desk','microscope',tone='warm',camera=SCOPE2,evidence='record',text=T(['ပိုးမွှားဗေဒ','@ပိုးမွှား-0.1'],['အစပျိုးခါစ','@အစပျိုး',True]),textPos='upper-left',sfx=[('low-pulse','@အစပျိုး')])
sh('e06',33,'photo',[0,.55],src=P+'koch-memorial.jpg',credit='ဓာတ်ပုံ အစစ် · Koch, Gesammelte Werke · ၁၉၁၂',mode='print',focus=[.5,.5],zoom=[1,1.1],caption='ရောဘတ်ကော့ချ် အထိမ်းအမှတ်ကျောက်စာ၊ ဘာလင်',tone='warm',in_='cut',evidence='record',sfx=[('card-place',.1)])
sh('e07',33,'timeline',[.55,1],in_='cut',evidence='record',events=[{'year':'၁၈၈၁','title':'သရက်မြို့ထောင်','at':.1,'hot':True},{'year':'၁၈၈၃-၈၄','title':'ကာလဝမ်းပိုး တွေ့ရှိ','at':'@၁၈၈၃-0.2'}],sfx=[('low-pulse',.1),('low-pulse','@၁၈၈၃-0.2')])
place('e08',34,[0,.22],'ward','sleep',tone='cold',camera=SIDE,sfx=[('breath',.8)])
say('e09',34,[.22,.52],['ဗီတာမင် ဆိုတာ','@ဗီတာမင်ချို့တဲ့တာမှန်း-0.3'],['မသိကြသေးဘူး','@မသိကြသေး-0.8',True],evidence='record')
sh('e10',34,'board',[.52,1],in_='cut',evidence='record',items=[
    card('a',.27,'မြေကြီးလား?','ငှက်ဖျားအဆိပ်','@မြေကြီး-0.1',y=.28,w=900),card('b',.73,'အစားအစာလား?','ညံ့ဖျင်းလို့','@ညံ့ဖျင်း-0.1',y=.28,w=900),
    card('c',.27,'ရေလား?','ရေတွင်းရေ','@ရေကြောင့်-0.1',y=.70,w=900),card('d',.73,'ကူးစက်ရောဂါလား?','လူကနေ လူဆီ','@ကူးစက်ရောဂါ-0.1',y=.70,w=900)],
    focus=[{'at':0,'x':.5,'y':.49,'zoom':.61}],
    sfx=[('card-place','@မြေကြီး-0.1'),('card-place','@ညံ့ဖျင်း-0.1'),('card-place','@ရေကြောင့်-0.1'),('card-place','@ကူးစက်ရောဂါ-0.1')])
place('e11',35,None,'jail','wall',tone='cold',camera=GATE_FAR,eventAt=2.6,sfx=[('thunder',2.6,-6)])
sh('e12',36,'timeline',[0,.3],in_='cut',evidence='record',events=[{'year':'၁၈၈၁','title':'သရက်မြို့ထောင်','at':.1},{'year':'၁၈၈၄','title':'မတ်လ','at':'@၁၈၈၄-0.2','hot':True}],sfx=[('low-pulse','@၁၈၈၄-0.2')])
sh('e13',36,'document',[.3,.66],kind='report',masthead='THE INDIAN MEDICAL GAZETTE',date='March, 1884',headline='OFFICIAL PAPER',quote='OUTBREAK OF SICKNESS IN THE THAYETMYO JAIL IN 1881.',mark={'text':'OUTBREAK OF SICKNESS IN THE THAYETMYO JAIL IN 1881.','at':'@“၁၈၈၁'},in_='cut',evidence='record',sfx=[('paper-unfold',0),('marker','@“၁၈၈၁')])
place('e14',36,[.66,1],'lawbooks','gazette',tone='warm',eventAt=1.2,camera=cam([2.0,1.4,4.2],[.9,1.25,3.3],[.1,.72,.2]),sfx=[('book-slide',1.2)])

# --- why so many?
sh('f01',37,'chapter',number='အခန်း ၂',title='ဘာကြောင့် သေခဲ့ကြသလဲ',tone='cold',in_='lantern',sfx=[('paper-unfold',.1)])
place('f02',38,None,'ward','out',tone='cold',camera=RIGHT,rise=[.3,1],sfx=[('lamp-out',.8),('lamp-out',2.2)])
place('f03',39,[0,.24],'desk','order',tone='cold',camera=PAGE,eventAt=1.0,sfx=[('page',1.2),('page',2.0),('page',2.8)])
say('f04',39,[.24,.42],['အစီရင်ခံစာ အပြည့်အစုံ','@လွယ်လွယ်-0.4'],['ဖတ်ဖို့ မလွယ်တော့ဘူး','@ဖတ်ရှုခွင့်-0.2',True])
sh('f05',39,'document',[.42,.75],kind='report',masthead='Jonathan Saha',date='2019',headline='State Medicine or Medical State? A Prison Epidemic in Colonial Burma, 1881',in_='cut',evidence='record',sfx=[('paper-slide',0),('low-pulse','@ဂျိုနသန်')])
place('f06',39,[.75,1],'lawbooks','prisons',tone='warm',eventAt=1.0,camera=cam([-1.8,1.2,3.9],[-.8,1.1,3.2],[.2,.7,.2]),sfx=[('book-slide',1.0)])
say('f07',40,None,['၁','@ပထမ'],['ပြွတ်သိပ် ကျပ်ညပ်မှု','@ပြွတ်သိပ်-0.3',True],tone='warm',evidence='record',sfx=[('low-pulse','@ပြွတ်သိပ်-0.3')])
place('f08',41,None,'ward','crowd',tone='warm',camera=HIGH,eventAt=.9,evidence='record',text=T(['၁၈၈၁ မေ · ဇွန်','@မေလနဲ့-0.2']),textPos='upper-left',sfx=[('cloth',1.0),('cloth',2.2),('breath',3.4)])
sh('f09',42,'document',None,kind='report',masthead='အကျဉ်းချုပ်',headline='ထောင်မင်းကြီးရဲ့ ပြန်လည်ဖြေရှင်းချက်',quote='ကျပ်ညပ်မှု မရှိသလောက်ပါပဲ',mark={'text':'မရှိသလောက်ပါပဲ','at':'@မရှိသလောက်-0.2'},in_='cut',evidence='record',sfx=[('paper-slide',0),('marker','@မရှိသလောက်-0.2')])
say('f10',43,None,['၂','@ဒုတိယ'],['ရေ၊ အစားအစာ၊ သန့်ရှင်းရေး','@အစားအစာ-0.6',True],tone='warm',evidence='record',sfx=[('low-pulse','@အစားအစာ-0.6')])
place('f11',44,None,'jail-well','lime',tone='cold',eventAt='@ထုံးဓာတ်-0.4',camera=cam([1.2,2.9,1.5],[.7,2.4,1.0],[0,-1.6,0]),evidence='record',sfx=[('water-drop',.4),('water-drop',1.5)])
sh('f12',45,'document',None,kind='report',masthead='RESOLUTION',date='21 April, 1882',quote='It was proposed in May to use river water; but unfortunately by some accident orders were never issued',mark={'text':'orders were never issued','at':'@အမိန့်စာ-0.2'},in_='cut',evidence='record',sfx=[('paper-slide',0),('marker','@အမိန့်စာ-0.2')])
place('f13',[46,47],None,'jail-well','graves',tone='cold',eventAt='@တစ်စိတ်',hush=.9,camera=cam([.6,1.2,13.5],[.2,-.9,10.6],[0,.9,0],[0,-1.7,0]),evidence='record',sfx=[('frogs',.4),('sub-hit','@သင်္ချိုင်းမြေ-0.3')])

# --- blaming the prisoners
sh('g01',[48,49],'chapter',number='အခန်း ၃',title='အပြစ်က ဘယ်သူ့မှာလဲ',tone='cold',in_='lantern',sfx=[('paper-unfold',.1)])
sh('g02',50,'map',[0,.45],from_=[88,12,102,28],to=[91,17,98,22.8],in_='whip',evidence='record',rivers=RIV,pins=[{**THAYET,'label':'သရက်မြို့','at':.1,'side':'right'},{'lon':92.9,'lat':20.15,'label':'စစ်တွေ၊ ၁၈၇၇','at':'@စစ်တွေ-0.2','hot':True,'side':'bottom'}],sfx=[('whoosh',.1),('low-pulse','@စစ်တွေ-0.2')])
sh('g03',50,'number',[.45,.68],value=80,unit='နီးပါး',label='စစ်တွေထောင် · သေဆုံးသူ',tone='warm',in_='cut',evidence='record',sfx=[('sub-hit',.2,-3)])
place('g04',50,[.68,1],'ward','crowd',tone='cold',camera=LOW,eventAt=-5,sfx=[('breath',.6)])
sh('g05',51,'document',[0,.66],kind='report',masthead='Dr. Johnstone',date='Akyab, 1877',quote='These prisoners had been without exception opium eaters to excess who had fallen into a bad state of health.',mark={'text':'opium eaters to excess','at':'@ဘိန်းကို'},in_='cut',evidence='record',sfx=[('paper-slide',0),('marker','@ဘိန်းကို')])
place('g06',51,[.66,1],'jail-yard','yard',tone='cold',camera=MEN2,text=T(['အပြစ်ပုံချ','@အပြစ်ပုံချ-0.3',True]),textPos='upper-left',sfx=[('chain',.4)])
place('g07',52,[0,.52],'jail','shut',tone='cold',camera=GATE_LOW,eventAt=30,bed=[('wind',0,-3)],sfx=[('march',.6),('march',1.3)])
sh('g08',52,'document',[.52,1],kind='report',masthead='RESOLUTION',date='21 April, 1882',quote='This severe epidemic has formed the subject of careful and searching enquiry',mark={'text':'careful and searching enquiry','at':.9},in_='cut',evidence='record',sfx=[('paper-slide',0),('marker',.9)])
place('g09',53,[0,.4],'jail-yard','count',tone='cold',camera=UPPER,rise=[1,1],sfx=[('low-pulse',1.4)])
say('g10',53,[.4,1],['“အသက်ကို ကာကွယ်ပေးနိုင်တယ်”','@အသက်ကို'],['ကျရှုံးမှု','@ကျရှုံးမှု-0.2',True],evidence='claim',sfx=[('tick','@အသက်ကို'),('sub-hit','@ကျရှုံးမှု-0.2',-2)])

# --- what stopped it
say('h01',[54,55],None,['ဘာက ရပ်တန့်ခဲ့သလဲ?','@ဘာက-0.1'],['ဆေး မဟုတ်ဘူး','@ဆေးမဟုတ်-0.1',True],hush=.8,in_='dip',sfx=[('low-pulse','@ဘာက-0.1'),('sub-hit','@ဆေးမဟုတ်-0.1')])
place('h02',56,[0,.45],'jail','leave',tone='warm',camera=LEAVES,eventAt=-1.4,bed=[('wind',0,-3)],evidence='record',text=T(['၇၉ ယောက် လွှတ်','@လွှတ်-0.3']),textPos='upper-left',sfx=[('gate-open',.1),('earth-steps',1.0),('earth-steps',1.7)])
sh('h03',56,'map',[.45,1],from_=[91,14.5,101,22],to=[92.8,15.6,100,20.4],in_='whip',evidence='record',rivers=RIV,pins=[{**THAYET,'label':'သရက်မြို့','at':.1,'side':'left'},{'lon':97.63,'lat':16.49,'label':'မော်လမြိုင်','at':'@မော်လမြိုင်-0.1','hot':True,'side':'right'}],route={'points':[[95.18,19.32],[95.22,18.8],[95.3,18.1],[95.6,17.5],[96.16,16.8],[96.5,16.2],[97.1,15.95],[97.5,16.2],[97.63,16.49]],'at':.4,'dur':2.2},sfx=[('whoosh',.1),('oars',.9),('oars',1.9)])
place('h04',57,None,'jail','shut',tone='warm',camera=OUT,eventAt=.2,bed=[('wind',0,-2)],evidence='record',sfx=[('gate',1.6)])
sh('h05',[58,59],'number',None,value=0,unit='ယောက်',label='ရွှေ့လိုက်တဲ့ ၂၄၀ ထဲက သေဆုံးသူ',tone='warm',hush=.8,in_='lantern',evidence='record',sfx=[('sub-hit','@တစ်ယောက်မှ-0.2')])
sh('h06',60,'document',[0,.58],kind='report',masthead='RESOLUTION',date='21 April, 1882',quote='the first effectual measure which can be adopted … is to remove the prisoners from the spot',mark={'text':'remove the prisoners from the spot','at':'@အကျဉ်းသားတွေကို-0.2'},in_='cut',evidence='record',sfx=[('paper-slide',0),('marker','@အကျဉ်းသားတွေကို-0.2')])
place('h07',60,[.58,1],'jail','leave',tone='warm',camera=OUT,eventAt=-3,bed=[('wind',0,-3)],sfx=[('earth-steps',.5),('earth-steps',1.2),('earth-steps',1.9)])

# --- who were they
place('i01',[61,62],[0,.42],'ward','empty',tone='cold',in_='dip',camera=AISLE,sfx=[('water-drop',.9)])
say('i02',[61,62],[.42,1],['လူပေါင်း ၁၀၀ ကျော်','@လူပေါင်း-0.2'],['ဘယ်သူတွေလဲ?','@ဘယ်သူတွေ-0.2',True],evidence='claim')
place('i03',63,None,'desk','ledger',tone='cold',camera=BOOK,eventAt=2.6,text=T(['သူတို့ရဲ့ နာမည်တွေ','@နာမည်တွေ-0.2']),textPos='upper-left',sfx=[('pen',.4),('page',2.4),('lamp-out','@ပျောက်ကွယ်')])
place('i05',[64,65],[0,.4],'jail','wall',tone='cold',camera=GATE,sfx=[('frogs',.8)])
say('i06',[64,65],[.4,1],['ဆေးပညာ','@ဆေးပညာ-0.2'],['မပြည့်စုံသေးလို့လား?','@မပြည့်စုံ-0.2',True],sfx=[('low-pulse','@မပြည့်စုံ-0.2')])
place('i07',66,None,'ward','crowd',tone='cold',camera=HIGH,eventAt=-5,text=T(['လူမဆန်တဲ့','@လူမဆန်'],['ကျပ်ညပ်မှုကြောင့်လား?','@ကျပ်ညပ်မှု-0.1',True]),textPos='upper-left',sfx=[('breath',.5),('low-pulse','@ကျပ်ညပ်မှု-0.1')])
place('i08',67,None,'jail','wall',tone='cold',camera=GATE_FAR,eventAt=.9,in_='dip',sfx=[('thunder',.9)])

save('thayet-jail', title='သရက်မြို့ထောင် ၁၈၈၁ | အမည်မဲ့ ကပ်ရောဂါ',
     music=[('music-dread','a01','a11',0,0),('music-investigate','b01','b12',0,0),('music-dread','c01','c07',0,30),
            ('music-dread','d01','d08',0,64),('music-investigate','e01','e14',0,55),('music-theory','f01','f13',0,0),
            ('music-theory','g01','g10',0,70),('music-reveal','h01','h07',0,0),('music-reveal','i01','i08',0,60)])
