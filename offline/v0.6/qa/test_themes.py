#!/usr/bin/env python3
"""Offline test harness using in-memory DOM; browser blocks local URLs in this sandbox."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
import json, re, base64
BASE=Path(__file__).resolve().parent.parent
OUT=BASE/'qa'/'screenshots-themes';OUT.mkdir(parents=True,exist_ok=True)
images={('assets/'+p.name):f'data:image/{"svg+xml" if p.suffix==".svg" else p.suffix.lstrip(".")};base64,'+base64.b64encode(p.read_bytes()).decode() for p in (BASE/'assets').iterdir() if p.suffix in ['.webp','.svg','.png']}
def css_assets(raw):
 return re.sub(r'url\([\'\"]?(\.\./)?(assets/[^)\'\"]+)[\'\"]?\)',lambda m:'url("'+images[m.group(2)]+'")' if m.group(2) in images else m.group(0),raw)
styles=[css_assets((BASE/'app.css').read_text()),css_assets((BASE/'themes/themes.css').read_text())]
appjs=(BASE/'app.js').read_text().replace('src="${e(src)}"','src="${imageData[src]||e(src)}"')
appjs='const imageData='+json.dumps(images,separators=(',',':'))+';\n'+appjs
scripts=[(BASE/'themes/engine.js').read_text(),(BASE/'integration/contract.js').read_text(),(BASE/'integration/client.js').read_text(),appjs]
errs=[];results=[];paths=[]
def load(page,storage=None):
 page.set_content('<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1.0"><meta name="theme-color" content="#101a15"></head><body><div id="app"></div></body></html>')
 page.evaluate('''initial=>{Object.defineProperty(window,'localStorage',{configurable:true,value:{values:{...initial},getItem(k){return this.values[k]??null},setItem(k,v){this.values[k]=String(v)},removeItem(k){delete this.values[k]}}});window.fetch=()=>{throw new Error('Unexpected network request')};}''',storage or {})
 for script in scripts[:1]:page.add_script_tag(content=script)
 for style in styles:page.add_style_tag(content=style)
 for script in scripts[1:]:page.add_script_tag(content=script)
 return page.evaluate('({ ...localStorage.values })')
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 for width in [320,390,430]:
  context=browser.new_context(viewport={'width':width,'height':844},device_scale_factor=1,is_mobile=True,has_touch=True)
  page=context.new_page();page.on('pageerror',lambda e:errs.append(str(e)))
  load(page)
  page.locator('[data-age="yes"]').click()
  before=page.evaluate('JSON.stringify(db)'); assert before
  page.locator('[data-go="account"]').last.click()
  page.locator('[data-go="appearance"]').click()
  assert page.locator('[data-preview-theme]').count()==4
  assert page.evaluate('document.documentElement.dataset.cigarioTheme')=='earth'
  for theme in ['earth','leather-black','marble-white','tobacco-brown']:
   page.locator(f'[data-preview-theme="{theme}"]').click()
   assert page.evaluate('document.documentElement.dataset.cigarioTheme')==theme
   assert page.locator('[data-preview-theme][aria-checked="true"]').count()==1
   assert page.locator('[data-preview-theme][aria-checked="true"]').get_attribute('data-preview-theme')==theme
   assert page.evaluate('localStorage.getItem("cigario.appearance.theme.v1")') is None
   assert page.evaluate('JSON.stringify(db)')==before
   assert page.evaluate('document.documentElement.scrollWidth<=window.innerWidth'),(width,theme,page.evaluate('document.documentElement.scrollWidth'))
   if width==390:
    path=OUT/f'appearance_{theme}.png';page.screenshot(path=str(path),full_page=True);paths.append(path)
   fg=page.locator('.section-head').evaluate('el=>getComputedStyle(el).color')
   bg=page.locator('#app').evaluate('el=>getComputedStyle(el).backgroundImage')
   results.append((width,theme,fg,bg[:50]))
  page.locator('[data-preview-theme="marble-white"]').click()
  page.locator('[data-apply-theme]').click()
  assert page.evaluate('localStorage.getItem("cigario.appearance.theme.v1")')=='marble-white'
  assert page.evaluate('JSON.stringify(db)')==before
  saved=page.evaluate('({ ...localStorage.values })')
  page.close()
  page=context.new_page();page.on('pageerror',lambda e:errs.append(str(e)));load(page,saved)
  assert page.evaluate('document.documentElement.dataset.cigarioTheme')=='marble-white'
  page.locator('[data-go="search"]').first.click();assert page.locator('.result-card').count()>0
  page.locator('[data-detail="san-marco"]').first.click();assert page.locator('.cream-panel').is_visible()
  assert page.evaluate('document.documentElement.scrollWidth<=window.innerWidth')
  if width==390:
   path=OUT/'marble-detail.png';page.screenshot(path=str(path),full_page=True);paths.append(path)
  page.locator('[data-go="account"]').last.click();page.locator('[data-go="appearance"]').click()
  page.locator('[data-preview-theme="leather-black"]').click();page.locator('[data-cancel-theme]').click()
  assert page.evaluate('document.documentElement.dataset.cigarioTheme')=='marble-white'
  assert page.evaluate('localStorage.getItem("cigario.appearance.theme.v1")')=='marble-white'
  page.locator('[data-go="appearance"]').click();page.locator('[data-reset-theme]').click()
  assert page.evaluate('localStorage.getItem("cigario.appearance.theme.v1")')=='earth'
  assert page.evaluate('JSON.stringify(db)')==before
  # Every theme must work across all major app views; appearance may not mutate inventory.
  for variant in ['earth','leather-black','marble-white','tobacco-brown']:
   assert page.evaluate('(t)=>window.CigarioThemes.apply(t)',variant)
   for screen in ['home','search','detail','add','humidor','humidors','lot','edit','transfer','adjust','journal','scan','account','backup','readiness','appearance']:
    page.evaluate('(name)=>nav(name)',screen)
    assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'),(width,variant,screen)
    assert page.locator('#app').inner_text().strip(),(width,variant,screen)
    if width==390 and screen in ['home','humidor']:
     path=OUT/f'{screen}_{variant}.png';page.screenshot(path=str(path),full_page=True)
   page.evaluate('nav("home")')
  assert page.evaluate('JSON.stringify(db)')==before
  context.close()
 browser.close()
assert not errs,errs
print('PASS: 4 themes x 16 screens x 3 widths; preview/apply/restart/cancel/reset; inventory isolation; no overflow; 0 JS errors')
print(json.dumps(results,indent=2))
imgs=[]
for path in paths:
 img=Image.open(path).convert('RGB');img.thumbnail((390,860))
 panel=Image.new('RGB',(418,945),'#121a15');panel.paste(img,((418-img.width)//2,40))
 ImageDraw.Draw(panel).text((18,13),path.stem.replace('appearance_','').replace('_',' ').title(),fill='#f0dcb6')
 imgs.append(panel)
out=Image.new('RGB',(418*len(imgs),945),'#121a15')
for i,im in enumerate(imgs):out.paste(im,(418*i,0))
out.save(OUT/'theme-collection-preview.png',optimize=True)

# Side-by-side home screen screenshot comparison for stakeholders.
photos=[]
for theme in ['earth','leather-black','marble-white','tobacco-brown']:
 path=OUT/f'home_{theme}.png';img=Image.open(path).convert('RGB');img.thumbnail((390,860))
 panel=Image.new('RGB',(414,922),'#101714');panel.paste(img,((414-img.width)//2,40));ImageDraw.Draw(panel).text((17,13),theme.replace('-',' ').title(),fill='#e7c995');photos.append(panel)
combined=Image.new('RGB',(414*len(photos),922),'#101714')
for i,im in enumerate(photos):combined.paste(im,(414*i,0))
combined.save(OUT/'theme-home-comparison.png',optimize=True)
