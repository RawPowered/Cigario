#!/usr/bin/env python3
"""Original procedural material maps for Cigario 0.8.8, deterministic/offline.
No third-party photographs, assets, downloads or license dependencies.
Run with numpy and Pillow to regenerate 4 bundled WebP materials.
"""
import math
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

OUT=Path(__file__).resolve().parents[1]/'app/src/main/assets/web/assets'
OUT.mkdir(parents=True,exist_ok=True)
N=640
Y,X=np.mgrid[0:N,0:N]
R=np.random.default_rng(887)

def field(blur):
    noise=np.uint8(R.random((N,N))*255)
    a=np.asarray(Image.fromarray(noise,'L').filter(ImageFilter.GaussianBlur(blur)),dtype=np.float32)
    return (a-a.mean())/(a.std()+1e-4)

def save(name,arrays):
    a=np.uint8(np.clip(np.stack(arrays,-1),0,255))
    file=OUT/f'material-vault-{name}-v088.webp'
    Image.fromarray(a,'RGB').save(file,'WEBP',quality=87,method=6)
    print(name,file.stat().st_size)

s=field(35);fine=field(2);warp=field(18)
wood_wave=np.sin((X+warp*14)*.20)+.35*np.sin((X+warp*3)*.51)+.11*np.sin((X+warp)*1.4)
wood_body=wood_wave*14+fine*2+s*5
save('walnut',[93+wood_body,65+wood_body*.72,42+wood_body*.56])

large=field(41);medium=field(10);small=field(1)
texture=large*5+medium*3+small*.95
# Warm limestone with restrained mineral seams.
veins=np.maximum(0,np.sin((X+16*np.sin(Y/74)+medium*9)*.028+Y*.007))**19
save('stone',[191+texture-veins*22,176+texture*.87-veins*21,151+texture*.72-veins*19])

plaster=field(26)*5+field(4)*2+field(0)*1.2
save('plaster',[147+plaster,121+plaster*.9,92+plaster*.75])

leather=field(21)*5+field(2)*1.5
seams=np.minimum(np.abs(((X+Y)//1)%124-62),np.abs(((X-Y)//1)%124-62))
quilt=-np.exp(-((seams)/2.8)**2)*17
raised=np.sin(X/18)*np.sin(Y/18)*3
save('leather',[77+leather+quilt+raised,55+leather*.84+quilt*.8,40+leather*.73+quilt*.66])
