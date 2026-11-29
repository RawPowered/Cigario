#!/usr/bin/env python3
"""Bounded first-paint smoke + screenshot; image URLs replaced with in-memory local assets."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
import base64,json,re,time
BASE=Path(__file__).resolve().parents[1]
OUT=BASE/'qa'/'screenshots-v07';OUT.mkdir(exist_ok=True)
assets={('assets/'+p.name):f'data:image/{"svg+xml" if p.suffix==".svg" else p.suffix.lstrip(".")};base64,'+base64.b64encode(p.read_bytes()).decode() for p in (BASE/'assets').iterdir() if p.suffix in ['.webp','.svg','.png']}
def as_css(s):return re.sub(r'url\([\'\"]?(?:\.\./)?(assets/[^)\'\"]+)[\'\"]?\)',lambda m:'url("'+assets[m.group(1)]+'")' if m.group(1) in assets else m.group(0),s)
css=[as_css((BASE/p).read_text()) for p in ['app.css','themes/themes.css','themes/atelier-effects.css']]
photo_data={k:v for k,v in assets.items() if 'hero-' in k or 'catalog-unavailable' in k}
js=(BASE/'app.js').read_text().replace('src="${e(src)}"','src="${imageData[src]||e(src)}"')
js='const imageData='+json.dumps(photo_data)+';\n'+js
errors=[];results=[]
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 ctx=browser.new_context(viewport={'width':430,'height':932},device_scale_factor=1,is_mobile=True,has_touch=True)
 page=ctx.new_page();page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content('<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#101a15"></head><body><div id="atelier-boot" class="atelier-boot"><div class="atelier-boot-inner"><img class="atelier-boot-logo" src="'+assets['assets/brand-mark.webp']+'"><span class="atelier-boot-wordmark">Cigario</span><span class="atelier-boot-caption">THE PRIVATE COLLECTION</span><span class="atelier-boot-rule"></span></div></div><div id="app"></div></body></html>')
 page.evaluate("""()=>{Object.defineProperty(window,'localStorage',{configurable:true,value:{values:{},getItem(k){return this.values[k]??null},setItem(k,v){this.values[k]=String(v)},removeItem(k){delete this.values[k]}}});window.fetch=()=>{throw Error('No network')};}""")
 page.add_script_tag(content=(BASE/'themes/engine.js').read_text())
 for st in css:page.add_style_tag(content=st)
 for p in ['integration/contract.js','integration/client.js']:page.add_script_tag(content=(BASE/p).read_text())
 page.add_script_tag(content=js)
 page.locator('#atelier-boot').wait_for(state='detached',timeout=6000)
 page.locator('[data-age="yes"]').click()
 before=page.evaluate('JSON.stringify(db)')
 for theme in ['earth','leather-black','marble-white','tobacco-brown']:
  print('Rendering',theme,flush=True)
  t=time.perf_counter();page.evaluate('t=>{window.CigarioThemes.preview(t);nav("home")}',theme)
  elapsed=1000*(time.perf_counter()-t)
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  assert page.evaluate('JSON.stringify(db)')==before
  if theme=='marble-white':
   for width,height in [(320,780),(390,844),(430,932)]:
    page.set_viewport_size({'width':width,'height':height})
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(width,theme)
   page.emulate_media(reduced_motion='reduce')
   page.evaluate('nav("search")')
   assert page.locator('.page').evaluate('node=>getComputedStyle(node).animationName')=='none'
   page.emulate_media(reduced_motion='no-preference')
   page.evaluate('nav("home")')
  page.wait_for_timeout(240)
  path=OUT/f'home-{theme}.png';page.screenshot(path=str(path),timeout=6000)
  results.append({'theme':theme,'navAndPreviewMs':round(elapsed,1),'screenshot':str(path)})
 print('Finishing',flush=True)
 ctx.close();browser.close()
assert not errors,errors
sheet=Image.new('RGB',(430*4,940),'#111a13');d=ImageDraw.Draw(sheet)
for i,t in enumerate(['earth','leather-black','marble-white','tobacco-brown']):
 im=Image.open(OUT/f'home-{t}.png').convert('RGB');im.thumbnail((405,880));sheet.paste(im,(430*i+12,41));d.text((i*430+17,14),t.replace('-',' ').upper(),fill='#e5ba7d')
sheet.save(OUT/'Cigario-Atelier-v07-4Themes.png',optimize=True)
(OUT/'smoke-results.json').write_text(json.dumps({'errors':errors,'results':results,'offline':True},indent=2))
print(json.dumps({'status':'PASS','count':len(results),'times':results},indent=2))
