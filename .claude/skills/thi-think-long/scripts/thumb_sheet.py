# thumb_sheet.py <slug>: the ideas large and at the size a phone shows them -> out/mystery/<slug>/thumbs.jpg
import sys,glob
from PIL import Image
fs=sorted(glob.glob(f'out/mystery/{sys.argv[1]}/thumbnail-?.png')); im=Image.new('RGB',(1290,len(fs)*550),'#181818')
for i,f in enumerate(fs): a=Image.open(f).convert('RGB'); im.paste(a.resize((960,540),3),(0,i*550)); im.paste(a.resize((246,138),3),(1000,i*550+200))
im.save(f'out/mystery/{sys.argv[1]}/thumbs.jpg',quality=92)
