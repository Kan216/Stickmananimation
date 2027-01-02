# The shot plan of Henzada's "murder zone", 1926.  python3 episodes/henzada-1926/plan.py  ->  shots.json
# Photographs are of Burmese village life about 1900 and are dated on screen. Nobody is shown killed: a shadow, a ring of people, a file.
import sys; sys.path.insert(0, '.claude/skills/thi-think-long/scripts')
from plan_kit import *

P = 'mystery/henzada-1926/'
FER, REP = 'ဓာတ်ပုံ Ferrars · ၁၉၀၀', 'မြန်မာပြည်ရဲ အစီရင်ခံစာ · ၁၉၂၀'
HZD, YGN = (95.46, 17.65), (96.16, 16.80)
RIV = [[[97.35,25.4],[97.2,24.8],[97.25,24.3],[96.85,24.22],[96.35,24.1],[96.1,23.75],[95.98,23.3],[96.0,22.75],[95.97,22.5],[95.98,22.3],[96.03,22.15],[96.047,22.05],[96.055,21.98],[96.03,21.91],[95.99,21.873],[95.93,21.862],[95.82,21.87],[95.65,21.85],[95.45,21.75],[95.25,21.55],[95.12,21.35],[94.95,21.15],[94.85,20.9],[94.83,20.5],[94.95,20.1],[95.1,19.6],[95.19,19.32],[95.22,19.1],[95.2,18.8],[95.25,18.5],[95.3,18.1],[95.52,17.7],[95.4,17.2],[95.0,16.6],[94.9,16.0]]]
def pin(p, label, at, side='right', hot=False): return {'lon': p[0], 'lat': p[1], 'label': label, 'at': at, 'side': side, **({'hot': True} if hot else {})}
BEDS = {'delta': [('birds', 0, -3)], 'hamlet': [('wind', 0, -4)], 'outpost': [('wind', 0, -4)], 'records': [('room', 0)], 'pwe': [('crowd', 0, -6)], 'court': [('court-room', 0)], 'cell': [('room', 0)], 'lawbooks': [('room', 0)]}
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
def photo(id, s, part, name, focus=(.5,.5), zoom=(1.02,1.14), credit=FER, text=None, sfx=(), **k):
    if text: k.update(text=T(*text), textPos=k.pop('textPos', 'upper-left'))
    sh(id, s, 'photo', part, src=P+name+'.jpg', credit=credit, mode=k.pop('mode','full'), focus=list(focus), zoom=list(zoom), in_=k.pop('in_','cut'), tone=k.pop('tone','warm'), sfx=[*(sfx or [('birds',0,-3)])], **k)
at = lambda x, y, wide: {'x': x, 'y': y, 'wide': wide}
mark = lambda x, y, w, h, at: {'x': x, 'y': y, 'w': w, 'h': h, 'at': at}
def scan(id, s, part, name, view, marks, text, credit=REP, tone='warm', **k):
    sh(id, s, 'document', part, scan=P+name+'.jpg', view=view, marks=marks, credit=credit, recreated=False, tone=tone, in_=k.pop('in_','cut'), evidence='record', text=T(*text), sfx=[('paper-slide', 0), *[('marker', m['at']) for m in marks[:1]]], **k)
WARM, COLD, REC, CLAIM = dict(tone='warm'), dict(tone='cold'), dict(evidence='record'), dict(evidence='claim')
NIGHT = [('night-insects', 0, -3)]

# cameras
C_WIDE = cam([2.6,1.9,9],[1.9,2,8],[-.2,2.1,-3])
C_JUDGE = cam([-1.6,1.9,4.6],[-1.2,2,3.4],[-.2,2.2,-4])
C_ATT = cam([-2.6,1.8,6],[-2.2,1.8,5.4],[1.6,3,-4])
C_ATT2 = cam([-3.4,1.5,7.2],[-2.8,1.6,6.2],[1.2,3.2,-4])
C_BOX = cam([3.4,1.6,5.4],[2.9,1.6,4.6],[.6,1.9,-4])
C_LOW = cam([.4,1,7],[.2,1.1,5.8],[-.2,2.6,-4])
R_FILE = cam([.9,2.6,2.6],[.6,2.3,2.1],[-.15,.2,0])
R_FILE2 = cam([-1.3,1.6,2.6],[-.9,1.5,2],[0,.15,0])
R_STAMP = cam([.9,2.6,2.6],[.6,2.3,2.1],[-.05,.3,.1])
R_STACK = cam([1.4,2,3.9],[1,1.8,3.2],[-.1,.6,-.3])
R_STACK2 = cam([-2,1.3,3.6],[-1.5,1.3,3],[0,.7,-.3])
R_HALL = cam([.9,1.2,4.6],[.6,1.3,1.4],[-.2,2.2,-12])
O_DESK = cam([1.9,1.8,2.9],[1.5,1.7,2.2],[-.1,1.3,-2.4])
O_DESK2 = cam([-1.9,1.5,2.4],[-1.5,1.5,1.7],[.5,1.3,-2.4])
O_CHAIR = cam([2.2,1.8,3.2],[1.9,1.7,2.7],[-.2,1.2,-1.8])
O_FAR = cam([4.6,1.4,7.4],[3.8,1.5,6],[-.4,2.6,-7])
H_LOW = cam([-1.6,.9,6.4],[-1,1,4.8],[.3,1.8,-10])
H_HIGH = cam([.3,3.6,8],[.2,3.1,6],[0,.9,-9])
H_RIGHT = cam([1.9,1.5,5.6],[1.5,1.5,4.2],[-.8,1.6,-9])
D_LOW = cam([-.4,1,5.2],[-.4,1.1,3.6],[.3,1.7,-16])
D_HIGH = cam([-6,4.6,9],[-4.6,4.1,6.6],[2,.9,-18])

# --- cold open
place('a01',0,[0,.45],'court','bench',**COLD,camera=C_WIDE,in_='dip',sequence='open',sfx=[('bell-toll',.4,-5)])
place('a02',0,[.45,1],'court','box',**COLD,camera=C_BOX,sequence='open',sfx=[('heart',.3)])
place('a03',1,[0,.42],'court','attack',**COLD,camera=C_ATT,eventAt=1.1,sequence='open',sfx=[('cell-door',1.0),('floor-steps',1.5),('sub-hit',2.1,-2)])
place('a04',1,[.42,.74],'outpost','desk',**WARM,camera=O_DESK,sequence='open',bed=[('room',0)],text=(['ကိုလိုနီ အရာရှိရဲ့ ရေးသားချက်','@ကိုလိုနီ-0.1'],),sfx=[('pen',.2)])
say('a05',1,[.74,1],['ခင်ဗျား',.1],['ယုံနိုင်ပါ့မလား?','@ယုံနိုင်-0.1',True],sfx=[('sub-hit','@ယုံနိုင်-0.1',-2)])
place('a06',2,None,'records','shelves',**WARM,camera=R_HALL,text=(['ရုပ်ရှင်ဇာတ်လမ်း မဟုတ်ဘူး','@ရုပ်ရှင်-0.1',True],))
sh('b01',3,'map',[0,.4],from_=[88,9,105,29],to=[93.4,15.6,98.4,19.6],in_='whip',tone='cold',evidence='record',rivers=RIV,pins=[pin(HZD,'ဟင်္သာတ',1.9,'left',True),pin(YGN,'ရန်ကုန်',1.1,'right')],sfx=[('whoosh',.1),('low-pulse',1.9)])
say('b02',3,[.4,.7],['ဟင်္သာတရဲ့',.1],['"လူသတ်ဇုန်"','@လူသတ်ဇုန်-0.1',True],hush=.3,sfx=[('sub-hit','@လူသတ်ဇုန်-0.1')])
photo('b03',3,[.7,1],'dry-village',(.42,.6),(1.05,1.18))
place('b04',4,[0,.5],'records','stack',**COLD,camera=R_STACK,rise=[0,1],**REC,text=(['လူသတ်မှု ၅၀ ကျော်','@၅၀-0.2',True],),sfx=[('card-place',.5),('card-place',1.2),('card-place',1.9)],sequence='files')
place('b05',4,[.5,1],'delta','gang',**COLD,bed=NIGHT,sfx=[('dogs-far',.5,-2)],sequence='files')
place('b06',5,None,'records','stamp',**COLD,camera=R_STAMP,eventAt='@တရားခံမပေါ်သေး',**REC,hush=.3,sfx=[('seal','@တရားခံမပေါ်သေး'),('sub-hit','@တရားခံမပေါ်သေး',-3)],sequence='files')
say('b07',6,None,['တကယ့်',.1],['လျှို့ဝှက်ချက်က...','@လျှို့ဝှက်-0.1',True],sfx=[('tick',.1)])
place('b08',7,None,'hamlet','police',**COLD,camera=H_RIGHT,**REC,text=(['ရဲတွေ သိနေခဲ့တယ်','@တကယ်သိ-0.3',True],),sfx=[('earth-steps',.3)])
say('b09',8,None,['သိနေလျက်နဲ့',.1],['ဘာကြောင့်လဲ?','@ဘာကြောင့်-0.1',True],hush=.3,sfx=[('sub-hit','@ဘာကြောင့်-0.1')])
sh('c01',9,'clip',[0,.64],src=P+'title-sting.mp4',natural=True,credit=' ',in_='dip',hush=.5,sfx=[('whoosh',1.2),('bell-toll',1.6)])

# --- the delta in the 1920s
photo('c02',9,[.64,1],'river-front',(.4,.66),(1.02,1.12),in_='dip',text=(['၁၉၂၀ ပြည့်လွန်နှစ်များ',.2],),sfx=[('water',0,-2)])
scan('c03',10,[0,.36],'map-1923',[at(.5,.45,.72),at(.58,.55,1.25)],[],(['ဟင်္သာတခရိုင်',1.2,True],),credit='ဟင်္သာတခရိုင်မြေပုံ · ၁၉၂၃')
photo('c04',10,[.36,.68],'reapers',(.5,.68),(1.04,1.2),text=(['စပါး','@စပါး-0.1',True],),evidence='record')
photo('c05',10,[.68,1],'harvest',(.5,.5),(1.0,1.06))
place('c06',11,None,'delta','field',**WARM,sequence='delta')
place('c07',12,[0,.52],'delta','gang',**COLD,bed=NIGHT,sequence='delta',camera=D_LOW,sfx=[('dogs-far',.4,-2)])
place('c08',12,[.52,1],'hamlet','ring',**COLD,sequence='delta',sfx=[('low-pulse',.2)])
sh('c09',13,'map',[0,.46],from_=[84,6,110,31],to=[88,9,105,29],in_='whip',tone='cold',evidence='record',rivers=RIV,pins=[pin(HZD,'ဟင်္သာတ',2.2,'left')],text=T(['၁၉၂၄ – ၁၉၂၅',.3,True]),textPos='upper-left',sfx=[('whoosh',.1)])
num('c10',13,[.46,.78],1937,'မှု','မြန်မာတစ်ပြည်လုံးက လူသတ်မှု · ၂ နှစ်',**REC)
place('c11',13,[.78,1],'records','shelves',**WARM,**REC)
say('c12',14,None,['တစ်နှစ်ကို',.1],['အမှု တစ်ထောင်နီးပါး','@တစ်ထောင်-0.3',True],**REC)
photo('c13',15,[0,.34],'approach',(.55,.5),(1.03,1.16),sfx=[('water',0,-4)])
scan('c14',15,[.34,.66],'report-p14',[at(.45,.74,1.3),at(.46,.80,1.5)],[mark(.53,.797,.243,.018,.5),mark(.138,.812,.43,.018,1.1)],(['၁၉၂၀ မှာကတည်းက',.2],['လူသတ်မှု အများဆုံး ခရိုင်',1.0,True]))
say('c15',15,[.66,1],['ဟင်္သာတ လူသတ်ဇုန်',.15,True],['MURDER ZONE','@Murder-0.1'],hush=.3,sfx=[('sub-hit',.15)])

# --- the secret file
chapter('d01',16,[0,.27],1,'လျှို့ဝှက် ဖိုင်တွဲ')
place('d02',16,[.27,.5],'outpost','day',**WARM,**REC,sequence='file',text=(['၁၉၂၆ စက်တင်ဘာ',.2],),sfx=[('earth-steps',.4)])
place('d03',16,[.5,.72],'outpost','desk',**WARM,camera=O_DESK2,**REC,sequence='file',bed=[('room',0)],sfx=[('pen',.3)])
place('d04',16,[.72,1],'records','file',**WARM,camera=R_FILE,**REC,sequence='file',text=(['"ဟင်္သာတခရိုင် လူသတ်ဇုန်သမိုင်း"',.3,True],),sfx=[('paper-slide',.1)])
place('d05',17,[0,.34],'records','shelves',**WARM,**REC,sequence='file',text=(['မြန်မာအမျိုးသား မော်ကွန်းတိုက်','@မော်ကွန်း-0.6'],))
place('d06',17,[.34,.66],'records','stack',**WARM,camera=R_STACK2,rise=[.2,1],**REC,sequence='file',sfx=[('card-place',.4),('card-place',1.2),('card-place',2)])
place('d07',17,[.66,1],'delta','gang',**COLD,camera=D_HIGH,bed=NIGHT,sequence='file',text=(['လက်နက်ကိုင် ဓားပြဂိုဏ်းများ',.3],),sfx=[('dogs-far',.8,-3)])
say('d08',18,None,['တကယ့်ပဟေဠိက',.2],['အဲ့ဒီမှာ စတာပဲ',1.3,True],hush=.4,sfx=[('low-pulse',1.3)])
scan('e01',19,[0,.45],'report-p6',[at(.42,.55,1.25),at(.45,.62,1.5)],[mark(.318,.6085,.432,.019,1.2)],(['၁၉၂၀ အစီရင်ခံစာ',.2],['၄ မှုမှာ ၃ မှု တရားခံမပေါ်',1.2,True]))
place('e02',19,[.45,1],'records','stamp',**COLD,camera=R_STAMP,eventAt='@Undetected',**REC,text=(['တရားခံ မပေါ်သေး','@တရားခံ-0.1',True],),sfx=[('seal','@Undetected'),('sub-hit','@Undetected',-3)])
place('e03',20,[0,.55],'outpost','desk',**COLD,camera=O_DESK,bed=[('room',0)],**REC,sfx=[('page',.5),('page',2)])
say('e04',20,[.55,1],['ထူးဆန်းတဲ့',.1],['အမှန်တရား တစ်ခု',.8,True])
board('e05',21,None,[card('a',.27,'ရဲ','အတွင်းရေး မှတ်ချက်',.1,w=640),card('b',.73,'လူသတ်သမား','ဘယ်သူလဲ ဆိုတာ သိနေတယ်','@ဘယ်သူ-0.1',w=700,hot=True)],[('a','b','@သိနေ-0.2')],zoom=.86,**REC)
place('e06',22,None,'court','bench',**COLD,camera=C_JUDGE,text=(['တရားရုံးမှာ အပြစ်ပေးဖို့...','@တရားရုံး-0.1'],),sequence='silent')
place('e07',23,None,'outpost','chair',**COLD,camera=O_CHAIR,eventAt=-9,bed=[('room',0)],**REC,text=(['သက်သေ မရှိဘူး','@သက်သေ-0.1',True],),sfx=[('low-pulse','@သက်သေ-0.1')],sequence='silent')

# --- the silent village
place('e08',24,None,'hamlet','empty',**WARM,text=(['စဉ်းစားကြည့်ပါဦး...',.1],),sequence='silent',sfx=[('tick',.1)])
place('e09',25,[0,.46],'hamlet','ring',**WARM,camera=H_LOW,sequence='silent',sfx=[('crowd',0,-6),('muffled-thud',.4,-3)])
place('e10',25,[.46,1],'hamlet','police',**COLD,sequence='silent',text=(['တစ်ရွာလုံး နှုတ်ဆိတ်နေတယ်','@နှုတ်ဆိတ်-0.3',True],),sfx=[('earth-steps',.2)])
scan('e11',26,[0,.3],'report-p8',[at(.46,.86,1.3),at(.46,.895,1.5)],[mark(.25,.8965,.532,.0125,.5),mark(.14,.907,.272,.0125,1.1)],(['၁၉၂၀ အစီရင်ခံစာ',.2],['ရွာသားတွေ ဖုံးထားတယ်',.5,True],))
board('e12',26,[.3,1],[card('a',.27,'သက်သေဖျောက်ဖျက်မှု','ဖုံးကွယ်ထားတယ်',.1,y=.3,w=760),card('b',.73,'အမှုမတိုင်ရဲမှု','လက်တုံ့ပြန်ခံရမှာ ကြောက်လို့','@အမှုမတိုင်-0.3',y=.3,w=760),card('c',.5,'လာဘ်ထိုးမှု','ငွေပေးပြီး ပိတ်တယ်','@သက်သေတွေကို-0.1',y=.62,w=760,hot=True)],zoom=.8,**REC)

# --- the article
say('f01',27,[0,.36],['ဘယ်လောက်အထိ',.3],['ဆိုးရွားခဲ့သလဲ?','@ဆိုးရွား-0.1',True])
sh('f02',27,'document',[.36,1],kind='report',masthead='Contemporary Review',date='1939',headline="Cleaning up Burma's Murder Zone",quote='F. Bigg-Wither',mark={'text':'Bigg-Wither','at':'@ဘစ်ဂ်ဝစ်သာ'},in_='cut',evidence='record',sfx=[('paper-slide',0),('marker','@ဘစ်ဂ်ဝစ်သာ')])
place('f03',28,None,'delta','wide',**COLD,camera=D_HIGH,text=(['ဘယ်နေရာ? ဘယ်နှစ်?',.2,True],))
years('f04',29,None,('၁၉၂၆','လူသတ်ဇုန် ဖိုင်တွဲ',.2,False),('၁၉၃၉','ဆောင်းပါး',1.0,False),('၁၉၄၀','ရဲအစီရင်ခံစာ · ဟင်္သာတ','@၁၉၄၀-0.1',True))
place('f05',30,None,'court','bench',**COLD,camera=C_LOW,**CLAIM,hush=.5,sequence='trial',sfx=[('clock',0)])
place('f06',31,None,'court','box',**COLD,camera=C_BOX,**CLAIM,sequence='trial',sfx=[('breath',1)])
place('f07',32,[0,.36],'court','box',**COLD,camera=C_JUDGE,**CLAIM,sequence='trial',sfx=[('heart',.2)])
place('f08',32,[.36,1],'court','attack',**COLD,camera=C_ATT2,eventAt=1.3,**CLAIM,sequence='trial',sfx=[('cell-door',1.2),('floor-steps',1.7),('sub-hit','@သတ်ပစ်',-1)])
say('f09',33,None,['တရားရုံးခန်းထဲမှာတောင်',.1],['မလုံခြုံတော့ဘူး','@လုံခြုံ-0.1',True],hush=.3)
photo('f10',34,[0,.42],'farmhouse',(.62,.5),(1.03,1.16),text=(['သာမန် လယ်သမား','@သာမန်-0.1'],),**{'tone':'warm'})
place('f11',34,[.42,1],'outpost','dare',**COLD,eventAt=2.6,bed=NIGHT,text=(['သက်သေ လိုက်ပေးရဲမလား?','@သက်သေ-0.1',True],),textPos='lower-left',sfx=[('earth-steps',.2)],sequence='fear')

# --- fear
place('g01',35,None,'delta','walk',**COLD,bed=NIGHT,sequence='fear',text=(['ကျေးရွာသူကြီး','@ကျေးရွာ-0.1'],),sfx=[('earth-steps',.3)])
place('g02',36,[0,.45],'hamlet','porch',**COLD,bed=NIGHT,sequence='fear',sfx=[('breath',.5)])
place('g03',36,[.45,1],'hamlet','torches',**COLD,bed=[('fire',0,-4)],sequence='fear',sfx=[('dogs-far',.1)])
place('g04',37,[0,.45],'hamlet','shut',**COLD,bed=NIGHT,eventAt=.4,sequence='fear',sfx=[('lamp-out',.5),('lamp-out',1.3),('lamp-out',2.1)])
say('g05',37,[.45,1],['အသက်ရှင်ဖို့',.2],['တစ်ခုတည်းသော နည်းလမ်း','@တစ်ခုတည်း-0.1',True])
place('g06',38,None,'court','witness',**COLD,eventAt=2.2,**REC,text=(['ထွက်ဆိုချက်ကို ပြန်ရုပ်သိမ်း','@ပြန်ရုပ်-0.4',True],),sfx=[('floor-steps',2.6)])
photo('g07',[39,40],[0,.32],'dogs',(.5,.6),(1.0,1.06),text=(['၁၉၂၂ · ဟင်္သာတ','@၁၉၂၂-0.2',True],),sfx=[('dogs-far',.4,-2)])
place('g08',[39,40],[.32,.64],'hamlet','ring',**COLD,camera=H_HIGH,**REC,sequence='hide',sfx=[('low-pulse',.2)])
place('g09',[39,40],[.64,1],'outpost','desk',**COLD,camera=O_DESK2,**REC,bed=[('room',0)],sequence='hide',text=(['သက်သေကို ဖုံးကွယ်ထားတယ်',.3,True],),sfx=[('pen',.3)])
board('g10',41,None,[card('a',.27,'ရဲစခန်းမှာ','သက်သေ ထွက်ဆိုတယ်',.1,w=700),card('b',.73,'တရားရုံးမှာ','ပြောင်းလဲသွားတယ်','@တရားရုံး-0.1',w=700,hot=True)],[('a','b','@တရားရုံး+0.3')],zoom=.86,**REC)

# --- 1940
years('h01',42,None,('၁၉၂၂','သက်သေဖျောက်မှု',.2,False),('၁၉၂၆','လူသတ်ဇုန် ဖိုင်တွဲ',.8,False),('၁၉၄၀','ထပ်ဖြစ်ပြန်တယ်',2.6,True))
place('h02',43,[0,.5],'pwe','show',**WARM,**REC,sequence='pwe',text=(['၁၉၄၀ · ရွာပွဲခင်း','@၁၉၄၀-0.1'],),sfx=[('cloth',.3)])
place('h03',43,[.5,1],'pwe','dark',**COLD,eventAt=.7,**REC,sequence='pwe',sfx=[('lamp-out',.7),('sub-hit',.8)])
place('h04',44,[0,.42],'pwe','after',**COLD,bed=[('wind',0)],sequence='pwe')
place('h05',44,[.42,1],'outpost','night',**COLD,bed=NIGHT,**REC,sequence='pwe',text=(['နောက်ထပ် အစီရင်ခံစာတစ်ခု',.3],))

# --- why nobody trusted the courts
chapter('i01',[45,46],[0,.36],2,'ဘာကြောင့် အားမကိုးသလဲ')
place('i02',[45,46],[.36,1],'outpost','dare',**COLD,camera=O_FAR,eventAt=3,bed=NIGHT,sfx=[('earth-steps',.2)])
place('i03',47,[0,.3],'outpost','desk',**WARM,camera=O_DESK,bed=[('room',0)],text=(['ဗြိတိသျှ အရာရှိတွေရဲ့ အမြင်',.3],),sfx=[('pen',.3)])
scan('i04',47,[.3,.72],'report-p8',[at(.46,.77,1.3),at(.46,.815,1.5)],[mark(.358,.8055,.424,.0125,.7),mark(.14,.816,.418,.0125,1.5)],(['"short-sighted selfishness"',.7],['အမြော်အမြင်မဲ့ အတ္တစိတ်',1.5,True]),tone='cold')
photo('i05',47,[.72,1],'dry-village',(.35,.62),(1.1,1.24))
place('i06',48,[0,.45],'lawbooks',None,**WARM,eventAt=1.4,sfx=[('book-slide',1.4)])
sh('i07',48,'document',[.45,1],kind='report',masthead='Journal of Imperial and Commonwealth History',date='2022',headline='Bringing Murderers to Justice in Late Colonial Burma',quote='Ian Brown',mark={'text':'Ian Brown','at':'@အီယန်ဘရောင်း'},in_='cut',evidence='record',sfx=[('paper-slide',0),('marker','@အီယန်ဘရောင်း')])
photo('i08',49,None,'causeway',(.6,.45),(1.03,1.18),evidence='record',text=(['ခိုင်လုံတဲ့ အကြောင်းပြချက်','@ခိုင်လုံ-0.1',True],))

# --- the numbers
place('j01',50,None,'records','stack',**COLD,camera=R_STACK,rise=[.4,1],**REC,sfx=[('card-place',.3),('card-place',1)])
num('j02',51,None,1937,'မှု','လူသတ်မှု · ၁၉၂၄ – ၁၉၂၅',**REC)
num('j03',52,None,21,'%','အပြစ်ရှိကြောင်း ဆုံးဖြတ်နိုင်တာ ၄၁၁ မှု','warm',**REC)
place('j04',53,None,'cell','rope',**COLD,**REC,hush=.3,text=(['ကြိုးပေးခံရသူ ၁၅၅ ဦး','@၁၅၅-0.3',True],),sfx=[('rope-strain',.2)])
say('j05',54,None,['အမှု ၁၀၀ မှာ','@၁၀၀-0.2'],['ကြိုးစင်တက်ရသူ ၈ ယောက်','@၈-0.5',True],**REC)
place('j06',55,None,'court','scales',**COLD,eventAt=1.6,**REC,text=(['၅ မှုမှာ ၄ မှုလောက်','@၄-0.5',True],['အပြစ်မပေးနိုင်ခဲ့ဘူး','@အပြစ်-0.1'],),sfx=[('metal-chip',1.7)],sequence='you')

# --- you, the villager
place('k01',[56,57],None,'hamlet','day',**WARM,camera=H_RIGHT,sequence='you',text=(['ခင်ဗျားသာ ရွာသား ဖြစ်နေရင်...','@ခင်ဗျားသာ-0.1',True],),sfx=[('tick',.1)])
place('k02',58,None,'outpost','dare',**COLD,eventAt=2.9,bed=NIGHT,sequence='you',sfx=[('earth-steps',.2)])
place('k03',59,[0,.5],'hamlet','torches',**COLD,camera=H_LOW,bed=[('fire',0,-4)],sequence='you',sfx=[('dogs-far',.3)])
say('k04',59,[.5,1],['ဒီစနစ်ကို',.1],['ယုံကြည်ရဲပါ့မလား?','@ယုံကြည်-0.1',True],hush=.3,sfx=[('sub-hit','@ယုံကြည်-0.1')])
place('k05',60,None,'delta','birds',**COLD,eventAt=1,text=(['ကြောက်စရာ သံသရာ','@သံသရာ-0.3',True],),sfx=[('cloth',1)],sequence='cycle')
place('k06',61,None,'court','bench',**COLD,camera=C_WIDE,sfx=[('low-pulse',.2)],sequence='cycle')
place('k07',62,[0,.42],'outpost','night',**COLD,camera=O_FAR,bed=NIGHT,sequence='cycle')
say('k08',62,[.42,1],['ကိုယ်တိုင် လက်စားချေခြင်း',.2,True],['Self-help justice','@Self-0.1'],**REC)
place('k09',63,None,'hamlet','feud',**COLD,bed=[('fire',0,-4)],sfx=[('heart',.3)])
board('k10',64,[0,.5],[card('a',.24,'သတ်တယ်','မိသားစုဝင် ဆုံးရှုံး',.1,y=.3,w=600),card('b',.76,'လက်စားချေတယ်','ကိုယ်တိုင် ပြန်သတ်',.9,y=.3,w=600),card('c',.5,'ပြန်သတ်တယ်','ဂိုဏ်းက လက်တုံ့ပြန်',1.7,y=.62,w=600,hot=True)],[('a','b',1.1),('b','c',1.9),('c','a',2.6)],zoom=.8,**CLAIM)
place('k11',64,[.5,1],'hamlet','ring',**COLD,camera=H_HIGH,**CLAIM,text=(['လူသတ်ဇုန်','@လူသတ်ဇုန်-0.1',True],),sfx=[('sub-hit','@လူသတ်ဇုန်-0.1',-3)],sequence='names')

# --- the names in the file
place('l01',65,[0,.3],'records','pull',**WARM,eventAt=1.4,**REC,sequence='names',sfx=[('book-slide',1.4)])
place('l02',65,[.3,.52],'records','file',**WARM,camera=R_FILE2,**REC,sequence='names',text=(['နာမည်တွေ ဒီထဲမှာပဲ',.3,True],))
place('l03',65,[.52,.76],'records','shelves',**COLD,camera=R_HALL,**REC,sequence='names')
place('l04',65,[.76,1],'records','back',**COLD,eventAt=.9,**REC,sequence='names',text=(['နှစ်ပေါင်း ၁၀၀',.2,True],),sfx=[('book-slide',1.2),('muffled-thud',2.1)])
photo('l05',66,[0,.52],'clouds',(.5,.6),(1.02,1.14),in_='dip',sfx=[('wind',0)])
place('l06',66,[.52,1],'records','file',**WARM,camera=R_FILE,sequence='last')
place('l07',67,None,'court','bench',**COLD,camera=C_LOW,text=(['ဥပဒေက မကာကွယ်နိုင်တဲ့အခါ...',.5],),sequence='last')
place('l08',68,[0,.42],'hamlet','shut',**COLD,bed=NIGHT,eventAt=.2,sequence='last',text=(['သက်သေတွေ နှုတ်ဆိတ်သွားတယ်',.2,True],),sfx=[('lamp-out',.3),('lamp-out',1.1)])
place('l09',68,[.42,1],'court','attack',**COLD,camera=C_ATT2,eventAt=.9,sequence='last',sfx=[('cell-door',.8),('sub-hit',1.8,-3)])

# --- the question
place('m01',69,None,'delta','field',**WARM,in_='dip',sequence='last')
say('m02',70,[0,.5],['တရားခံတွေ','@တရားခံ-0.1'],['ဘာကြောင့် လွတ်သွားသလဲ?',1.7,True])
place('m03',70,[.5,1],'hamlet','police',**COLD,camera=H_RIGHT,text=(['ရွာသားတွေကြောင့်လား?',.3,True],),sequence='ask')
place('m04',71,None,'outpost','night',**COLD,bed=NIGHT,text=(['အစိုးရကြောင့်လား?','@အစိုးရ-0.1',True],),sequence='ask')
place('m05',72,None,'delta','birds',**WARM,eventAt=.6,sfx=[('bell-toll',1.2,-6)],sequence='ask')

save('henzada-1926', title='ဟင်္သာတ "လူသတ်ဇုန်" ၁၉၂၆ - ရဲက လူသတ်သမားကို သိရက်နဲ့ ဘာကြောင့် အပြစ်မပေးနိုင်ခဲ့တာလဲ',
     music=[('music-dread','a01','b09',0,0),('music-investigate','c01','c05',0,0),('music-dread','c06','c15',0,40),('music-investigate','d01','d08',0,30),
            ('music-theory','e01','e07',0,0),('music-dread','e08','e12',0,70),('music-theory','f01','f04',0,30),('music-dread','f05','f11',0,20),('music-dread','g01','g10',0,60),
            ('music-investigate','h01','h05',0,0),('music-theory','i01','i08',0,20),('music-investigate','j01','j06',0,50),('music-dread','k01','k11',0,0),
            ('music-reveal','l01','l09',0,0),('music-theory','m01','m05',0,0)])
