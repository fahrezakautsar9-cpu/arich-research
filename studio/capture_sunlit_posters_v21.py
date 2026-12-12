"""Publish matched native-4K stills from the final live office camera."""
from datetime import datetime,timedelta,timezone
from pathlib import Path
import shutil
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parent
OUT=ROOT.parents[2]/'review-video-4k'
PUBLIC=ROOT/'public'
DIST=ROOT.parent/'dist/studio'
BACKUP=OUT/'poster-before-v21'
BACKUP.mkdir(exist_ok=True)
with sync_playwright() as p:
    browser=p.chromium.launch(channel='msedge',headless=True,args=['--enable-unsafe-swiftshader'])
    for hour,stem in [(12,'office-corner'),(20,'office-corner-night')]:
        page=browser.new_page(viewport={'width':1920,'height':1080},device_scale_factor=2,timezone_id='Asia/Jakarta')
        errors=[];page.on('pageerror',lambda error:errors.append(str(error)))
        page.add_init_script("sessionStorage.setItem('arich-entered','1')")
        page.clock.install(time=datetime(2026,12,12,hour,tzinfo=timezone(timedelta(hours=7))))
        page.goto('http://127.0.0.1:8771/?v=21',wait_until='networkidle')
        page.wait_for_function("!document.querySelector('#scene').hidden && document.querySelector('#scene').dataset.gardenLoaded==='true'",timeout=90000)
        expected='1' if hour==20 else '0'
        page.wait_for_function("expected=>document.querySelector('#scene').dataset.nightMixApplied===expected",arg=expected)
        page.add_style_tag(content="#room-map,.room-menu,#close-drawer,#drawer-intro,#status,#desk-controls,.drawer-target,.file-target,.phone-target{visibility:hidden!important}")
        page.mouse.move(0,0);page.wait_for_timeout(300)
        file=OUT/(stem+'-v21-native4k.png');page.screenshot(path=str(file))
        assert Image.open(file).size==(3840,2160)
        assert not errors,errors
        for name in [stem+'-4k.png',stem+'-preview.webp',stem+'-display.webp']:
            original=PUBLIC/name
            if original.exists() and not (BACKUP/name).exists():shutil.copy2(original,BACKUP/name)
        for target in [PUBLIC,DIST]:
            shutil.copy2(file,target/(stem+'-4k.png'))
            image=Image.open(file).convert('RGB')
            image.save(target/(stem+'-display.webp'),quality=94,method=6)
            image.resize((1920,1080),Image.Resampling.LANCZOS).save(target/(stem+'-preview.webp'),quality=93,method=6)
        print('Matched poster',stem,Image.open(file).size,flush=True)
        page.close()
    browser.close()
