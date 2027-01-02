# The shot plan of the Ruby Mines murders, Bernardmyo, 1888.  python3 episodes/bernardmyo-1888/plan.py  ->  shots.json
# No picture of the people, the camp or the trial was found free to use, so those are drawn places and nobody has a face.
# Photographs show the same hills, peoples and mines a few years later, and each is dated on screen.
import sys; sys.path.insert(0, '.claude/skills/thi-think-long/scripts')
from plan_kit import *

P = 'mystery/bernardmyo-1888/'
SOC, CRO = "ဓာတ်ပုံ Scott O'Connor · ၁၉၀၄", 'ဓာတ်ပုံ Crosthwaite · ၁၉၁၂'
MAP = 'ကသာခရိုင်မြေပုံ · ၁၉၂၃'
MDY, MGK, BMY, TBK, MMT, YGN = (96.08, 21.98), (96.50, 22.92), (96.45, 23.0), (95.97, 22.88), (96.67, 23.11), (96.16, 16.80)
RIV = [[[97.35,25.4],[97.2,24.8],[97.25,24.3],[96.85,24.22],[96.35,24.1],[96.1,23.75],[95.98,23.3],[96.0,22.75],[95.97,22.5],[95.98,22.3],[96.03,22.15],[96.047,22.05],[96.055,21.98],[96.03,21.91],[95.99,21.873],[95.93,21.862],[95.82,21.87],[95.65,21.85],[95.45,21.75],[95.25,21.55],[95.12,21.35],[94.95,21.15],[94.85,20.9],[94.83,20.5],[94.95,20.1],[95.1,19.6],[95.19,19.32],[95.22,19.1],[95.2,18.8],[95.25,18.5],[95.3,18.1],[95.52,17.7],[95.4,17.2],[95.0,16.6],[94.9,16.0]]]
def pin(p, label, at, side='right', hot=False): return {'lon': p[0], 'lat': p[1], 'label': label, 'at': at, 'side': side, **({'hot': True} if hot else {})}
BEDS = {'hill-path': [('wind', 0, -4), ('birds', 0, -8)], 'cantonment': [('wind', 0, -3)], 'deserted': [('wind', 0, -2)], 'ravine': [('wind', 0, -5)], 'hill-field': [('birds', 0, -4)], 'hill-cemetery': [('wind', 0, -2)],
        'ruby-mine': [('stone-work', 0, -6)], 'records': [('room', 0)], 'court': [('court-room', 0)], 'cell': [('room', 0)], 'lawbooks': [('room', 0)], 'desk': [('room', 0)], 'kandawmin': [('wind', 0, -4)]}
def card(id, x, title, note, at, y=.5, w=780, hot=False, **k):
    return {'id': id, 'x': x, 'y': y, 'w': w, 'title': title, 'note': note, 'at': at, **({'hot': True} if hot else {}), **k}
def board(id, s, part, cards, links=(), zoom=.9, **k):
    sfx = k.pop('sfx', [('card-place', c['at']) for c in cards])
    sh(id, s, 'board', part, in_=k.pop('in_', 'cut'), items=cards, **({'links': [{'a': a, 'b': b, 'at': at} for a, b, at in links]} if links else {}), focus=[{'at': 0, 'x': .5, 'y': .52, 'zoom': zoom}], sfx=sfx, **k)
def say(id, s, part, *rows, **k):
    sfx = k.pop('sfx', [('low-pulse', rows[-1][1])])
    sh(id, s, 'kinetic', part, in_=k.pop('in_', 'cut'), tone=k.pop('tone', 'cold'), lines=[T(r) for r in rows], sfx=sfx, **k)
def place(id, s, part, set, state=None, sfx=(), bed=None, text=None, **k):
    if text: k.update(text=T(*text), textPos=k.pop('textPos', 'upper-left'))
    sh(id, s, WORLD, part, set=set, **({'state': state} if state else {}), in_=k.pop('in_', 'cut'), sfx=[*(bed if bed is not None else BEDS[set]), *sfx], **k)
def years(id, s, part, *ev, **k):
    sh(id, s, 'timeline', part, in_=k.pop('in_', 'cut'), evidence='record', events=[{'year': y, 'title': t, 'at': at, **({'hot': True} if h else {})} for y, t, at, h in ev], sfx=[('low-pulse', at) for _, _, at, _ in ev], **k)
def num(id, s, part, value, unit, label, tone='cold', **k):
    sh(id, s, 'number', part, value=value, unit=unit, label=label, tone=tone, in_='cut', sfx=k.pop('sfx', [('sub-hit', .25, -2)]), **k)
def chapter(id, s, part, n, title, **k):
    sh(id, s, 'chapter', part, number='အခန်း ' + '၀၁၂၃၄၅၆၇၈၉'[n], title=title, tone=k.pop('tone', 'cold'), in_='lantern', sfx=[('paper-unfold', .1)], **k)
def photo(id, s, part, name, focus=(.5,.5), zoom=(1.02,1.14), credit=SOC, text=None, sfx=(), **k):
    if text: k.update(text=T(*text), textPos=k.pop('textPos', 'upper-left'))
    sh(id, s, 'photo', part, src=P+name+'.jpg', credit=credit, mode=k.pop('mode','full'), focus=list(focus), zoom=list(zoom), in_=k.pop('in_','cut'), tone=k.pop('tone','warm'), sfx=[*(sfx or [('birds',0,-3)])], **k)
at = lambda x, y, wide: {'x': x, 'y': y, 'wide': wide}
mark = lambda x, y, w, h, at: {'x': x, 'y': y, 'w': w, 'h': h, 'at': at}
def scan(id, s, part, name, view, marks, text, credit=MAP, tone='warm', **k):
    sh(id, s, 'document', part, scan=P+name+'.jpg', view=view, marks=marks, credit=credit, recreated=False, tone=tone, in_=k.pop('in_','cut'), evidence='record', text=T(*text), sfx=[('paper-slide', 0), *[('marker', m['at']) for m in marks[:1]]], **k)
WARM, COLD, REC, CLAIM = dict(tone='warm'), dict(tone='cold'), dict(evidence='record'), dict(evidence='claim')
TENSE = [('wind', 0, -3)]
HIDE = [('wind', 0, -4), ('heart', .2, -3)]
# cameras
C_WIDE = cam([2.6,1.9,9],[1.9,2,8],[-.2,2.1,-3])
C_JUDGE = cam([-1.6,1.9,4.6],[-1.2,2,3.4],[-.2,2.2,-4])
C_BOX = cam([3.4,1.6,5.4],[2.9,1.6,4.6],[.6,1.9,-4])
C_LOW = cam([.4,1,7],[.2,1.1,5.8],[-.2,2.6,-4])
R_THREE = cam([.6,2.6,2.7],[.3,2.4,2.3],[0,.1,.05])
R_THREE2 = cam([-1.4,2.2,2.5],[-.9,2.2,2.2],[0,.1,.05])
R_HALL = cam([.9,1.2,4.6],[.6,1.3,1.4],[-.2,2.2,-12])
H_WALK = cam([-.6,1.5,2.4],[-.5,1.5,1.6],[-.9,1.9,-8])
H_REACH = cam([-1.2,1.9,1.2],[-1,1.85,.4],[-.5,1.6,-5])
H_REACH2 = cam([.5,1.4,.6],[.3,1.5,0],[-.5,1.7,-5])
H_STICK = cam([-1.6,1.8,1],[-1.3,1.8,.3],[-.6,1.7,-5])
H_STICK2 = cam([.5,1.3,.4],[.3,1.4,-.2],[-.5,1.9,-5])
H_SHOT = cam([-1.4,1.8,.4],[-1.2,1.8,-.2],[-.5,1.9,-6])
H_BASKET = cam([-1.6,1.5,2.6],[-1.3,1.3,2.1],[.3,.35,-.3])
H_BASKET2 = cam([1.5,1.1,2.2],[1.2,1,1.8],[.2,.4,-.4])
H_RIFLE = cam([-.9,1.9,2.4],[-1.1,1.7,1.9],[-2,.9,-.4])
V_HIDE = cam([.9,1.4,2.8],[.7,1.3,2.2],[-.5,1,-2.4])
V_SEARCH = cam([.4,.9,2.4],[.3,.9,1.6],[-1.2,3.2,-7])
M_RUBY = cam([1,1.5,1.9],[.8,1.2,1.5],[0,.05,0])
G_BASKET = cam([-.2,1.3,6.9],[.2,1.1,6.1],[1.2,.6,0])

# --- cold open
place('a01',0,None,'ruby-mine','ruby',**WARM,camera=M_RUBY,in_='dip',sequence='open',text=(['၁၈၈၈','@၁၈၈၈-0.1',True],),sfx=[('metal-chip',.3),('low-pulse',.2)])
photo('a02',1,[0,.42],'valley',(.6,.4),(1.03,1.14),credit=SOC)
place('a03',1,[.42,1],'hill-path','walk',**WARM,camera=H_WALK,sequence='open',sfx=[('earth-steps',.2)])
place('a04',2,[0,.5],'hill-path','soldier',**COLD,sequence='open',bed=TENSE,sfx=[('low-pulse',.3)])
place('a05',2,[.5,1],'hill-path','meet',**COLD,sequence='open',bed=TENSE,sfx=[('heart',.2)])
place('a06',3,[0,.45],'hill-path','empty',**WARM,sequence='open')
place('a07',3,[.45,1],'hill-path','basket',**COLD,camera=H_BASKET,eventAt=.5,hush=.3,sequence='open',bed=TENSE,sfx=[('muffled-thud',.6),('sub-hit',.6,-2)])
place('a08',4,None,'deserted','run',**COLD,sequence='open',text=(['အသက်ရှင် ကျန်ရစ်သူ တစ်ယောက်','@အသက်ရှင်-0.1',True],),textPos='lower-left',sfx=[('breath',.2)])
place('a09',5,None,'court','box',**COLD,camera=C_BOX,**REC,sequence='open',text=(['သေဒဏ်','@သေဒဏ်-0.1',True],),sfx=[('sub-hit','@သေဒဏ်-0.1')])
place('a10',[6,7],None,'cell','rope',**COLD,hush=.3,sequence='open',text=(['ကြိုးစင်ပေါ် မရောက်ခဲ့ဘူး','@ကြိုးစင်-0.1',True],),sfx=[('rope-strain',.3),('tick',.1)])
say('a11',8,None,['ဘာကြောင့်လဲ?',.05,True],hush=.3,sfx=[('sub-hit',.05)])
place('a12',9,None,'records','three',**WARM,camera=R_THREE,**REC,sequence='files',text=(['အမှုတွဲ သုံးခု','@အမှုတွဲ-0.1',True],),sfx=[('card-place',.3),('card-place',.9),('card-place',1.5)])
place('a13',10,None,'records','shelves',**COLD,camera=R_HALL,sequence='files',sfx=[('tick',.1)])
sh('c01',11,'clip',[0,.53],src=P+'title-sting.mp4',natural=True,credit=' ',in_='dip',hush=.5,sfx=[('whoosh',1.2),('bell-toll',1.6)])

# --- the ruby land
photo('b01',11,[.53,1],'polo',(.3,.4),(1.03,1.15),credit=SOC,in_='dip',text=(['ပတ္တမြားမြေ',.3],))
photo('b02',12,[0,.52],'king-and-queen',(.72,.3),(1.02,1.14),credit="ပန်းချီ · Thibaw's Queen · ၁၈၉၉",text=(['၁၈၈၅','@၁၈၈၅-0.1',True],),textPos='lower-left',evidence='record',sfx=[('low-pulse',.2)])
photo('b03',12,[.52,1],'palace',(.5,.42),(1.05,1.2),credit=CRO,evidence='record',sfx=[('march',0,-4)])
place('b04',13,[0,.3],'hill-path','patrol',**WARM,**REC,text=(['၁၈၈၆ နှောင်းပိုင်း','@၁၈၈၆-0.1'],),sfx=[('march',0,-2)])
photo('b05',13,[.3,.56],'ruby-mine-wide',(.5,.5),(1.0,1.08),credit=SOC,sfx=[('stone-work',0,-4)])
scan('b06',13,[.56,.78],'map-1923',[at(.66,.72,1.6),at(.8,.79,2.3)],[],(['Ruby Mines District',.3,True],),credit=MAP)
photo('b07',13,[.78,1],'mine-women',(.4,.5),(1.02,1.12),credit=SOC,sfx=[('water',0,-2)])
scan('b08',14,[0,.38],'map-1923',[at(.79,.76,2.4),at(.775,.745,3)],[mark(.7565,.7335,.063,.0115,.9)],(['"Benanmyo"',.9],['ဘားနတ်မြို့',1.2,True]),credit=MAP)
num('b09',14,[.38,.66],6000,'ပေ','ပင်လယ်ရေမျက်နှာပြင်အထက်','warm',**REC)
place('b10',14,[.66,1],'cantonment','build',**WARM,**REC,sequence='camp',sfx=[('wood-tap',.3),('wood-tap',1.1),('wood-tap',1.9)])
place('b11',15,None,'cantonment','day',**WARM,**REC,sequence='camp',text=(['ဆာချားလ်စ် ဘားနတ်','@ဆာချားလ်စ်ဘားနတ်-0.1'],['ဘားနတ်မြို့','@“ဘားနတ်မြို့”-0.1',True]))
photo('b12',[16,17],[0,.5],'hkabine',(.5,.6),(1.02,1.14),credit=SOC,text=(['စဉ်းစားကြည့်ပါဦး...',.1],))
place('b13',[16,17],[.5,1],'hill-path','empty',**COLD,text=(['ကားလမ်း မပေါက်သေးဘူး','@ကားလမ်း-0.1',True],))
sh('b14',18,'map',[0,.33],detail='10m',from_=[94.6,21.4,98.4,24.4],to=[95.6,22.45,97.0,23.5],in_='whip',tone='cold',evidence='record',rivers=RIV,
   pins=[pin(TBK,'သပိတ်ကျင်း','@သပိတ်ကျင်း-0.2','left'),pin(BMY,'ဘားနတ်မြို့',2.4,'top',True),pin(MGK,'မိုးကုတ်',.3,'right')],route={'points':[list(TBK),[96.1,22.86],[96.22,22.93],[96.34,22.92],list(BMY)],'at':1.5,'dur':1.2},sfx=[('whoosh',.1),('low-pulse',2.4)])
photo('b15',18,[.33,.64],'jungle-camp',(.5,.72),(1.03,1.16),credit=CRO,text=(['ငှက်ဖျား',.3,True],),tone='cold',sfx=[('night-insects',0)])
place('b16',18,[.64,1],'hill-path','mules',**WARM,**REC,text=(['နောက်ဆုံး မိုင် ၂၀',.2,True],),sfx=[('earth-steps',.1)])
photo('b17',19,None,'pony-wide',(.5,.5),(1.0,1.08),credit='ချင်းတောင် · Crosthwaite · ၁၉၁၂',text=(['လှည်းလမ်း · ၁၈၉၀','@၁၈၉၀-0.1',True],),textPos='lower-left',evidence='claim')
place('b18',20,None,'cantonment','night',**COLD,bed=[('wind',0),('night-insects',0,-5)],sequence='camp',sfx=[('breath',.5)])
place('b19',21,[0,.34],'cantonment','parade',**WARM,**REC,sequence='camp',sfx=[('march',.2)])
place('b20',21,[.34,.6],'ruby-mine','guard',**WARM,**REC,sequence='camp',text=(['ပတ္တမြားတွင်း အစောင့်','@ပတ္တမြားတွင်း-0.1'],))
photo('b21',21,[.6,.82],'dhoolie',(.45,.45),(1.03,1.15),credit=CRO,sfx=[('earth-steps',0,-2)])
place('b22',21,[.82,1],'cantonment','day',**WARM,camera=cam([1.6,1.5,6],[1.3,1.5,5],[-.6,1.8,-8]))

# --- 15 September 1888
chapter('c02',22,[0,.45],1,'တောင်ပေါ်လမ်း')
say('c03',22,[.45,1],['၁၈၈၈ ခုနှစ်',.1],['စက်တင်ဘာ ၁၅','@စက်တင်ဘာ-0.2',True],**REC,sfx=[('sub-hit','@စက်တင်ဘာ-0.2')])
photo('c04',23,[0,.5],'lisu',(.5,.42),(1.02,1.14),credit='လီဆူးရွာသားများ · Scott · ၁၉၂၁',text=(['လီဆူး တိုင်းရင်းသားများ',.2],),textPos='lower-left',evidence='record')
place('c05',23,[.5,1],'hill-path','walk',**WARM,**REC,sequence='path',text=(['အာလူး သွားရောင်းဖို့',.2],),sfx=[('earth-steps',.1)])
place('c06',24,None,'hill-path','walk',**WARM,camera=H_WALK,**REC,sequence='path',sfx=[('earth-steps',.1)])
board('c07',25,None,[card('a',.3,'စောဖူးမာ','Saw Phoo Mah','@စောဖူးမာ-0.1',w=720),card('b',.7,'စောလေးမိုင်','Saw Lay Mai','@စောလေးမိုင်-0.1',w=720)],zoom=.9,**REC)
place('c08',26,None,'hill-path','soldier',**COLD,**REC,sequence='meet',bed=TENSE,sfx=[('low-pulse','@ရိုင်ဖယ်')])
sh('c09',27,'document',None,kind='newspaper',masthead='Rangoon Gazette',date='30 November 1888',in_='cut',tone='cold',evidence='record',text=T(['ရန်ကုန်ဂေဇက်','@ရန်ကုန်ဂေဇက်-0.1',True]),sfx=[('paper-slide',0)])
place('c10',28,None,'hill-path','reach',**COLD,camera=H_REACH,eventAt='@ဆွဲကိုင်',**REC,sequence='attack',bed=TENSE,sfx=[('heart',.2),('coins','@ပိုက်ဆံ')])
place('c11',29,None,'hill-path','reach',**COLD,camera=H_REACH2,eventAt=-5,**REC,sequence='attack',bed=TENSE,sfx=[('breath',.2),('low-pulse','@အော်တောင်း')])
place('c12',30,None,'hill-path','stick',**COLD,camera=H_STICK,eventAt='@ရိုက်ချ-0.4',**REC,sequence='attack',bed=TENSE,sfx=[('stick-air','@ရိုက်ချ-0.4'),('muffled-thud','@ရိုက်ချ')])
say('c13',[31,32],[0,.27],['စဉ်းစားကြည့်ပါဦး...',.05])
place('c14',[31,32],[.27,1],'hill-path','stick',**COLD,camera=H_STICK2,eventAt=-3,**REC,sequence='shot',bed=TENSE,text=(['သေနတ်ကို တုတ်တစ်ချောင်းနဲ့','@အမေတစ်ယောက်-0.1',True],),sfx=[('heart',.3)])
place('c15',33,None,'hill-path','shot',**COLD,camera=H_SHOT,eventAt='@ပစ်ချ',**REC,hush=.5,sequence='shot',bed=TENSE,sfx=[('gun','@ပစ်ချ')])
place('c16',34,None,'hill-path','flee',**COLD,**REC,sequence='shot',bed=TENSE,sfx=[('earth-steps',.3),('breath',.8)])
place('c17',[35,36],[0,.42],'deserted','run',**COLD,**REC,sequence='shot',sfx=[('earth-steps',.1),('breath',.4)])
place('c18',[35,36],[.42,1],'deserted','hide',**COLD,camera=V_HIDE,**REC,sequence='shot',bed=HIDE)
place('c19',37,None,'hill-field','birds',**WARM,eventAt='@သေနတ်သံ',**REC,sequence='shot',text=(['သေနတ်သံ နှစ်ချက်','@သေနတ်သံ',True],),sfx=[('gun-far','@သေနတ်သံ'),('cloth','@သေနတ်သံ+0.3')])
place('c20',38,None,'hill-field','stop',**COLD,**REC,sequence='shot',bed=[('wind',0)],sfx=[('clock',0)])
say('c21',39,None,['၆ မိနစ်ကနေ ၇ မိနစ်',.1,True],['ခြားနေခဲ့တယ်','@ခြားနေ-0.1'],**REC,hush=.3,sfx=[('clock',0),('gun-far',2.0)])

# --- who he was
chapter('d01',40,None,2,'စစ်သားက ဘယ်သူလဲ?')
say('d02',41,None,['သူ့နာမည်က',.05],['ဂျွန် ဝီလျံ ဂရိန်း','@ဂျွန်-0.1',True],**REC)
place('d03',42,None,'cantonment','parade',**WARM,camera=cam([-3.4,1.5,1.4],[-2.6,1.5,.6],[1.2,1.4,-6]),**REC,text=(['ချက်ရှာတပ်ရင်း','@ချက်ရှာ-0.1',True],['Cheshire Regiment',.9]),sfx=[('march',0)])
board('d04',43,None,[card('a',.27,'၅ ပေ ၃ လက်မ','အရပ်','@အရပ်-0.1',y=.3,w=600),card('b',.73,'မီးခိုးရောင်','မျက်လုံး','@မီးခိုးရောင်-0.1',y=.3,w=600),card('c',.5,'အမာရွတ် ၂ ခု','ညာမျက်လုံးအထက်','@အမာရွတ်-0.3',y=.62,w=600)],zoom=.8,**REC)
say('d05',44,None,['စာမရေးတတ်',.05],['မဖတ်တတ်တဲ့သူ','@မဖတ်တတ်-0.1',True],**REC)
years('d06',[45,46],None,('၁၈၈၇','နိုဝင်ဘာ · မြန်မာပြည် ရောက်',.3,False),('၁၈၈၈','တစ်နှစ်တောင် မပြည့်သေး',3.6,True))
place('d07',47,None,'court','box',**COLD,camera=C_BOX,**CLAIM,text=(['သူ ပြောတာကတော့...',.1],),sequence='hide')
place('d08',48,[0,.32],'hill-path','soldier',**COLD,camera=cam([1.2,1.3,-1],[1,1.3,-1.8],[-.4,1.7,-9]),**CLAIM,sequence='hide',text=(['တောဝက် ပစ်ဖို့','@တောဝက်-0.1'],),sfx=[('earth-steps',.2)])
place('d09',48,[.32,.68],'hill-path','empty',**COLD,camera=H_REACH,**CLAIM,sequence='hide',bed=TENSE,shake={'at':.4,'dur':1.6,'power':.6},text=(['မမှတ်မိတော့ဘူး','@မမှတ်မိ-0.2',True],),sfx=[('heart',.1),('low-pulse',.4)])
place('d10',48,[.68,1],'hill-path','basket',**COLD,camera=H_BASKET2,eventAt=-9,**CLAIM,sequence='hide',bed=TENSE)
place('d11',49,None,'ravine','leaves',**COLD,eventAt=20,**REC,sequence='hide')
place('d12',50,None,'ravine','leaves',**COLD,eventAt=.3,**REC,sequence='hide',text=(['ငှက်ပျောရွက်တွေနဲ့ ဖုံး','@ဖုံးအုပ်-0.9',True],),sfx=[('leaf',.3),('leaf',1.1)])
place('d13',51,None,'cantonment','return',**WARM,**REC,sequence='hide',text=(['ဆွင်ဒယ် · Swindels','@ဆွင်ဒယ်-0.1'],),sfx=[('earth-steps',.2)])
board('d14',52,None,[card('a',.27,'ဂရိန်း','လူသတ်မိပြီ လို့ ဝန်ခံတယ်',.1,w=680,hot=True),card('b',.73,'ဆွင်ဒယ်','သိသွားတဲ့ စစ်သား',.9,w=640)],[('a','b',1.2)],zoom=.86,**REC)
say('d15',53,None,['ဆွင်ဒယ်က',.1],['ဘာလုပ်ခဲ့သလဲ?','@ဘာလုပ်-0.1',True],sfx=[('tick',.1)])
place('d16',54,None,'hill-path','rifle',**COLD,camera=H_RIFLE,eventAt=.4,**REC,sequence='secret',bed=TENSE,sfx=[('leaf',.5)])
place('d17',55,None,'hill-path','pair',**COLD,**REC,sequence='secret',sfx=[('earth-steps',.1)])
place('d18',56,[0,.55],'cantonment','search',**COLD,**REC,sequence='secret',bed=[('wind',0),('night-insects',0,-4)],sfx=[('dogs-far',.4)])
place('d19',56,[.55,1],'ravine','search',**COLD,camera=V_SEARCH,**REC,sequence='secret',sfx=[('low-pulse',.2)])
place('d20',57,[0,.5],'cell','bars',**COLD,**REC,sequence='secret',sfx=[('cell-lock',.3)])
place('d21',57,[.5,1],'court','box',**COLD,camera=C_WIDE,**REC,sequence='secret',text=(['ရန်ကုန်တရားရုံး',.1],))

# --- what justice was worth
chapter('e01',58,None,3,'ဘယ်သူ့အတွက် တရားလဲ?')
place('e02',59,None,'court','scales',**COLD,camera=C_JUDGE,eventAt='@သတ်ဖြတ်-0.2',text=(['ဗြိတိသျှစစ်သား · ဒေသခံ','@ဗြိတိသျှ-0.1'],),sfx=[('metal-chip','@သတ်ဖြတ်-0.1')])
say('e03',[60,61],None,['တရားစီရင်ရေးက',.1],['ဘယ်လို အလုပ်လုပ်သလဲ?','@ဘယ်လို-0.1',True])
photo('e04',62,[0,.5],'capelan',(.5,.4),(1.03,1.15),credit=SOC)
place('e05',62,[.5,1],'cantonment','build',**WARM,**REC,camera=cam([1.8,1.3,2],[1.4,1.3,1.2],[-.8,1.5,-8]),text=(['၂ နှစ်တောင် မပြည့်သေးဘူး',.3,True],),sfx=[('wood-tap',.4),('wood-tap',1.3)])
sh('e06',63,'map',[0,.3],detail='10m',from_=[95.2,22.1,97.8,24.1],to=[95.8,22.5,97.3,23.6],in_='whip',tone='cold',evidence='record',rivers=RIV,pins=[pin(MMT,'မိုးမိတ်','@မိုးမိတ်','right',True),pin(MGK,'မိုးကုတ်',.9,'bottom'),pin(BMY,'ဘားနတ်မြို့',1.4,'left')],sfx=[('whoosh',0),('gun-far',1.8,-3)])
place('e07',63,[.3,.55],'hill-path','patrol',**COLD,**REC,bed=TENSE,sfx=[('march',0,-2),('gun-far',1.2,-2)])
photo('e08',63,[.55,.77],'mogok-lane',(.45,.55),(1.03,1.15),credit=SOC)
place('e09',63,[.77,1],'cantonment','parade',**COLD,**REC,text=(['စစ်တပ်ရဲ့ သြဇာ',.2,True],),sfx=[('march',0)])
board('e10',64,None,[card('a',.27,'Elizabeth Kolsky','Colonial Justice in British India · 2010','@အဲလိဇဘက်ကိုလ်စကီး-0.1',w=720),card('b',.73,'Jonathan Saha','Law, Disorder and the Colonial State · 2013','@ဂျိုနသန်ဆာဟာ-0.1',w=720)],zoom=.86,tone='cold',**CLAIM)
place('e11',65,[0,.34],'lawbooks',None,**WARM,eventAt=1.2,**CLAIM,sequence='law',sfx=[('book-slide',1.2)])
place('e12',65,[.34,.66],'cantonment','day',**COLD,**CLAIM,sequence='law')
place('e13',65,[.66,1],'court','scales',**COLD,camera=C_LOW,eventAt=.8,**CLAIM,sequence='law',text=(['အပြစ်ပေးခံရဖို့ ခဲယဉ်းတယ်','@အပြစ်ပေး-0.2',True],),sfx=[('metal-chip',.9)])

# --- the Rangoon outrage, 1899
say('e14',66,None,['ဥပမာတစ်ခု',.05],['၁၈၉၉ · ရန်ကုန်',.7,True],tone='warm')
years('e15',67,[0,.2],('၁၈၈၈','ဘားနတ်မြို့',.2,False),('၁၈၉၉','အီစတာ တနင်္ဂနွေ',1.4,True))
place('e16',67,[.2,.4],'kandawmin','plot',**WARM,camera=cam([1,2,-18],[2,2.1,-21],[7,15,-62]),**REC,text=(['ရွှေတိဂုံဘုရားက အပြန်',.2],),sfx=[('bell-toll',.4,-6)])
say('e17',67,[.4,.56],['မဂွမ်း',.2,True],['Ma Gun',.5],tone='warm',**REC)
place('e18',67,[.56,.78],'cantonment','night',**COLD,**REC,bed=[('night-insects',0),('wind',0,-5)],text=(['West Kent တပ်ရင်း','@West-0.2',True],),sfx=[('low-pulse','@West')])
say('e19',67,[.78,1],['"Rangoon Outrage"',.2,True],['ရန်ကုန်ရဲ့ အရှက်ရစရာ အမှု',1.0],**REC,sfx=[('sub-hit',.2)])
place('e20',68,None,'court','witness',**COLD,eventAt=20,**REC,sequence='outrage',text=(['မျက်မြင်သက်သေ ရှိတယ်','@မျက်မြင်-0.1'],))
place('e21',69,None,'desk','order',**COLD,eventAt=.7,**REC,sequence='outrage',text=(['အမှုကို ဖုံးဖိဖို့','@ဖုံးဖိ-0.2',True],),sfx=[('paper-slide',.4),('paper-slide',1.4),('paper-slide',2.3)])
place('e22',70,None,'court','box',**COLD,camera=C_WIDE,**REC,sequence='outrage',text=(['တရားစွဲနိုင်တာ တစ်ယောက်','@စစ်သားတစ်ယောက်-0.5'],))
place('e23',71,None,'court','bench',**COLD,camera=C_JUDGE,**REC,sequence='outrage',text=(['အပြစ်မရှိ','@အပြစ်မရှိ-0.1',True],),sfx=[('sub-hit','@အပြစ်မရှိ-0.1')])
sh('e24',72,'map',None,from_=[88,10,104,24],to=[40,-2,102,34],in_='whip',tone='cold',evidence='record',pins=[pin(YGN,'ရန်ကုန်',.3,'right'),pin((45.03,12.79),'အာဒန်','@အာဒန်မြို့-0.2','top',True)],route={'points':[list(YGN),[95,13],[88,8.5],[79,5],[68,8],[55,11.5],[45.03,12.79]],'at':2.2,'dur':2.8},text=T(['လော့ဒ်ကာဇန်','@လော့ဒ်ကာဇန်-0.1']),textPos='upper-left',sfx=[('whoosh',.1),('water',2.2,-3),('low-pulse','@အာဒန်မြို့-0.2')])

# --- the sentence, and how it changed
chapter('f01',73,None,4,'သေဒဏ်')
place('f02',74,None,'court','bench',**COLD,camera=C_WIDE,**REC,sequence='verdict',text=(['၁၈၈၈ နိုဝင်ဘာ ၂၁','@နိုဝင်ဘာလ-0.2'],))
place('f03',75,None,'court','box',**COLD,camera=C_BOX,**REC,sequence='verdict',text=(['အပြစ်ရှိတယ်','@အပြစ်ရှိ-0.1'],['သေဒဏ်','@သေဒဏ်-0.1',True]),sfx=[('sub-hit','@သေဒဏ်-0.1')])
place('f04',76,None,'hill-path','basket',**COLD,camera=H_BASKET,eventAt=-9,**REC,sequence='verdict',bed=TENSE,text=(['စောဖူးမာ · စောလေးမိုင်',.5],))
place('f05',77,None,'court','scales',**WARM,camera=C_JUDGE,eventAt=20,sequence='verdict',text=(['တရားမျှတမှု?','@တရားမျှတ-0.1',True],))
say('f06',78,None,['ဇာတ်လမ်းက',.2],['မပြီးသေးဘူး','@မပြီးသေး-0.1',True],hush=.3,sfx=[('sub-hit','@မပြီးသေး-0.1')])
place('f07',79,None,'records','three',**WARM,camera=R_THREE2,**REC,sequence='appeal',text=(['အယူခံ','@အယူခံ-0.1',True],),sfx=[('paper-slide',.1)])
place('f08',80,None,'lawbooks',None,**WARM,eventAt=1,**REC,sequence='appeal',text=(['လုပ်ထုံးလုပ်နည်း တရားဝင်ရဲ့လား?','@လုပ်ထုံး-0.2'],),sfx=[('book-slide',1)])
place('f09',81,None,'court','bench',**COLD,camera=C_LOW,**REC,sequence='appeal',text=(['တရားဝင်တယ်','@တရားဝင်-0.1',True],),sfx=[('low-pulse','@တရားဝင်-0.1')])
sh('f10',82,'map',None,from_=[90,12,102,24],to=[84,11,101,26.5],in_='whip',tone='cold',evidence='record',rivers=RIV,pins=[pin(YGN,'ရန်ကုန်',.4,'right'),pin((88.36,22.57),'ကာလကတ္တား',4.0,'left',True)],route={'points':[list(YGN),[94.6,15.4],[92,17.5],[89.5,20.5],[88.36,22.57]],'at':2.2,'dur':2},text=T(['၁၈၉၀ မတ်လ','@၁၈၉၀-0.1',True]),textPos='lower-left',sfx=[('whoosh',.1),('water',2.2,-3),('low-pulse',4.4)])
years('f11',[83,84],[0,.45],('၁၈၈၈','သေဒဏ်',.2,False),('၁၈၉၀','ဧပြီ · လျှော့ပေး',1.2,True))
place('f12',[83,84],[.45,1],'cell','bars',**COLD,**REC,sequence='life',text=(['တစ်သက်တစ်ကျွန်း','@တစ်သက်တစ်ကျွန်း-0.1',True],),sfx=[('cell-door',.3),('sub-hit','@တစ်သက်တစ်ကျွန်း-0.1',-3)])
place('f13',85,None,'cell','rope',**COLD,**REC,hush=.4,sequence='life',sfx=[('rope-strain',.2)])

# --- what nobody knows
place('g01',86,None,'cell','open',**COLD,eventAt=.6,sequence='life',text=(['သူ ဘယ်မှာ သေသလဲ?','@ဘယ်မှာ-0.1',True],),sfx=[('cell-door',.6)])
sh('g02',87,'document',None,kind='report',masthead='British Library · Untold Lives',date='2019',headline='The Ruby Mines Murders',quote='Craig Campbell',mark={'text':'Craig Campbell','at':'@ဝန်ထမ်း'},in_='cut',tone='cold',evidence='record',sfx=[('paper-slide',0),('marker','@ဝန်ထမ်း')])
say('g03',88,None,['မသိရသေးတဲ့သူ','@မသိရ-0.1'],['နောက်တစ်ယောက်','@နောက်တစ်ယောက်-0.1',True])
place('g04',89,None,'hill-path','flee',**COLD,sequence='son',bed=TENSE,sfx=[('earth-steps',.2),('breath',.5)])
place('g05',90,None,'deserted','hide',**COLD,camera=V_HIDE,sequence='son',bed=HIDE,text=(['သူ့နာမည်က ဘယ်သူလဲ?','@နာမည်-0.2',True],))
place('g06',91,None,'deserted','empty',**COLD,sequence='son')
place('g07',92,None,'records','shelves',**COLD,camera=R_HALL,sequence='son',text=(['အဖြေ မရှိဘူး','@အဖြေ-0.1',True],),sfx=[('low-pulse','@အဖြေ-0.1')])

# --- the camp today
place('h01',[93,94],[0,.34],'cantonment','night',**COLD,**REC,in_='dip',sequence='son',bed=[('wind',0),('night-insects',0,-5)])
photo('h02',[93,94],[.34,.6],'caravan-wide',(.45,.5),(1.0,1.08),credit=SOC)
place('h03',[93,94],[.6,1],'cantonment','gone',**COLD,**REC,sequence='gone',text=(['၁၉၀၀ ဝန်းကျင်',.3,True],))
scan('h04',95,[0,.34],'map-1923',[at(.8,.77,2.2),at(.785,.75,2.8)],[mark(.7565,.7335,.063,.0115,.6)],(['ယနေ့ · ရွာသာယာ','@ရွာသာယာ-0.2',True],),credit=MAP)
place('h05',95,[.34,.66],'hill-cemetery','today',**WARM,**REC,sequence='graves')
place('h06',95,[.66,1],'hill-cemetery','today',**WARM,camera=cam([-2.6,1,5],[-2,1,4.2],[.6,.9,-3]),**REC,sequence='graves',sfx=[('leaf',.5)])
place('h07',[96,97],None,'hill-cemetery','today',**COLD,camera=cam([2.4,.9,4.4],[1.8,.9,3.8],[-.8,.9,-3]),sequence='graves',text=(['စစ်သားတွေအတွက် အုတ်ဂူ ရှိတယ်','@စစ်သားတွေ-0.3'],))
place('h08',98,None,'hill-cemetery','basket',**WARM,camera=G_BASKET,sequence='graves',hush=.3,text=(['စောဖူးမာ · စောလေးမိုင်','@စောဖူးမာ-0.1',True],),sfx=[('bell-toll','@စောဖူးမာ-0.1',-6)])
say('h09',99,None,['ဘယ်သူက',.1],['အမှတ်ရနေမလဲ?','@အမှတ်ရ-0.2',True],hush=.3)

# --- the question
place('i01',100,None,'hill-path','empty',**WARM,in_='dip',sequence='ask')
place('i02',101,None,'court','scales',**COLD,camera=C_JUDGE,eventAt=2.4,sequence='ask',text=(['ဥပဒေအရ မှန်သလား?','@ဥပဒေအရ-0.1',True],),sfx=[('metal-chip',2.5)])
place('i03',102,None,'cantonment','parade',**COLD,sequence='ask',text=(['စစ်သားဖြစ်လို့ လွတ်သွားတာလား?','@ဗြိတိသျှစစ်သား-0.1',True],),sfx=[('march',0,-3)])
place('i04',103,None,'hill-field','evening',**WARM,sequence='ask',sfx=[('bell-toll',1.2,-6)])

save('bernardmyo-1888', title='ဘားနတ်မြို့ ၁၈၈၈ | လီဆူးသားအမိကို သတ်ခဲ့တဲ့ ဗြိတိသျှစစ်သား ဘာလို့ ကြိုးစင်မတက်ခဲ့ရတာလဲ',
     music=[('music-dread','a01','a13',0,0),('music-investigate','c01','b17',0,0),('music-dread','b18','b22',0,60),('music-theory','c02','c07',0,0),('music-dread','c08','c18',0,20),('music-theory','c19','c21',0,60),
            ('music-investigate','d01','d06',0,40),('music-theory','d07','d12',0,30),('music-dread','d13','d21',0,80),('music-theory','e01','e13',0,0),('music-dread','e14','e24',0,0),
            ('music-investigate','f01','f05',0,20),('music-dread','f06','f13',0,50),('music-theory','g01','g07',0,60),('music-reveal','h01','h09',0,0),('music-theory','i01','i04',0,20)])
