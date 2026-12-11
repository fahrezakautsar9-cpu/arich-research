"""Capture the real WebGL drawing buffer at 4K and compare equal-sized details."""
from pathlib import Path
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent
with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport={'width': 1600, 'height': 1080}, device_scale_factor=1)
    page.set_default_timeout(120000)
    page.goto('http://127.0.0.1:8771/', wait_until='networkidle')
    page.locator('#scene canvas').wait_for(state='visible')
    page.set_viewport_size({'width': 3840, 'height': 2160})
    page.add_style_tag(content='.office-header,.office-intro,.office-feedback,.research-index,#reset {display:none!important} .office-main {max-width:none;padding:0} .office-viewport {width:3840px;height:2160px;aspect-ratio:auto}')
    page.evaluate('window.dispatchEvent(new Event("resize"))')
    canvas = page.locator('#scene canvas')
    dimensions = canvas.evaluate('(c) => [c.width,c.height]')
    assert dimensions == [3840,2160], dimensions
    canvas.screenshot(path=str(root / 'public/browser-3d-4k.png'), timeout=120000)
    assert Image.open(root / 'public/browser-3d-4k.png').size == (3840,2160)
    # Hold the study request while the physical drawer finishes opening.
    pending=[]
    page.route('**/studi/karhutla-pulse/',lambda route:pending.append(route))
    page.set_viewport_size({'width':1600,'height':1000})
    page.add_style_tag(content='.office-viewport {width:1600px;height:900px}')
    page.evaluate('window.dispatchEvent(new Event("resize"))')
    page.get_by_role('button',name='Buka laci KarhutlaPulse',exact=True).click()
    page.wait_for_function("document.querySelector('#scene').dataset.openSlug === 'karhutla-pulse'")
    canvas.screenshot(path=str(root / 'public/office-drawer-open.png'),timeout=120000)
    assert len(pending)==1
    pending[0].continue_()
    page.locator('#reader').wait_for(state='visible')
    browser.close()

bounds = (960,1260,2320,1880)
with Image.open(root / 'public/office-corner-4k.png') as reference, Image.open(root / 'public/browser-3d-4k.png') as live:
    comparison = Image.new('RGB', (2720,660), '#eeece5')
    comparison.paste(reference.crop(bounds), (0,40))
    comparison.paste(live.crop(bounds), (1360,40))
    draw = ImageDraw.Draw(comparison)
    draw.text((15,14), 'BLENDER 4K / 100% PIXELS', fill='#242722')
    draw.text((1375,14), 'WEBGL 4K / 100% PIXELS', fill='#242722')
    comparison.save(root / 'public/detail-comparison.jpg', quality=96, subsampling=0)
print('PASS: actual WebGL drawing buffer is 3840x2160; equal-pixel comparison captured')
