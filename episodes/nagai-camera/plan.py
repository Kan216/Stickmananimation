# The shot plan of Kenji Nagai's camera.  python3 episodes/nagai-camera/plan.py  ->  shots.json
# The press photograph, DVB's pictures and the real recording belong to others, so none is shown or copied: the monitor shows outlines only.
# Nobody lies on the road in this film. The fall is told by the camera.
import sys; sys.path.insert(0, '.claude/skills/thi-think-long/scripts')
from plan_kit import *

P = 'mystery/nagai-camera/'
YGN, MSOT, BKK, TYO, IMA = (96.16, 16.80), (98.57, 16.71), (100.50, 13.75), (139.69, 35.69), (133.0, 34.07)
def pin(p, label, at, side='right', hot=False): return {'lon': p[0], 'lat': p[1], 'label': label, 'at': at, 'side': side, **({'hot': True} if hot else {})}
BEDS = {'street': [('city', 0)], 'camcorder': [('room', 0)], 'tape': [('tape-run', 0)], 'monitor': [('hum', 0)], 'papers': [('room', 0)]}

def card(id, x, title, note, at, y=.5, w=780, hot=False, **k):
    return {'id': id, 'x': x, 'y': y, 'w': w, 'title': title, 'note': note, 'at': at, **({'hot': True} if hot else {}), **k}
def say(id, s, part, *rows, **k):
    sfx = k.pop('sfx', [('low-pulse', rows[-1][1])])
    sh(id, s, 'kinetic', part, in_=k.pop('in_', 'cut'), tone=k.pop('tone', 'cold'), lines=[T(r) for r in rows], sfx=sfx, **k)
def place(id, s, part, set, state=None, sfx=(), bed=None, **k):
    sh(id, s, WORLD, part, set=set, **({'state': state} if state else {}), in_=k.pop('in_', 'cut'), sfx=[*(bed if bed is not None else BEDS[set]), *sfx], **k)

# cameras: the road
WALK = cam([-1.6,2.6,8.5],[-.8,2.5,6],[.3,3.2,-30])
WALK_LOW = cam([2.4,1.5,7.2],[1.7,1.55,5.2],[-.8,2.6,-20])
WALK_HIGH = cam([-5.4,7.5,11],[-4.4,6.2,8],[1,1.5,-22])
LINE = cam([2.2,1.3,2],[1.3,1.35,-1.5],[-.6,1.9,-24])
LINE2 = cam([-3.4,1.1,-3],[-2.6,1.2,-5.4],[.6,2.2,-26])
TRUCKS = cam([-2.6,1.2,-4],[-1.8,1.3,-5.6],[.8,2.2,-30])
RUN = cam([1.4,1.7,8.6],[.8,1.7,7.4],[-.4,2.0,-20])
RANGE = cam([7.5,2.2,3.5],[5.0,1.8,1.6],[0,1.2,-5],[0,1.25,-1.0])
RANGE_FAR = cam([6.6,2.0,4.6],[7.4,2.2,3.6],[-.4,1.4,-6])
# cameras: the camcorder
ROAD = cam([2.6,2.4,5.2],[1.9,1.9,4.3],[0,.6,0])
ROAD_LOW = cam([-2.8,.8,4.6],[-2.1,.75,3.9],[.2,.75,0])
ROAD_TOP = cam([.6,5.2,2.6],[.3,4.2,2.1],[0,.2,0])
HELD = cam([-.5,1.4,6.0],[-.3,1.55,5.0],[.2,2.3,0])
HELD2 = cam([-2.9,1.6,4.4],[-2.3,1.8,3.7],[.3,2.3,0])
TAB = cam([2.6,2.4,5.2],[1.9,1.9,4.3],[0,.6,0])
TAB_SIDE = cam([-3.4,1.5,3.9],[-2.6,1.35,3.2],[0,.6,0])
TAB_LENS = cam([2.1,1.0,3.6],[1.7,.9,2.9],[.25,.68,.3])
HAND = cam([0,2,8.5],[0,1.8,7.2],[0,1.3,-1])
HAND2 = cam([-2.2,1.5,5.6],[-1.5,1.4,4.8],[.3,1.0,-.6])
DRAWER = cam([.5,3.6,6.4],[.3,3.2,5.6],[0,.4,0])
STONE = cam([4.6,1.7,5.6],[3.9,1.6,4.4],[.6,1.5,-1.6])
STONE_ALL = cam([2.2,2.1,7.6],[1.4,1.9,6.2],[0,1.3,-2])
# the tape and the monitor
REELS = cam([-2.4,3.6,5.4],[-1.4,3,4.4],[.3,.1,0])
REELS2 = cam([2.6,2.2,3.9],[2.0,1.9,3.2],[.1,.3,0])
STRIP = cam([-4.6,2.6,4.6],[-2.4,2.4,4.2],[-1.2,0,0],[.9,0,0])
STRIP2 = cam([-1.2,3.2,4.4],[-.3,2.7,3.6],[.9,0,0])
STRIP3 = cam([4.4,1.7,3.6],[3.4,1.5,3.0],[.7,0,0])
MON = cam([-1.6,2.6,6.6],[-.8,2.5,5.2],[0,2.25,-1])
MON2 = cam([1.6,2.3,5.4],[1.0,2.4,4.2],[-.2,2.4,-1])
MON3 = cam([-.5,2.45,4.0],[-.4,2.45,3.3],[-.35,2.42,-1])

# --- cold open
place('a01',0,[0,.40],'street','crowd',tone='warm',in_='dip',camera=WALK,text=T(['၂၀၀၇ စက်တင်ဘာ',.3,True]),textPos='upper-left',sfx=[('crowd',0)],sequence='open')
place('a02',0,[.40,.72],'street','run',tone='cold',camera=RUN,eventAt='@သေနတ်-0.9',sfx=[('gun','@သေနတ်-0.9'),('crowd',0,2)],sequence='open')
place('a03',0,[.72,1],'camcorder','road',tone='cold',camera=ROAD,eventAt=.1,bed=[('city',0,-4)],sfx=[('cam-fall',.94)],sequence='open')
place('a04',1,[0,.52],'camcorder','held',tone='cold',camera=HELD,bed=[('city',0)],sfx=[('heart',.4),('heart',1.8)],sequence='open')
place('a05',1,[.52,1],'camcorder','taken',tone='cold',camera=ROAD_LOW,eventAt='@ပျောက်ဆုံး-0.6',bed=[('city',0,-4)],sfx=[('march',.3),('cloth','@ပျောက်ဆုံး-0.5')],sequence='open')
sh('a06',2,'number',value=15,unit='နှစ်ကျော်',label='ပျောက်နေခဲ့တဲ့ အချိန်',tone='cold',in_='cut',evidence='record',sfx=[('sub-hit',.5)])
sh('a07',3,'map',[0,.56],from_=[90,10,106,24],to=[93.5,12.2,103.5,19.6],in_='whip',evidence='record',pins=[pin(YGN,'ရန်ကုန်',.1,'left'),pin(BKK,'ဘန်ကောက်','@ထိုင်းနိုင်ငံ-0.2','right',True)],route={'points':[list(YGN),[97.4,16.9],list(MSOT),[99.4,15.6],list(BKK)],'at':.6,'dur':2.4},sfx=[('whoosh',.1),('thread',.7),('low-pulse','@ထိုင်းနိုင်ငံ-0.2')])
place('a08',3,[.56,1],'camcorder','handover',tone='warm',camera=HAND,evidence='record',sfx=[('shutter',1.1),('shutter',2.1),('shutter',3.2)],sequence='return')
place('a09',4,None,'tape','reels',tone='warm',camera=REELS,evidence='record',sfx=[('click',.3)],sequence='return')
place('a10',5,None,'monitor',show='army',tone='warm',camera=MON,sfx=[('static',.05)],sequence='return')
place('a11',6,None,'monitor',show='black',tone='cold',camera=MON2,rise=[0,1],evidence='record',hush=.3,sfx=[('static',.05),('sub-hit','@၁၉-0.1',-2)],sequence='return')

# --- the day
sh('b01',7,'clip',[0,.4],src=P+'title-sting.mp4',natural=True,credit=' ',in_='dip',hush=.5,sfx=[('whoosh',1.2),('bell-toll',1.6)])
place('b02',7,[.4,1],'street','crowd',tone='warm',camera=WALK_HIGH,evidence='record',text=T(['ရွှေဝါရောင်တော်လှန်ရေး','@ရွှေဝါရောင်-0.2',True]),textPos='upper-left',sfx=[('crowd',0)],sequence='march')
place('b03',8,[0,.46],'street','crowd',tone='warm',camera=WALK_LOW,evidence='record',sfx=[('crowd',0,2)],sequence='march')
place('b04',8,[.46,1],'camcorder','table',tone='warm',camera=TAB,evidence='record',text=T(['ကန်ဂျီနာဂါအိ','@ကန်ဂျီ-0.2',True],['ဂျပန်သတင်းထောက် · အသက် ၅၀','@ကန်ဂျီ+0.3']),textPos='upper-left',sfx=[('click',.5)],sequence='march')
sh('b05',9,'map',[0,.38],from_=[108,18,152,48],to=[126,28,146,42],in_='whip',evidence='record',pins=[pin(TYO,'တိုကျို · APF News','@တိုကျို-0.1','left',True)],sfx=[('whoosh',.1),('low-pulse','@တိုကျို-0.1')])
sh('b06',9,'map',[.38,.74],from_=[30,14,90,48],to=[38,24,78,42],in_='cut',evidence='record',pins=[pin((69.2,34.5),'အာဖဂန်နစ္စတန်','@အာဖဂန်-0.2','top',True),pin((44.4,33.3),'အီရတ်','@အီရတ်-0.2','bottom',True)],sfx=[('low-pulse','@အာဖဂန်-0.2'),('low-pulse','@အီရတ်-0.2')])
place('b07',9,[.74,1],'camcorder','table',tone='warm',camera=TAB_LENS,sfx=[('click',.3)])
sh('b08',10,'number',value=3,unit='ရက်',label='ရန်ကုန် ရောက်နေတာ',tone='warm',in_='cut',evidence='record',sfx=[('sub-hit',.5,-3)])
place('b09',11,[0,.44],'street','trucks',tone='cold',camera=TRUCKS,evidence='record',sfx=[('engine',0),('low-pulse',1.2)],sequence='crackdown')
place('b10',11,[.44,.66],'street','line',tone='cold',camera=LINE2,sfx=[('march',.1),('march',.7),('march',1.3)],sequence='crackdown')
place('b11',11,[.66,1],'street','run',tone='cold',camera=RUN,eventAt=.5,evidence='record',sfx=[('gun',.5),('crowd',0,2)],sequence='crackdown')
place('b12',12,[0,.56],'camcorder','road',tone='cold',camera=ROAD_TOP,eventAt='@တွန်းလှဲ-0.4',bed=[('city',0)],sfx=[('cam-fall','@တွန်းလှဲ+0.45')],sequence='crackdown')
say('b13',12,[.56,1],['ကျည်ဆန် ထိမှန်သွားခဲ့တယ်','@သေနတ်ကျည်ဆန်-0.2',True],evidence='record',sfx=[('gun','@သေနတ်ကျည်ဆန်-0.25',-3)])
sh('b14',13,'board',None,in_='cut',evidence='record',items=[card('a',.34,'အဒရိစ်လာတစ်ဖ်','ရိုက်တာ ဓာတ်ပုံဆရာ','@အဒရိစ်-0.3',w=800),card('b',.68,'တစ်ပုံတည်းသော ဓာတ်ပုံ','ကမ္ဘာကို ရောက်သွားတယ်','@အဒရိစ်+0.4',w=820,hot=True)],links=[{'a':'a','b':'b','at':'@အဒရိစ်+0.7'}],focus=[{'at':0,'x':.5,'y':.52,'zoom':.9}],sfx=[('card-place','@အဒရိစ်-0.3'),('card-place','@အဒရိစ်+0.7'),('thread','@အဒရိစ်+0.7')])
place('b15',14,[0,.46],'street','line',tone='cold',camera=LINE,sfx=[('march',.4),('march',1.2),('march',2)])
place('b16',14,[.46,1],'camcorder','held',tone='cold',camera=HELD2,bed=[('city',0)],evidence='record',text=T(['ကင်မရာကို မလွှတ်ခဲ့ဘူး','@မလွှတ်-0.2',True]),textPos='upper-left',sfx=[('heart',.3),('heart',1.7),('sub-hit','@မလွှတ်-0.2',-4)])
sh('b17',15,'document',None,kind='report',masthead='The Pulitzer Prizes',date='2008',headline='Breaking News Photography',quote='Adrees Latif of Reuters',mark={'text':'Adrees Latif of Reuters','at':'@ပူလစ်ဇာ'},in_='cut',evidence='record',sfx=[('paper-slide',0),('marker','@ပူလစ်ဇာ')])
say('b18',16,None,['ပြဿနာက','@ပြဿနာ-0.2'],['စတာပဲ','@စတာပဲ-0.1',True],hush=.4,sfx=[('sub-hit','@စတာပဲ-0.1')])

# --- what came back and what did not
sh('c01',17,'map',None,from_=[88,8,150,46],to=[92,12,146,42],in_='whip',evidence='record',pins=[pin(YGN,'ရန်ကုန်',.1,'left'),pin(TYO,'ဂျပန်','@ဂျပန်-0.1','top',True)],route={'points':[list(YGN),[105,21.5],[118,27],[129,32.5],list(TYO)],'at':.7,'dur':2.8},sfx=[('whoosh',.1),('plane',.5)])
place('c02',18,None,'papers','notebook',tone='warm',camera=cam([2,3.7,5],[1.5,3.4,4.4],[0,.3,0]),evidence='record',sfx=[('page',.5)],sequence='back')
place('c03',19,None,'papers','notebook',tone='cold',camera=cam([-1.9,2.5,3.9],[-1.3,2.3,3.4],[.3,.2,0]),eventAt='@ဆုတ်ဖြဲ-0.7',evidence='record',sfx=[('tear','@ဆုတ်ဖြဲ-0.7'),('tear','@ဆုတ်ဖြဲ-0.1')],sequence='back')
place('c04',20,[0,.58],'camcorder','taken',tone='cold',camera=ROAD,eventAt='@ကိုင်ထား',bed=[('city',0,-4)],sfx=[('cloth','@ကိုင်ထား')],sequence='back')
say('c05',20,[.58,1],['ကင်မရာကတော့','@ဗီဒီယိုကင်မရာ-0.1'],['လုံးဝ ပျောက်သွားတယ်','@လုံးဝ-0.1',True],evidence='record',sfx=[('sub-hit','@လုံးဝ-0.1')])
sh('c06',21,'document',[0,.42],kind='report',masthead='အကျဉ်းချုပ်',headline='အာဏာပိုင်တွေရဲ့ ထုတ်ပြန်ချက်',quote='အဝေးကနေ မတော်တဆ ထိမှန်တဲ့ ကျည်ဆန်',mark={'text':'မတော်တဆ','at':2.4},in_='cut',evidence='claim',sfx=[('paper-slide',0),('marker',2.4)])
place('c07',21,[.42,1],'street','range',tone='cold',camera=RANGE_FAR,rise=[0,.02],evidence='claim',text=T(['“Stray bullet”','@ကျည်ဆန်-0.2',True],['လမ်းလွဲကျည်ဆန်','@ကျည်ဆန်+0.3']),textPos='upper-left',sfx=[('low-pulse','@ကျည်ဆန်-0.2')])
place('c08',22,[0,.40],'street','range',tone='cold',camera=RANGE,rise=[0,1],evidence='record',text=T(['ဂျပန်ရဲတပ်ဖွဲ့ရဲ့ စစ်ဆေးချက်','@ဂျပန်ရဲ-0.1']),textPos='upper-left',sfx=[('march',1),('march',1.7),('march',2.4),('march',3.1)])
sh('c09',22,'number',[.40,.60],value=1,unit='မီတာလောက်',label='အနီးဆုံး စစ်သားနဲ့ အကွာအဝေး',tone='warm',in_='cut',evidence='record',sfx=[('sub-hit',.3)])
place('c10',22,[.60,1],'monitor',show='range',tone='cold',camera=MON2,eventAt='@စစ်သားတစ်ယောက်က အနောက်',evidence='claim',sfx=[('static',.05),('low-pulse','@အနောက်ကနေ')])
place('c11',23,[0,.5],'tape','reels',tone='cold',camera=REELS2,text=T(['သက်သေအစစ်','@သက်သေ-0.1',True]),textPos='upper-left',sfx=[('low-pulse','@သက်သေ-0.1')])
say('c12',23,[.5,1],['ကင်မရာနဲ့ တိပ်ခွေ','@ကင်မရာနဲ့-0.1'],['ဘယ်မှာလဲ?','@ဘယ်ရောက်-0.1',True],sfx=[('tick','@ကင်မရာနဲ့-0.1'),('sub-hit','@ဘယ်ရောက်-0.1',-2)])
sh('c13',24,'board',None,in_='cut',evidence='record',items=[card('a',.33,'နိုရီကိုအိုဂါဝါ','ညီမငယ်','@နိုရီကို-0.2',w=800),card('b',.67,'အစ်ကို့ ကင်မရာ','ပြန်ရဖို့ နှစ်ပေါင်းများစွာ','@ကင်မရာ-0.2',w=820,hot=True)],links=[{'a':'a','b':'b','at':'@ပြန်ရဖို့'}],focus=[{'at':0,'x':.5,'y':.52,'zoom':.9}],sfx=[('card-place','@နိုရီကို-0.2'),('card-place','@ကင်မရာ-0.2'),('thread','@ပြန်ရဖို့')])
place('c14',25,[0,.48],'papers','petition',tone='warm',camera=cam([2.6,3.9,7.6],[2.0,3.5,6.6],[0,.7,-.4]),rise=[.1,1],evidence='record',sfx=[('page',.3),('page',1.1),('page',1.9)])
sh('c15',25,'number',[.48,1],value=130000,unit='ကျော်',label='မိတ်ဆွေတွေ ကောက်ခံတဲ့ လက်မှတ်',tone='warm',in_='cut',evidence='record',sfx=[('sub-hit',.3,-2)])
sh('c16',26,'map',[0,.42],from_=[126,29,146,42],to=[130,31.8,138,36.6],in_='whip',evidence='record',pins=[pin(IMA,'အီမာဘာရီ','@အီမာဘာရီ-0.2','bottom',True)],sfx=[('whoosh',.1),('low-pulse','@အီမာဘာရီ-0.2')])
place('c17',26,[.42,1],'camcorder','stone',tone='warm',camera=STONE,bed=[('wind',0,-2)],evidence='record',sfx=[('birds',.8)])
sh('c18',[27,28],'timeline',None,in_='dip',evidence='record',events=[{'year':'၂၀၀၇','title':'ပျောက်ဆုံး','at':.1},{'year':'၂၀၁၀','title':'လက်မှတ် ၁ သိန်း ၃ သောင်းကျော်','at':1.1},{'year':'၂၀၂၃','title':'၁၆ နှစ်နီးပါး','at':'@၁၆','hot':True}],sfx=[('clock',.2),('low-pulse',1.1),('low-pulse','@၁၆')])

# --- it comes back
sh('d01',29,'chapter',number='အခန်း ၁',title='ပြန်ပေါ်လာတဲ့ ကင်မရာ',tone='cold',in_='lantern',sfx=[('paper-unfold',.1)])
place('d02',[30,31],[0,.46],'papers','message',tone='cold',camera=cam([1.6,2.9,3.6],[1.1,2.5,3.0],[0,.1,0]),eventAt='@လျှို့ဝှက်-0.2',evidence='record',sfx=[('message','@လျှို့ဝှက်-0.2')])
sh('d03',[30,31],'board',[.46,1],in_='cut',evidence='record',items=[card('a',.33,'ရန်ကုန်','အမည်မဖော်လိုသူ','@ရန်ကုန်-0.2',w=800,hot=True),card('b',.67,'DVB','ပြည်ပရောက် မြန်မာသတင်းဌာန',.3,w=820)],links=[{'a':'a','b':'b','at':'@ဆက်သွယ်-0.2'}],focus=[{'at':0,'x':.5,'y':.52,'zoom':.9}],sfx=[('card-place',.3),('card-place','@ရန်ကုန်-0.2'),('thread','@ဆက်သွယ်-0.2')])
say('d04',32,None,['“ကင်မရာ','@ကင်မရာ-0.1'],['ကျွန်တော်တို့ဆီမှာ ရှိနေတယ်”','@ကျွန်တော်-0.1',True],evidence='claim',sfx=[('sub-hit','@ကျွန်တော်-0.1',-2)])
sh('d05',33,'map',[0,.64],from_=[92,11,104,21],to=[94.5,14,101,18.8],in_='whip',evidence='record',pins=[pin(YGN,'ရန်ကုန်',.1,'left'),pin(MSOT,'ထိုင်း-မြန်မာနယ်စပ်','@ထိုင်း-0.1','top',True)],route={'points':[list(YGN),[96.9,17.1],[97.5,16.8],[98.1,16.9],list(MSOT)],'at':1.0,'dur':2.6},sfx=[('whoosh',.1),('thread',1.1)])
place('d06',33,[.64,1],'forest',tone='cold',bed=[('night-insects',0)],camera=cam([.4,1.5,4.2],[-.1,1.45,1.2],[0,1.7,-12]),sfx=[('earth-steps',.5),('earth-steps',1.2),('earth-steps',1.9)])
say('d07',34,[0,.22],['၂၀၂၃ ဧပြီ ၂၆',.2,True],tone='warm',evidence='record',in_='dip',sfx=[('sub-hit',.2,-3)])
sh('d08',34,'map',[.22,.46],from_=[96,9,106,19],to=[99.4,12.8,101.8,14.7],in_='whip',evidence='record',pins=[pin(BKK,'ဘန်ကောက် · နိုင်ငံခြားသတင်းထောက်များကလပ်',.9,'top',True)],sfx=[('whoosh',.1),('low-pulse',.9)])
place('d09',34,[.46,.74],'camcorder','handover',tone='warm',camera=HAND,evidence='record',sfx=[('shutter',1.1),('shutter',2.1),('shutter',3.2)])
place('d10',34,[.74,1],'camcorder','handover',tone='warm',camera=HAND2,evidence='record',text=T(['ပြန်ရောက်ပြီ','@ပြန်လည်-0.3',True]),textPos='upper-left',sfx=[('shutter',1.1),('shutter',2.1)])

# --- whose hands?
sh('e01',35,'chapter',number='အခန်း ၂',title='ဘယ်သူ့လက်ထဲမှာလဲ',tone='cold',in_='lantern',sfx=[('paper-unfold',.1)])
place('e02',[36,37],None,'camcorder','hidden',tone='cold',camera=DRAWER,eventAt='@ဘယ်သူ့-0.3',sfx=[('drawer','@ဘယ်သူ့+0.9')],sequence='hands')
place('e03',38,None,'camcorder','taken',tone='cold',camera=ROAD_LOW,eventAt='@သိမ်းဆည်း-0.3',bed=[('city',0,-4)],text=T(['စစ်သားလား?','@စစ်သား-0.1',True]),textPos='upper-left',sfx=[('march',.2),('march',.8),('cloth','@သိမ်းဆည်း-0.2')],sequence='hands')
place('e04',39,[0,.46],'camcorder','road',tone='cold',camera=ROAD_LOW,bed=[('wind',0,-3)],text=T(['ပြည်သူတစ်ယောက်လား?','@ပြည်သူ-0.3',True]),textPos='upper-left',sfx=[('low-pulse','@ပြည်သူ-0.3')],sequence='hands')
place('e05',39,[.46,1],'camcorder','hidden',tone='cold',camera=cam([-2.6,2.9,5.6],[-2.1,2.6,5.0],[0,.5,0]),eventAt='@တိတ်တဆိတ်',sfx=[('drawer','@တိတ်တဆိတ်+1.2')],sequence='hands')
say('e06',40,[0,.3],['၂၀၀၇ အောက်တိုဘာ',.2],['ဂျပန်ရုပ်သံ','@ဂျပန်-0.1',True],evidence='claim',sfx=[('tick',.2),('low-pulse','@ဂျပန်-0.1')])
place('e07',40,[.3,1],'monitor',show='taken',tone='cold',camera=MON,eventAt='@ကင်မရာတစ်လုံး-0.3',evidence='claim',sfx=[('static',.05),('low-pulse','@ကင်မရာတစ်လုံး-0.3')])
say('e08',41,None,['ဘယ်ရောက်သွားသလဲ','@ဘယ်ရောက်-0.1'],['ဘယ်သူမှ မသိဘူး','@ဘယ်သူမှ-0.1',True],evidence='record',sfx=[('tick','@ဘယ်ရောက်-0.1'),('sub-hit','@ဘယ်သူမှ-0.1',-3)])
place('e09',42,[0,.48],'camcorder','handover',tone='cold',camera=HAND,text=T(['လုံခြုံရေးအတွက်','@အသက်-0.1']),textPos='upper-left',sfx=[('low-pulse','@အသက်-0.1')])
sh('e10',42,'document',[.48,1],kind='report',masthead='Aye Chan Naing · DVB',date='26 April 2023',quote='a good citizen who knows what is right and what is wrong',mark={'text':'a good citizen','at':'@လုံးဝ'},in_='cut',evidence='record',sfx=[('paper-slide',0),('marker','@လုံးဝ')])
place('e11',43,None,'camcorder','table',tone='cold',camera=TAB_SIDE,text=T(['လက်ပေါင်းများစွာ','@လက်ပေါင်း',True]),textPos='upper-left',sfx=[('low-pulse','@လက်ပေါင်း')])

# --- what is on the tape
sh('f01',44,'chapter',[0,.55],number='အခန်း ၃',title='တိပ်ခွေထဲက ၁၉ စက္ကန့်',tone='cold',in_='lantern',sfx=[('paper-unfold',.1)])
place('f02',44,[.55,1],'tape','reels',tone='warm',camera=REELS2,sfx=[('click',.2)])
place('f03',45,[0,.58],'tape','ribbon',tone='warm',camera=STRIP,evidence='record',sfx=[('thread',.3)])
say('f04',45,[.58,1],['မနက်ပိုင်း၊ မွန်းလွဲပိုင်း','@မွန်းလွဲ-0.4'],['ကျန်နေသေးတယ်','@ကျန်နေ-0.1',True],tone='warm',evidence='record')
place('f05',46,[0,.54],'monitor',show='march',tone='warm',camera=MON,evidence='record',sequence='tape',sfx=[('static',.05),('crowd',0,-3)])
place('f06',46,[.54,1],'monitor',show='police',tone='warm',camera=MON2,evidence='record',sequence='tape',sfx=[('static',.05)])
place('f07',47,[0,.48],'monitor',show='army',tone='warm',camera=MON,evidence='record',sequence='tape',sfx=[('static',.05),('engine',0,-5)])
place('f08',47,[.48,1],'monitor',show='self',tone='warm',camera=MON2,evidence='record',sequence='tape',sfx=[('static',.05),('click',.4)])
say('f09',[48,49],[0,.58],['“လက်နက်အပြည့်အစုံ','@လက်နက်-0.1'],['ကိုင်ထားတဲ့ စစ်တပ်”','@ကိုင်ထား-0.1',True],tone='warm',evidence='record')
place('f10',[48,49],[.58,1],'monitor',show='self',tone='warm',camera=MON3,evidence='record',sfx=[('static',.05)])
say('f11',50,[0,.5],['“အခုတော့','@အခုတော့-0.1'],['နောက်ပြန်ဆုတ်ကြစို့”','@နောက်ပြန်-0.1',True],tone='warm',evidence='record',sfx=[('low-pulse','@နောက်ပြန်-0.1')])
place('f12',50,[.5,1],'camcorder','held',tone='cold',camera=HELD,bed=[('city',0)],text=T(['နောက်ဆုံး အသံ','@နောက်ဆုံး-0.1']),textPos='upper-left',sfx=[('heart',.3),('heart',1.7)])
say('f13',[51,52],None,['ဒါပေမဲ့','@ဒါပေမဲ့'],['ဘာဖြစ်သွားသလဲ?','@ဘာဖြစ်-0.1',True],hush=.9,sfx=[('sub-hit','@ဘာဖြစ်-0.1')])
place('f14',53,None,'camcorder','road',tone='cold',camera=ROAD,eventAt=.2,bed=[('room',0)],sfx=[('cam-fall',1.05)])
place('f15',54,[0,.44],'monitor',show='black',tone='cold',camera=MON2,rise=[0,.5],evidence='record',sfx=[('static',.05),('clock',.5)])
sh('f16',54,'number',[.44,.72],value=19,unit='စက္ကန့်',label='သေနတ်သံ ရှေ့နဲ့ နောက်',tone='cold',in_='cut',evidence='record',sfx=[('sub-hit','@၁၉-0.1')])
place('f17',54,[.72,1],'tape','ribbon',tone='cold',camera=STRIP2,eventAt=.5,evidence='record',sfx=[('sub-hit',.8,-4)])
place('f18',55,[0,.56],'camcorder','stone',tone='warm',camera=STONE_ALL,eventAt=0,in_='dip',bed=[('wind',0,-2)],evidence='record',sfx=[('birds',1.2)])
say('f19',55,[.56,1],['ဂျပန်အာဏာပိုင်တွေဆီ','@ဂျပန်-0.1'],['သက်သေအဖြစ် အပ်မယ်','@သက်သေ-0.1',True],tone='warm',evidence='record')

# --- over the top of it
sh('g01',56,'timeline',[0,.36],in_='cut',evidence='record',events=[{'year':'၂၀၀၇','title':'ရိုက်ခဲ့','at':0},{'year':'၂၀၂၃','title':'ပြန်ရ','at':.3},{'year':'၂၀၂၅','title':'စစ်ဆေးချက်','at':.9,'hot':True}],sfx=[('low-pulse',.9)])
sh('g02',56,'board',[.36,1],in_='cut',evidence='record',items=[card('a',.2,'APF News','တိုကျို',0,w=780),card('b',.5,'တိပ်ခွေ ကုမ္ပဏီ','ထုတ်လုပ်သူ','@တိပ်ခွေ-0.2',w=780),card('c',.8,'အသံပညာရှင်','ဂျပန်','@အသံ-0.2',w=780)],links=[{'a':'a','b':'b','at':'@တိပ်ခွေ+0.3'},{'a':'b','b':'c','at':'@အသံ+0.3'}],focus=[{'at':0,'x':.5,'y':.52,'zoom':.66}],sfx=[('card-place',.1),('card-place','@တိပ်ခွေ-0.2'),('card-place','@အသံ-0.2')])
place('g03',57,None,'tape','ribbon',tone='cold',camera=STRIP3,eventAt=.3,evidence='claim',text=T(['အချက်ပြလှိုင်း မတူဘူး','@မတူတဲ့-0.2',True]),textPos='upper-left',sfx=[('static','@မတူတဲ့-0.2')])
place('g04',58,[0,.60],'tape','erase',tone='cold',camera=STRIP2,eventAt=.8,evidence='claim',hush=.6,sfx=[('click',.7),('low-pulse',.9)])
say('g05',58,[.60,1],['ထပ်ဆင့် ရိုက်ကူး','@Overwriting-0.5'],['ဖျက်ထားတာ','@Overwriting',True],evidence='claim',sfx=[('sub-hit','@Overwriting')])
say('g06',[59,60],[0,.42],['ဘာကြောင့်','@ဘာကြောင့်-0.1'],['အဲ့ဒီအပိုင်းမှ လဲ?','@တိပ်ခွေ+0.2',True],sfx=[('tick','@ဘာကြောင့်-0.1'),('sub-hit','@တိပ်ခွေ+0.2',-3)])
place('g07',[59,60],[.42,1],'monitor',show='black',tone='cold',camera=MON,rise=[0,1],sfx=[('static',.05),('clock',.6)],sequence='who')
place('g08',61,[0,.46],'camcorder','taken',tone='cold',camera=ROAD,eventAt=1.6,bed=[('city',0,-4)],evidence='claim',sfx=[('march',.3),('cloth',1.7)],sequence='who')
place('g09',61,[.46,1],'tape','erase',tone='cold',camera=STRIP3,eventAt='@သက်သေ-0.3',evidence='claim',text=T(['တမင် ဖျက်တာလား?','@တမင်-0.3',True]),textPos='upper-left',sfx=[('click','@သက်သေ-0.3'),('sub-hit','@တမင်-0.3',-4)],sequence='who')
place('g10',62,[0,.5],'camcorder','hidden',tone='cold',camera=DRAWER,eventAt=.9,evidence='claim',sfx=[('drawer',2.1)],sequence='who')
place('g11',62,[.5,1],'camcorder','table',tone='cold',camera=TAB_LENS,evidence='claim',text=T(['မတော်တဆလား?','@မတော်တဆ-0.1',True]),textPos='upper-left',sfx=[('click','@ခလုတ်')],sequence='who')
say('g12',63,None,['ဘယ်သူ၊ ဘယ်အချိန်','@ဘယ်သူ'],['သက်သေမပြနိုင်သေးဘူး','@သက်သေ-0.1',True],evidence='record',sfx=[('tick','@ဘယ်သူ'),('sub-hit','@သက်သေ-0.1',-3)])

# --- still asking
sh('h01',64,'board',[0,.36],in_='dip',evidence='record',items=[card('a',.34,'တိုရူယာမာဂျီ','APF News အကြီးအကဲ','@တိုရူယာ-0.3',w=820),card('b',.67,'၁၉ စက္ကန့်','ပြန်ရနိုင်မလား?','@တိုရူယာ+0.4',w=780,hot=True)],links=[{'a':'a','b':'b','at':'@တိုရူယာ+0.6'}],focus=[{'at':0,'x':.5,'y':.52,'zoom':.9}],sfx=[('card-place','@တိုရူယာ-0.3'),('card-place','@တိုရူယာ+0.4')])
place('h02',64,[.36,.68],'tape','ribbon',tone='cold',camera=STRIP2,eventAt=1.0,rise=[1,.55],evidence='record',sfx=[('static',1.2)],sequence='ask')
place('h03',64,[.68,1],'tape','reels',tone='warm',camera=REELS,evidence='record',text=T(['ကျွမ်းကျင်သူတွေကို တောင်းဆိုနေဆဲ','@တောင်းဆို-0.9',True]),textPos='upper-left',sfx=[('low-pulse','@တောင်းဆို-0.9')],sequence='ask')
place('h04',65,None,'camcorder','table',tone='warm',camera=TAB_SIDE,bed=[('room',0)],sfx=[('click',.4)],sequence='ask')
place('h05',66,None,'street','crowd',tone='warm',camera=WALK,text=T(['အမှန်တရား','@အမှန်တရား',True]),textPos='upper-left',sfx=[('crowd',0,-4)],sequence='ask')
place('h06',67,None,'monitor',show='black',tone='cold',camera=MON3,rise=[0,1],hush=.5,sfx=[('static',.05)],sequence='ask')
place('h07',68,None,'camcorder','road',tone='cold',camera=ROAD_TOP,bed=[('wind',0,-3)],sequence='ask')
sh('h08',[69,70],'board',[0,.58],in_='cut',evidence='claim',items=[card('a',.3,'တမင် ဖျောက်ဖျက်တာလား?','၂၀၀၇ ခုနှစ်တုန်းက','@၂၀၀၇-0.2',w=880,hot=True),card('b',.72,'မတော်တဆလား?','၁၅ နှစ်ကြာ သိမ်းထားရင်း',.3,w=820)],focus=[{'at':0,'x':.5,'y':.52,'zoom':.78}],sfx=[('card-place',.3),('card-place','@၂၀၀၇-0.2')])
place('h09',[69,70],[.58,1],'camcorder','held',tone='cold',camera=HELD2,bed=[('wind',0,-2)],sfx=[('heart',.5),('heart',2.0)])
place('h10',71,None,'camcorder','stone',tone='warm',camera=STONE_ALL,eventAt=0,in_='dip',bed=[('wind',0,-2)],sfx=[('bell-toll',.8,-6)])

save('nagai-camera', title='ကန်ဂျီနာဂါအိရဲ့ ကင်မရာ | ပျောက်ဆုံးနေတဲ့ ၁၉ စက္ကန့်',
     music=[('music-dread','a01','a11',0,0),('music-investigate','b01','b18',0,0),('music-dread','c01','c12',0,40),('music-reveal','c13','c18',0,0),
            ('music-investigate','d01','d10',0,60),('music-theory','e01','e11',0,0),('music-investigate','f01','f12',0,20),('music-dread','f13','f17',0,90),
            ('music-reveal','f18','f19',0,70),('music-theory','g01','g12',0,55),('music-reveal','h01','h10',0,40)])
