# The shot plan of the Ma Chun film (Nga Po Tha v. Emperor, 1917).  python3 episodes/ma-chun/plan.py  ->  shots.json
# The violence is never shown: only shadows on a wall, the house from outside, and what the court wrote down.
import sys; sys.path.insert(0, '.claude/skills/thi-think-long/scripts')
from plan_kit import *

RIV = [[[97.35,25.4],[97.2,24.8],[97.25,24.3],[96.85,24.22],[96.35,24.1],[96.1,23.75],[95.98,23.3],[96.0,22.75],[95.97,22.5],[95.98,22.3],[96.03,22.15],[96.047,22.05],[96.055,21.98],[96.03,21.91],[95.99,21.873],[95.93,21.862],[95.82,21.87],[95.65,21.85],[95.45,21.75],[95.25,21.55],[95.12,21.35],[94.95,21.15],[94.85,20.9],[94.83,20.5],[94.95,20.1],[95.1,19.6],[95.22,19.1],[95.2,18.6]]]
# cameras in the house
FOOT = cam([.12,.42,1.35], [.3,.36,1.15], [.62,.2,.1])
FOOT2 = cam([1.35,.62,1.35], [1.15,.5,1.2], [.55,.2,.05])
PAIR = cam([.9,.85,3.1], [.7,.8,2.5], [.45,.72,-.4])
MA = cam([1.6,.95,2.0], [1.15,.9,1.35], [-.05,.8,-.8])
MA2 = cam([-1.5,.75,1.9], [-1.15,.8,1.4], [.0,.78,-.8])
MEN = cam([1.0,1.0,1.7], [.5,1.05,1.0], [-2.6,1.35,-1.2])
DOOR = cam([.6,1.15,2.3], [-.1,1.2,1.5], [-2.7,1.2,-2.2])
WALL = cam([1.6,1.35,3.4], [1.0,1.4,2.6], [.2,1.65,-2.6])
WALL2 = cam([-1.7,1.0,2.2], [-1.35,1.1,1.6], [.5,1.55,-2.6])
FLOOR = cam([-1.3,.6,2.6], [-1.0,.5,2.1], [.1,.25,-.3])
SCALES = cam([-3.1,2.75,-.3], [-2.75,2.7,-.75], [-1.3,2.55,-2.4])
BENCH = cam([1.5,2.5,3.6], [1.1,2.55,2.4], [-.15,2.5,-3.2])
BACKS = cam([-2.2,1.55,6.4], [-1.5,1.6,5.8], [.6,1.75,-1])
# cameras in the village
YARD = cam([4.6,1.1,9.2], [3.7,1.2,8.0], [.6,2.7,-2.4])
FAR = cam([-9,3.4,25], [-7.4,3.1,22], [0,3.4,-4])
LOW = cam([-3.1,.55,7.6], [-2.7,.7,6.2], [.5,3.1,-2.4])
WINDOW = cam([3.0,2.6,4.2], [2.7,2.7,2.9], [1.6,3.05,-2.4])

# the printed ruling itself: pages 54, 59 and 60, and helpers to move over it (parts of the page's width and height)
P54, P59, P60 = (f'mystery/ma-chun/ruling-p{n}.png' for n in (54, 59, 60))
UBR = 'Upper Burma Rulings III (1917–20)'
at = lambda x, y, wide: {'x': x, 'y': y, 'wide': wide}
mark = lambda x, y, w, h, at: {'x': x, 'y': y, 'w': w, 'h': h, 'at': at}

def card(id, x, title, note, at, y=.5, w=780, hot=False, **k):
    return {'id': id, 'x': x, 'y': y, 'w': w, 'title': title, 'note': note, 'at': at, **({'hot': True} if hot else {}), **k}

def say(id, s, part, *rows, **k):
    sfx = k.pop('sfx', [('low-pulse', rows[-1][1])])
    sh(id, s, 'kinetic', part, in_='cut', tone=k.pop('tone', 'cold'), lines=[T(r) for r in rows], sfx=sfx, **k)

# --- cold open: the healer invited in, and the mother dead by morning
sh('a01',0,WORLD,[0,.5],set='house',state='foot',tone='warm',in_='dip',camera=FOOT,sfx=[('lamp-bed',0),('night-insects',0,-5)])
sh('a02',0,WORLD,[.5,1],set='village',state='arrive',tone='warm',in_='cut',camera=cam([-3.2,1.75,17],[-2.8,1.8,15.6],[.2,2.5,-3]),sfx=[('earth-steps',0.1),('dogs-far',0.5)])
say('a03',1,None,['နောက်တစ်နေ့',.35],['မိုးမလင်းခင်','@မိုးမလင်း-0.2',True],sfx=[('tick',.35),('low-pulse','@မိုးမလင်း-0.2')])
sh('a04',2,WORLD,set='house',state='morning',tone='cold',in_='cut',hush=.7,eventAt='@ရိုက်နှက်သတ်ဖြတ်',camera=FLOOR,text=T(['အမေဖြစ်သူ ကိုယ်တိုင်','@မိခင်ကိုယ်တိုင်',True]),textPos='upper-left',sfx=[('sub-hit','@မိခင်ကိုယ်တိုင်'),('lamp-out','@ရိုက်နှက်သတ်ဖြတ်')])
sh('a05',3,WORLD,[0,.42],set='house',state='shadows',tone='cold',in_='cut',camera=WALL,evidence='record',sfx=[('stick-air',.7),('muffled-thud',.95),('stick-air',2.4),('muffled-thud',2.65),('lamp-bed',0)])
say('a06',3,[.42,1],['ရွာသားတွေတင် မကဘူး','@ရွာသားတွေတင်-0.7'],['သမီးရဲ့ ချစ်သူပါ','@ချစ်သူ-0.3',True],tone='warm',evidence='record',sfx=[('tick','@ရွာသားတွေတင်'),('sub-hit','@ချစ်သူ-0.3',-3)])
sh('a07',4,WORLD,[0,.5],set='house',state='shadows',tone='cold',in_='cut',camera=WALL2,evidence='record',text=T(['“ဘာမကောင်းဆိုးဝါးမှ','@ဘာမကောင်း'],['ပူးမနေပါဘူး”','@ပူးမနေ',True]),textPos='upper-left',sfx=[('lamp-bed',0),('low-pulse','@ပူးမနေ')])
sh('a08',4,WORLD,[.5,1],set='village',state='night',tone='cold',in_='cut',rise=[.18,.26],camera=YARD,text=T(['ဘာကြောင့်လဲ?','@ဘာကြောင့်',True]),textPos='upper-left',sfx=[('night-insects',0),('dogs-far',.3)])

# --- 1917, Upper Burma
sh('b01',5,'clip',[0,.42],src='mystery/ma-chun/title-sting.mp4',natural=True,credit=' ',in_='dip',hush=.5,sfx=[('whoosh',1.2),('bell-toll',1.6)])
sh('b02',5,'map',[.42,1],detail='10m',from_=[88,8,105,30],to=[92.2,18.6,100.2,24.2],in_='whip',evidence='record',rivers=RIV,pins=[{'lon':95.6,'lat':22.6,'label':'အထက်မြန်မာပြည်','at':'@အထက်မြန်မာပြည်က-0.1','hot':True,'side':'left'}],sfx=[('whoosh',0),('sub-hit','@အထက်မြန်မာပြည်က-0.1',-3)])
sh('b03',6,WORLD,set='house',state='calm',tone='warm',in_='dip',camera=PAIR,evidence='record',text=T(['အသက် ၄၅ ကျော်','@၄၅'],['မချွန်','@မချွန်',True]),textPos='upper-left',sfx=[('lamp-bed',0),('night-insects',0,-5)])
sh('b04',7,'document',scan=P59,view=[at(.44,.03,1.02),at(.44,.10,1.24)],marks=[mark(.07,.088,.745,.02,'@ခန္ဓာကိုယ်'),mark(.07,.112,.085,.02,'@ခန္ဓာကိုယ်+0.7')],credit=UBR,recreated=False,in_='cut',evidence='record',text=T(['ချည့်နဲ့ အားနည်းသူ','@ချည့်နဲ့',True]),sfx=[('paper-slide',0),('marker','@ခန္ဓာကိုယ်')])
sh('b05',8,WORLD,set='house',state='foot',tone='warm',in_='cut',camera=FOOT2,evidence='record',text=T(['သမီး မမယ်တေ','@မမယ်တေ']),textPos='upper-left',sfx=[('lamp-bed',0),('cloth','@အနာတစ်ခု')])
sh('b06',9,'timeline',[0,.52],in_='cut',evidence='record',events=[{'year':'၁၉၁၇','title':'မမယ်တေရဲ့ အနာ','at':0.3},{'year':'၁၉၂၈','title':'ပထမဆုံး ပဋိဇီဝဆေး တွေ့ရှိ','at':'@ပဋိဇီဝ-0.2','hot':True}],sfx=[('tick',0.3),('sub-hit','@ပဋိဇီဝ-0.2',-5)])
sh('b07',9,WORLD,[.52,1],set='village',state='day',tone='warm',in_='cut',camera=FAR,sfx=[('birds',.2),('wind',0)])

# --- the healer
sh('c01',10,'chapter',[0,.48],number='အခန်း ၁',title='ခရီးသွား ပယောဂဆရာ',in_='lantern',sfx=[('paper-unfold',.1)])
sh('c02',10,WORLD,[.48,1],set='village',state='day',tone='warm',in_='cut',camera=cam([-3.4,1.3,13],[-2.7,1.4,11],[.8,2.9,-3]),sfx=[('birds',.3),('wind',0)])
sh('c03',[11,12],WORLD,[0,.42],set='house',state='arrive',tone='warm',in_='cut',eventAt=-1.2,camera=DOOR,evidence='record',text=T(['ငဖိုးသာ','@ငဖိုးသာ',True]),textPos='lower-right',sfx=[('low-pulse','@ငဖိုးသာ'),('wood-creak',1.5)])
say('c04',[11,12],[.42,1],['“ဆရာတစ်ဆူ” လို့','@ဆရာတစ်ဆူ-0.9'],['ကိုယ့်ကိုယ်ကိုယ် ကြွေးကြော်','@ကိုယ့်ကိုယ်ကိုယ်',True],tone='warm',evidence='claim',sfx=[('tick','@ဆရာတစ်ဆူ'),('low-pulse','@ကိုယ့်ကိုယ်ကိုယ်')])
sh('c05',13,WORLD,set='house',state='calm',tone='warm',in_='cut',camera=cam([-.2,1.0,3.3],[-.1,.95,2.7],[.35,.72,-.4]),evidence='record',text=T(['အနာကို ကုဖို့ပဲ','@ကုသပေးဖို့',True]),textPos='upper-left',sfx=[('lamp-bed',0),('night-insects',0,-4)])
sh('c06',[14,15],WORLD,set='house',state='arrive',tone='warm',in_='cut',hush=.6,eventAt=.3,camera=cam([1.1,1.25,4.6],[.7,1.25,3.8],[-.7,1.05,-1.2]),evidence='record',text=T(['တစ်ယောက်တည်း မဟုတ်ဘူး','@တစ်ယောက်တည်း',True]),textPos='upper-left',sfx=[('wood-creak',.6),('floor-steps',1.0),('floor-steps',2.4),('wood-creak',3.4)])
sh('c07',16,'board',in_='cut',evidence='record',items=[card('a',.2,'ငဖိုးသာ','ပယောဂဆရာ',.1,w=640),card('b',.5,'ငရွှေပြန်','ရွာသား','@ငရွှေပြန်-0.1',w=640),card('c',.8,'ငပြိုင်','ရွာသား','@ငပြိုင်-0.1',w=640)],links=[{'a':'a','b':'b','at':'@ငရွှေပြန်+0.3'},{'a':'b','b':'c','at':'@ငပြိုင်+0.3'}],focus=[{'at':0,'x':.32,'y':.5,'zoom':.8},{'at':'@ငရွှေပြန်-0.6','x':.5,'y':.5,'zoom':.68}],sfx=[('card-place',.1),('card-place','@ငရွှေပြန်-0.1'),('card-place','@ငပြိုင်-0.1')])
sh('c08',17,WORLD,set='house',state='point',tone='warm',in_='cut',eventAt=60,camera=cam([-.4,1.35,1.4],[-.9,1.4,.9],[-3.0,1.45,-1.2]),text=T(['ငရွှေပြန်','@ငရွှေပြန်',True]),textPos='lower-right',sfx=[('night-insects',0,-4),('low-pulse','@ငရွှေပြန်')])
sh('c09',18,'board',in_='cut',evidence='record',hush=.5,items=[card('a',.27,'မမယ်တေ','အနာပေါက်နေတဲ့ သမီး',.1),card('b',.73,'ငရွှေပြန်','သူ့ရဲ့ ချစ်သူ','@ချစ်သူ-0.1',hot=True)],links=[{'a':'a','b':'b','at':'@ချစ်သူ+0.2'}],focus=[{'at':0,'x':.5,'y':.5,'zoom':.7}],sfx=[('card-place',.1),('sub-hit','@ချစ်သူ-0.1',-3),('thread','@ချစ်သူ+0.2')])
sh('c10',[19,20],WORLD,set='house',state='arrive',tone='warm',in_='cut',eventAt=-1.4,camera=cam([1.9,1.2,4.1],[1.2,1.25,3.0],[-1.7,1.2,-1]),evidence='record',text=T(['မမယ်တင်','@မမယ်တင်',True],['“နတ်ဝင်သည်”','@မမယ်တင်+0.5']),textPos='upper-left',sfx=[('floor-steps',.4),('wood-creak',1.7),('low-pulse','@မမယ်တင်')])

# --- the test
sh('d01',21,WORLD,[0,.31],set='house',state='foot',tone='warm',in_='cut',camera=FOOT,sfx=[('lamp-bed',0),('cloth',.8)])
say('d02',21,[.31,.56],['ဆေးမြစ် မစစ်ဘူး','@ဘာဆေးမြစ်'],['ဆေးစွမ်း မစစ်ဘူး','@ဘာဆေးစွမ်း',True],tone='warm',evidence='record',sfx=[('tick','@ဘာဆေးမြစ်'),('low-pulse','@ဘာဆေးစွမ်း')])
sh('d03',21,WORLD,[.56,1],sequence='test',set='house',state='point',tone='cold',in_='cut',eventAt=60,camera=MEN,evidence='record',text=T(['“မကောင်းဆိုးဝါး','@မကောင်းဆိုးဝါး'],['ဝင်ပူးနေတာ”','@ဝင်ပူးနေတာ',True]),textPos='upper-left',sfx=[('sub-hit','@မကောင်းဆိုးဝါး',-3),('night-insects',0,-4)])
sh('d04',[22,23],WORLD,sequence='test',set='betel',tone='warm',in_='lantern',camera=cam([.2,2.1,3.0],[-.1,1.95,2.7],[-.62,.34,0]),evidence='record',text=T(['ကွမ်းရွက် တစ်ရွက်','@ကွမ်းရွက်',True]),textPos='upper-left',sfx=[('tick',.3),('leaf','@ကွမ်းရွက်'),('lamp-bed',0)])
sh('d05',24,WORLD,sequence='test',set='betel',tone='warm',in_='cut',eventAt='@စပ်တယ်',camera=cam([-1.0,1.75,2.6],[-.9,1.6,2.35],[-.62,.4,0]),evidence='record',text=T(['“စပ်တယ်”','@စပ်တယ်',True]),textPos='upper-left',sfx=[('leaf',.4),('sub-hit','@စပ်တယ်',-1)])
say('d06',25,None,['“ပူးနေတဲ့ လက္ခဏာပဲ',.15],['ရိုက်နှက်ပြီး','@ရိုက်နှက်ပြီး'],['နှင်ထုတ်မှ ရမယ်”','@နှင်ထုတ်မှ',True],size=104,evidence='record',sfx=[('low-pulse','@ရိုက်နှက်ပြီး'),('sub-hit','@နှင်ထုတ်မှ',-3)])
sh('d07',26,WORLD,set='house',state='shadows',tone='warm',in_='cut',camera=WALL2,evidence='record',sfx=[('lamp-bed',0),('stick-air',1.5),('muffled-thud',1.75),('stick-air',3.2),('muffled-thud',3.45)])
sh('d08',27,WORLD,[0,.47],set='village',state='night',tone='cold',in_='cut',rise=[0,.05],camera=FAR,sfx=[('night-insects',0),('dogs-far',.6)])
sh('d09',27,'chapter',[.47,1],number='အခန်း ၂',title='အလှည့်အပြောင်း',tone='cold',in_='lantern',hush=.5,sfx=[('paper-unfold',.1),('sub-hit','@အလှည့်အပြောင်း',-4)])

# --- a mother's tears
sh('e01',28,WORLD,[0,.5],set='house',state='point',tone='warm',in_='cut',eventAt=60,people=False,camera=MA2,evidence='record',sfx=[('lamp-bed',0),('muffled-thud',.9),('muffled-thud',2.8)])
sh('e02',28,WORLD,[.5,1],set='house',state='point',tone='warm',in_='cut',eventAt=60,people=False,camera=MA,text=T(['ရှိုက်ကြီးတငင်','@ရှိုက်ကြီးတငင်',True]),textPos='upper-left',sfx=[('lamp-bed',0),('low-pulse','@ရှိုက်ကြီးတငင်')])
say('e03',[29,30],None,['စဉ်းစားကြည့်ပါဦး...',.15],['အမေတစ်ယောက် ငိုတာ','@အမေတစ်ယောက်'],['သဘာဝ မဟုတ်လား?','@သဘာဝပဲ',True],size=104,tone='warm',sfx=[('tick','@အမေတစ်ယောက်'),('low-pulse','@သဘာဝပဲ')])
sh('e04',31,WORLD,sequence='leap',set='house',state='point',tone='cold',in_='cut',eventAt='@လက်ညှိုး',camera=cam([1.5,1.1,3.6],[.9,1.1,2.7],[-1.0,.95,-.9]),evidence='record',text=T(['“ဟော...”','@ဟော-1.0',True]),textPos='upper-left',sfx=[('stick-air','@လက်ညှိုး+0.3'),('sub-hit','@လက်ညှိုး+0.5')])
sh('e05',32,WORLD,sequence='leap',set='house',state='jump',tone='cold',in_='cut',eventAt='@မမယ်တေ',camera=cam([.9,1.0,3.6],[.8,1.05,2.9],[.7,.95,-.7]),evidence='claim',text=T(['သမီးဆီကနေ','@မမယ်တေ'],['အမေ့ဆီကို','@သူ့အမေ',True]),textPos='upper-left',sfx=[('rise-air','@မမယ်တေ+0.6'),('low-pulse','@သူ့အမေ')])
sh('e06',[33,34],WORLD,[0,.4],sequence='leap',set='house',state='point',tone='cold',in_='cut',eventAt=-1,camera=cam([.2,1.2,1.2],[-.3,1.25,.8],[-3.0,1.4,-1.0]),sfx=[('night-insects',0,-4),('wood-creak',1)])
sh('e07',[33,34],'board',[.4,1],in_='cut',tone='cold',evidence='claim',items=[card('a',.22,'ငရွှေပြန်','သမီးရဲ့ ချစ်သူ',.1,y=.34,w=720),card('b',.22,'ရွာသားတွေ','အိမ်ထဲက လူတွေ','@တခြားရွာသား-0.1',y=.7,w=720),card('c',.74,'ငဖိုးသာရဲ့ စကား','မျက်စိစုံမှိတ် ယုံကြည်','@မျက်စိစုံမှိတ်-0.2',y=.52,w=860,hot=True)],links=[{'a':'a','b':'c','at':'@မျက်စိစုံမှိတ်+0.1'},{'a':'b','b':'c','at':'@မျက်စိစုံမှိတ်+0.4'}],focus=[{'at':0,'x':.5,'y':.52,'zoom':.66}],sfx=[('card-place',.1),('card-place','@တခြားရွာသား-0.1'),('card-place','@မျက်စိစုံမှိတ်-0.2'),('thread','@မျက်စိစုံမှိတ်+0.1')])
sh('e08',35,WORLD,set='betel',tone='cold',in_='cut',eventAt='@ကွမ်းရွက်+0.4',camera=cam([.5,1.75,2.7],[.25,1.6,2.45],[-.6,.38,0]),evidence='record',text=T(['မချွန်ကိုလည်း','@မချွန်ကိုလည်း',True]),textPos='upper-left',sfx=[('leaf','@ကွမ်းရွက်'),('low-pulse','@ကွမ်းရွက်+0.7')])
sh('e09',36,WORLD,set='village',state='night',tone='cold',in_='dip',rise=[.02,.1],camera=YARD,evidence='record',text=T(['ည ၁၀ နာရီ','@၁၀-0.2',True]),textPos='upper-left',sfx=[('night-insects',0),('bell-toll','@၁၀-0.2',-5),('dogs-far',2.6)])
say('e10',37,[0,.7],['“ကျွန်မမှာ ဘာမှ',.3],['ပူးမနေပါဘူး','@ပူးမနေ'],['မရိုက်ကြပါနဲ့”','@မရိုက်ကြပါနဲ့-0.2',True],size=104,evidence='record',sfx=[('tick','@ပူးမနေ'),('low-pulse','@မရိုက်ကြပါနဲ့-0.2')])
sh('e11',37,WORLD,[.7,1],set='village',state='night',tone='cold',in_='cut',rise=[.12,.18],camera=WINDOW,sfx=[('night-insects',0),('muffled-thud',.9,-3)])
say('e12',38,None,['ဒီလို ကုသမှုကို',.15],['လုံးဝ သဘောမတူခဲ့ဘူး','@လုံးဝ',True],evidence='record',sfx=[('sub-hit','@လုံးဝ',-2)])
sh('e13',39,WORLD,[0,.45],set='house',state='shadows',tone='cold',in_='cut',camera=WALL,sfx=[('lamp-bed',0),('stick-air',1.1),('muffled-thud',1.35)])
sh('e14',39,'board',[.45,1],in_='cut',tone='cold',evidence='claim',items=[card('a',.27,'မချွန်ရဲ့ အော်သံ','တကယ့် နာကျင်မှု',.1),card('b',.73,'သူတို့ ကြားတာ','“သရဲ လိမ်ပြောနေတာ”','@လိမ်ပြော-0.3',hot=True)],links=[{'a':'a','b':'b','at':'@လိမ်ပြော'}],focus=[{'at':0,'x':.5,'y':.5,'zoom':.7}],sfx=[('card-place',.1),('card-place','@လိမ်ပြော-0.3'),('thread','@လိမ်ပြော')])

# --- seven hours
sh('f01',40,WORLD,set='village',state='night',tone='cold',in_='dip',rise=[.1,.3],camera=LOW,sequence='night',text=T(['ည ၁၀ နာရီ','@၁၀']),textPos='upper-left',sfx=[('night-insects',0),('tick','@၁၀')])
sh('f02',41,'number',value=7,unit='နာရီနီးပါး',label='ည ၁၀ နာရီကနေ မိုးမလင်းခင်အထိ',tone='cold',in_='cut',sfx=[('sub-hit','@၇-0.1'),('clock',.2)])
sh('f03',42,WORLD,[0,.5],set='village',state='night',tone='cold',in_='cut',rise=[.45,.7],camera=FAR,sequence='night',sfx=[('night-insects',0),('wind',0)])
sh('f04',42,WORLD,[.5,1],sequence='night',set='house',state='morning',tone='cold',in_='cut',hush=1.0,eventAt='@အသက်ထွက်',camera=FLOOR,evidence='record',sfx=[('lamp-out','@အသက်ထွက်'),('sub-hit','@အသက်ထွက်',-4)])
say('f05',43,[0,.42],['မိုးလင်းလို့',.15],['အလောင်းကို စစ်ဆေးတော့','@အလောင်း-0.1',True],size=112,sfx=[('birds',0),('low-pulse','@အလောင်း-0.1')])
sh('f06',43,WORLD,[.42,1],set='lawbooks',tone='warm',in_='cut',eventAt=.5,camera=cam([-1.6,1.3,4.0],[-.8,1.2,3.4],[-.2,.72,.2]),text=T(['တရားရုံး မှတ်တမ်းထဲက','@တရားရုံးမှတ်တမ်း']),textPos='upper-left',sfx=[('book-slide',.5)])
sh('f07',44,'document',scan=P59,view=[at(.44,.05,1.02),at(.44,.15,1.24)],marks=[mark(.55,.136,.265,.02,'@ဦးခေါင်း'),mark(.064,.159,.53,.02,'@ဦးခေါင်း+0.6')],credit=UBR,recreated=False,in_='cut',evidence='record',text=T(['အညိုအမည်း ဒဏ်ရာတွေ','@အညိုအမည်း',True]),sfx=[('paper-slide',0),('marker','@ဦးခေါင်း')])
sh('f08',45,'document',[0,.5],scan=P59,view=[at(.44,.15,1.24),at(.44,.18,1.3)],marks=[mark(.603,.159,.215,.02,'@အကြောင်းရင်း'),mark(.064,.182,.385,.02,'@ခန္ဓာကိုယ်အတွင်း')],credit=UBR,recreated=False,in_='cut',evidence='record',text=T(['အတွင်း သွေးယိုစီးမှုနဲ့','@သွေးယိုစီးမှု-0.4'],['ရှော့ခ်','@ရှော့ခ်-0.2',True]),sfx=[('marker','@အကြောင်းရင်း'),('low-pulse','@ရှော့ခ်-0.2')])
say('f09',45,[.5,1],['ကျန်းမာတဲ့ လူတစ်ယောက်ကိုတောင်','@ကျန်းမာတဲ့-0.4'],['သေစေနိုင်တဲ့ ဒဏ်ရာ','@သေစေနိုင်-0.2',True],size=104,evidence='record',sfx=[('tick','@ကျန်းမာတဲ့-0.4'),('sub-hit','@သေစေနိုင်-0.2',-3)])

# --- the court
sh('g01',46,'chapter',[0,.5],number='အခန်း ၃',title='တရားခွင်',in_='lantern',sfx=[('paper-unfold',.1)])
sh('g02',46,WORLD,[.5,1],set='court',state='dock',tone='warm',in_='cut',sfx=[('court-room',0),('floor-steps',.4)])
say('g03',47,[0,.57],['စက်ရှင်တရားသူကြီးက',.15],['ပုဒ်မ ၃၀၂','@၃၀၂-1.4'],['လူသတ်မှု','@၃၀၂-0.2',True],size=112,tone='warm',evidence='record',sfx=[('tick','@၃၀၂-1.4'),('sub-hit','@၃၀၂-0.2',-3)])
sh('g04',47,WORLD,[.57,1],set='cell',state='rope',tone='cold',in_='cut',evidence='record',text=T(['ငဖိုးသာ','@ငဖိုးသာ'],['သေဒဏ်','@သေဒဏ်',True]),textPos='upper-left',sfx=[('rope-strain',.5),('sub-hit','@သေဒဏ်')])
sh('g05',48,WORLD,[0,.43],set='cell',state='bars',tone='cold',in_='cut',evidence='record',text=T(['ငရွှေပြန် · ငပြိုင်','@ငရွှေပြန်'],['တစ်သက်တစ်ကျွန်း','@တစ်သက်တစ်ကျွန်း',True]),textPos='upper-left',sfx=[('cell-lock','@တစ်သက်တစ်ကျွန်း')])
sh('g06',48,'board',[.43,1],in_='cut',evidence='record',items=[card('a',.2,'မမယ်တင်','ပုဒ်မ ၃၂၃','@မမယ်တင်-0.1',w=660),card('b',.52,'ငွေဒဏ်','၅၀ ကျပ်','@ငွေဒဏ်-0.1',w=620,hot=True),card('c',.83,'သို့မဟုတ်','ထောင် ၃ လ','@ထောင်ဒဏ်-0.1',w=620)],focus=[{'at':0,'x':.5,'y':.5,'zoom':.68}],sfx=[('card-place','@မမယ်တင်-0.1'),('coins','@ငွေဒဏ်-0.1'),('card-place','@ထောင်ဒဏ်-0.1')])
sh('g07',49,'map',detail='10m',from_=[95.6,21.65,96.4,22.2],to=[95.82,21.78,96.24,22.07],in_='whip',evidence='record',rivers=RIV,pins=[{'lon':96.09,'lat':21.98,'label':'မန္တလေး','at':'@မန္တလေး-0.1','hot':True,'side':'right'}],route={'points':[[95.975,21.88],[96.02,21.90],[96.06,21.94],[96.09,21.98]],'at':.5,'dur':1.4},text=T(['အယူခံ','@အယူခံ',True]),textPos='upper-left',sfx=[('whoosh',0),('tick','@မန္တလေး-0.1'),('low-pulse','@အယူခံ')])
sh('g08',[50,51],WORLD,set='court',state='dock',tone='warm',in_='cut',camera=BACKS,evidence='claim',text=T(['“သတ်ချင်တဲ့ စိတ်','@သတ်ချင်တဲ့'],['မရှိပါဘူး”','@လုံးဝမရှိ',True]),textPos='upper-left',sfx=[('court-room',0),('wood-creak',.6),('low-pulse','@လုံးဝမရှိ')])
say('g09',52,None,['“စေတနာနဲ့','@စေတနာနဲ့'],['မတော်တဆ”','@မတော်တဆ',True],evidence='claim',sfx=[('tick','@စေတနာနဲ့'),('low-pulse','@မတော်တဆ')])

# --- the ruling
sh('h01',53,'document',[0,.45],scan=P54,view=[at(.5,.14,1.05),at(.33,.155,1.5)],marks=[mark(.045,.123,.135,.034,'@၂၇-0.4')],credit=UBR,recreated=False,tone='warm',in_='cut',evidence='record',hush=.5,text=T(['၁၉၁၇ နိုဝင်ဘာလ','@၁၉၁၇'],['၂၇ ရက်','@၂၇-0.3',True]),sfx=[('paper-slide',0),('marker','@၂၇-0.4'),('sub-hit','@၂၇-0.3',-4)])
sh('h02',53,WORLD,[.45,1],set='court',state='bench',tone='warm',in_='cut',camera=BENCH,evidence='record',text=T(['တရားရေးမင်းကြီး','@တရားရေးမင်းကြီး'],['အယ်လ်အိပ်ချ် ဆောင်ဒါစ်','@အယ်လ်အိပ်ချ်',True]),textPos='upper-left',sfx=[('court-room',0),('paper-slide',.8)])
sh('h03',54,'document',[0,.52],scan=P54,view=[at(.56,.13,1.02),at(.565,.225,1.24)],marks=[mark(.375,.213,.575,.017,'@သဘောမတူ-0.2'),mark(.18,.229,.5,.016,'@သဘောမတူ+0.5')],credit=UBR,recreated=False,in_='cut',evidence='record',text=T(['သဘောမတူခဲ့ဘူး','@သဘောမတူ',True]),sfx=[('paper-slide',0),('marker','@သဘောမတူ-0.2')])
say('h04',54,[.52,1],['ပုဒ်မ ၃၀၄-က နဲ့','@၃၀၄-0.7'],['လွတ်မြောက်ခွင့် မရှိ','@လွတ်မြောက်ခွင့်',True],evidence='record',sfx=[('tick','@၃၀၄'),('sub-hit','@လွတ်မြောက်ခွင့်',-3)])
sh('h05',[55,56],WORLD,[0,.24],set='court',state='bench',tone='cold',in_='cut',eventAt=1.4,people=False,camera=SCALES,sfx=[('chain',1.4,-3),('court-room',0)])
sh('h06',[55,56],'board',[.24,.54],in_='cut',evidence='record',items=[card('a',.27,'သတ်ချင်စိတ်','အဓိက မဟုတ်',.1),card('b',.73,'နှင်ထုတ်ချင်စိတ်','အဓိက ဖြစ်နေခဲ့','@နှင်ထုတ်ချင်-0.2',hot=True)],focus=[{'at':0,'x':.5,'y':.5,'zoom':.7}],sfx=[('card-place',.1),('card-place','@နှင်ထုတ်ချင်-0.2')])
sh('h07',[55,56],'document',[.54,.79],scan=P60,view=[at(.56,.08,1.02),at(.56,.18,1.24)],marks=[mark(.468,.159,.482,.02,.9),mark(.183,.184,.385,.02,1.6)],credit=UBR,recreated=False,tone='cold',in_='cut',evidence='record',text=T(['တစ်ချက်ချင်းစီဆိုရင်',.3],['ပြင်းထန်လွန်းတာ မဟုတ်','@ပြင်းထန်လွန်းတာ',True]),sfx=[('paper-slide',0),('marker',.9)])
sh('h08',[55,56],WORLD,[.79,1],set='village',state='night',tone='cold',in_='cut',rise=[.2,.75],camera=YARD,evidence='record',text=T(['တစ်ညလုံး','@တစ်ညလုံး',True]),textPos='upper-left',sfx=[('night-insects',0),('low-pulse','@တစ်ညလုံး')])
sh('h09',57,'board',[0,.34],in_='whip',evidence='record',items=[card('a',.27,'ပုဒ်မ ၃၀၂','လူသတ်မှု',.2),card('b',.73,'၃၀၄ အပိုင်း ၂','လူသေစေမှု','@၃၀၄-0.1',hot=True)],links=[{'a':'a','b':'b','at':'@၃၀၄+0.2'}],focus=[{'at':0,'x':.5,'y':.5,'zoom':.7}],sfx=[('card-place',.2),('sub-hit','@၃၀၄-0.1',-4),('thread','@၃၀၄+0.2')])
sh('h10',57,WORLD,[.34,.58],set='cell',state='rope',tone='cold',in_='cut',eventAt='@ပယ်ဖျက်-0.6',evidence='record',text=T(['သေဒဏ်','@သေဒဏ်'],['ပယ်ဖျက်','@ပယ်ဖျက်-0.6',True]),textPos='upper-left',sfx=[('rope-strain',.3),('rope-fall','@ပယ်ဖျက်')])
sh('h12',57,'document',[.58,.77],scan=P60,view=[at(.56,.70,1.04),at(.56,.76,1.24)],marks=[mark(.18,.744,.765,.02,0.3),mark(.178,.768,.205,.02,1.0)],credit=UBR,recreated=False,tone='cold',in_='cut',evidence='record',text=T(['ငဖိုးသာ',.1],['ကျွန်းပို့ဒဏ် ၇ နှစ်','@ကျွန်းပို့ဒဏ်-0.1',True]),sfx=[('paper-slide',0),('marker',0.3),('sub-hit','@ကျွန်းပို့ဒဏ်-0.1',-4)])
sh('h11',57,WORLD,[.77,1],set='cell',state='open',tone='warm',in_='cut',eventAt=.4,evidence='record',text=T(['ငရွှေပြန် · ငပြိုင်',.2],['ထောင် ၂ နှစ်စီသာ','@၂-0.2',True]),textPos='upper-left',sfx=[('cell-door',.5),('sub-hit','@၂-0.2',-4)])

# --- two things to think about
sh('i01',58,'chapter',number='အခန်း ၄',title='စဉ်းစားစရာ နှစ်ချက်',tone='cold',in_='lantern',sfx=[('paper-unfold',.1)])
sh('i02',[59,60],'board',[0,.74],in_='cut',evidence='record',items=[card('m',.5,'မချွန်','ဘာကြောင့် ဆရာခေါ်ခဲ့တာလဲ?',.2,y=.24),card('a',.27,'မကောင်းဆိုးဝါး ထုတ်ဖို့','ခေါ်ခဲ့တာ မဟုတ်ဘူး','@မကောင်းဆိုးဝါး-0.1',y=.62,w=860),card('b',.74,'သမီးရဲ့ အနာ ကုဖို့','ခေါ်ခဲ့တာ','@သမီးခြေထောက်-1.3',y=.62,w=820,hot=True)],links=[{'a':'m','b':'b','at':'@သမီးခြေထောက်-0.9'}],focus=[{'at':0,'x':.42,'y':.44,'zoom':.74},{'at':'@သမီးခြေထောက်-1.8','x':.5,'y':.5,'zoom':.66}],sfx=[('card-place',.2),('card-place','@မကောင်းဆိုးဝါး-0.1'),('card-place','@သမီးခြေထောက်-1.3')])
sh('i03',[59,60],WORLD,[.74,1],set='house',state='foot',tone='warm',in_='cut',camera=FOOT2,sfx=[('lamp-bed',0),('night-insects',0,-4)])
say('i04',61,[0,.5],['မျက်စိတစ်မှိတ်အတွင်း',.3],['အယူသီးမှုနဲ့','@အယူသီးမှု'],['စိတ် လှည့်စားမှု','@လှည့်စားမှု',True],size=104,sfx=[('low-pulse','@အယူသီးမှု'),('low-pulse','@လှည့်စားမှု')])
sh('i05',61,WORLD,[.5,1],set='house',state='shadows',tone='cold',in_='cut',camera=WALL2,text=T(['ကိုယ့်ချစ်သူရဲ့','@ကိုယ့်ချစ်သူ'],['အမေ ကိုယ်တိုင်','@အမေကိုယ်တိုင်',True]),textPos='upper-left',sfx=[('lamp-bed',0),('low-pulse','@အမေကိုယ်တိုင်')])
sh('i06',[62,63],WORLD,[0,.45],set='lawbooks',tone='warm',in_='dip',eventAt=1.6,camera=cam([2.0,1.4,4.2],[.9,1.25,3.3],[.1,.72,.2]),sfx=[('book-slide',1.6)])
sh('i07',[62,63],'document',[.45,1],scan=P54,view=[at(.52,.30,.8),at(.565,.12,1.24)],marks=[mark(.226,.087,.69,.024,'@ပျောက်ကွယ်မသွား-0.6')],credit=UBR,recreated=False,tone='warm',in_='cut',evidence='record',sfx=[('paper-unfold',0),('marker','@ပျောက်ကွယ်မသွား-0.6')])
sh('i08',64,'timeline',[0,.62],in_='cut',evidence='record',events=[{'year':'၁၉၁၇','title':'စီရင်ချက် ချမှတ်','at':.2},{'year':'၁၉၁၈','title':'ဥပဒေစီရင်ထုံးထဲ ရောက်','at':'@၁၉၁၈-0.1','hot':True}],sfx=[('tick',.2),('sub-hit','@၁၉၁၈-0.1',-4)])
sh('i09',64,'number',[.62,1],value=100,unit='နှစ်ကျော်အထိ',label='တရားသူကြီးတွေ ပြန်ကိုးကားနေဆဲ',tone='warm',in_='cut',evidence='record',sfx=[('sub-hit','@၁၀၀-0.1',-3)])
sh('i10',65,'timeline',[0,.46],in_='cut',evidence='record',events=[{'year':'၁၉၆၃','title':'မဒရပ်စ်','at':'@၁၉၆၃-0.1'},{'year':'၁၉၈၇','title':'ပန်ဂျပ်','at':'@၁၉၈၇-0.1'},{'year':'၂၀၀၅','title':'ပန်ဂျပ်','at':'@၂၀၀၅-0.1'},{'year':'၂၀၂၀','title':'အိုဒီရှာ','at':'@၂၀၂၀-0.1','hot':True}],sfx=[('tick','@၁၉၆၃-0.1'),('tick','@၁၉၈၇-0.1'),('tick','@၂၀၀၅-0.1'),('sub-hit','@၂၀၂၀-0.1',-4)])
sh('i11',65,'map',[.46,1],from_=[88,16,102,28],to=[68,5,102,34],in_='whip',evidence='record',pins=[{'lon':95.8,'lat':22.0,'label':'အထက်မြန်မာပြည်','at':.1,'hot':True,'side':'right'},{'lon':85.88,'lat':20.46,'label':'အိုဒီရှာ','at':1.2,'side':'bottom'},{'lon':80.27,'lat':13.08,'label':'မဒရပ်စ်','at':1.9,'side':'right'},{'lon':76.78,'lat':30.73,'label':'ပန်ဂျပ်','at':2.6,'side':'left'}],sfx=[('whoosh',0),('tick',1.2),('tick',1.9),('tick',2.6)])

sh('i13',66,WORLD,[0,.36],set='house',state='calm',tone='warm',in_='dip',camera=PAIR,sfx=[('lamp-bed',0),('night-insects',0,-4)])
sh('i14',66,WORLD,[.36,.62],set='house',state='morning',tone='cold',in_='cut',eventAt='@အသက်ပါ',camera=FLOOR,text=T(['အသက်ပါ ပေးလိုက်ရ','@အသက်ပါ',True]),textPos='upper-left',sfx=[('lamp-out','@အသက်ပါ')])
say('i15',66,[.62,1],['နှစ် ၁၀၀ ကျော်အထိ',.15],['ရင်နင့်စရာ','@ရင်နင့်စရာ'],['သတိပေးချက်','@သတိပေးချက်',True],size=112,sfx=[('low-pulse','@ရင်နင့်စရာ')])

# --- the question
say('j01',[67,68],[0,.49],['မိတ်ဆွေတို့အနေနဲ့ရော...',.15],['သတ်လိုစိတ် မရှိဘူး','@သတ်လိုတဲ့'],['၇ နာရီကြာ ရိုက်ခဲ့','@၇-0.5',True],size=104,sfx=[('tick','@သတ်လိုတဲ့'),('low-pulse','@၇-0.5')])
sh('j02',[67,68],WORLD,[.49,.7],set='court',state='bench',tone='warm',in_='cut',eventAt=1.2,people=False,camera=SCALES,sfx=[('chain',1.2,-3),('court-room',0)])
say('j03',[67,68],[.7,1],['ပြစ်ဒဏ် လျှော့ချတာ',.25],['တရားမျှတတယ်လို့','@တရားမျှတ'],['ထင်ပါသလား?','@ထင်ပါသလား',True],size=112,hush=.6,sfx=[('low-pulse','@တရားမျှတ'),('sub-hit','@ထင်ပါသလား',-4)])
sh('j04',69,WORLD,set='village',state='day',tone='warm',in_='cut',camera=cam([-3.4,1.7,17],[-3.0,1.8,16],[.4,2.8,-3]),text=T(['ကွန်မန့်မှာ','@ကွန်မန့်မှာ'],['ဆွေးနွေးကြပါ','@ဝင်ဆွေးနွေး',True]),textPos='upper-left',sfx=[('wind',0),('birds',.6)])
sh('j05',{'dur':6},WORLD,set='village',state='night',tone='cold',in_='lantern',rise=[0,.12],people=False,camera=cam([-3.2,1.5,14],[-3.8,1.9,17],[.4,2.8,-3]),sfx=[('bell-toll',.3),('night-insects',0),('wind',0)])

save('ma-chun', title='မိုးမလင်းခင် | ၁၉၁၇ အထက်မြန်မာပြည် မချွန် အမှုမှန်',
     music=[('music-dread','a01','a08',0,0),('music-investigate','b01','b07',0,0),('music-theory','c01','c10',0,0),
            ('music-dread','d01','d08',0,26),('music-dread','d09','e08',0,64),('music-dread','e09','f05',0,8),
            ('music-investigate','f06','f09',0,60),('music-investigate','g01','g09',0,90),('music-theory','h01','h11',0,40),
            ('music-theory','i01','i05',0,8),('music-reveal','i06','i15',0,0),('music-reveal','j01','j05',0,70)])
