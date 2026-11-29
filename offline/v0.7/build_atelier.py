from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
import numpy as np, random, json, re
base=Path(__file__).parent
assets=base/'assets';assets.mkdir(exist_ok=True)
source=base/'design'/'icon-original.png'
if not source.is_file(): source=assets/'app-icon.png' # Optimized repository fallback
master=Image.open(source).convert('RGB')
for sz,name in [(512,'app-icon.png'),(192,'app-icon-192.png'),(180,'apple-touch-icon.png')]:
 im=master.resize((sz,sz),Image.Resampling.LANCZOS)
 im.save(assets/name,optimize=True)
# Android maskable icons must keep logo safely inside its adaptive crop.
mask=Image.new('RGB',(512,512),'#07180e')
mask.paste(master.resize((372,372),Image.Resampling.LANCZOS),(70,70))
mask.save(assets/'app-icon-maskable.png',optimize=True)
master.resize((256,256),Image.Resampling.LANCZOS).save(assets/'brand-mark.webp',format='WEBP',quality=83,method=6)
# Subtle material tiles stay behind content; no text/image color transforms.
rng=random.Random(78431)
settings=[('earth', (27,41,31)),('leather-black',(26,25,23)),('tobacco-brown',(68,42,29)),('marble-white',(242,239,230))]
for name,basecolor in settings:
 size=192
 im=Image.new('RGB',(size,size),basecolor)
 pix=im.load()
 for y in range(size):
  for x in range(size):
   speck=rng.gauss(0,2.8 if name=='marble-white' else 3.8)
   grain=1.1*np.sin((x+y*1.3)/4.0)+(0.55*np.sin(x/13.0))
   v=speck+grain
   pix[x,y]=tuple(max(0,min(255,round(ch+v))) for ch in basecolor)
 d=ImageDraw.Draw(im,'RGBA')
 if name=='marble-white':
  for j in range(8):
   x=rng.randrange(-30,230); pts=[]
   for y in range(-10,211,9):pts.append((x+int(6*np.sin(y*.045+j)+1.6*np.sin(y*.19+j)),y))
   d.line(pts,fill=(98,95,91,23 if j%2 else 15),width=1)
   if j%3==0:d.line([(x+4+int(6*np.sin(y*.045+j)),y) for y in range(-10,211,9)],fill=(174,145,93,21),width=1)
 else:
  for j in range(1800 if name!='earth' else 1100):
   x=rng.randrange(size);y=rng.randrange(size)
   lum=rng.randrange(8,25)
   d.ellipse((x,y,x+rng.choice([1,2,3]),y+rng.choice([1,2])),fill=(215,183,136,lum))
  for j in range(18):
   y=rng.randrange(0,size)
   d.line([(0,y),(size,y+int(rng.randrange(-7,7)))],fill=(255,222,160,5),width=1)
 im.save(assets/f'texture-{name}.webp',format='WEBP',quality=68,method=6)
# A tiny brushed-metal material for trims and selected states.
im=Image.new('RGB',(192,96),(175,136,82)); px=im.load()
for x in range(192):
 g=round(8*np.sin(x*.09)+5*np.sin(x*.71)+rng.uniform(-4,4))
 for y in range(96):px[x,y]=(max(0,min(255,176+g)),max(0,min(255,137+g)),max(0,min(255,83+g)))
im.save(assets/'texture-brushed-gold.webp','WEBP',quality=76,method=6)
print('Icon and texture assets:',[(p.name,p.stat().st_size) for p in assets.glob('*') if 'texture-' in p.name or 'icon' in p.name or 'brand' in p.name])
