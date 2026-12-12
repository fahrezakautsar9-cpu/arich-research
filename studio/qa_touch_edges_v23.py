from pathlib import Path
import json
exec((Path(__file__).parent/'qa_touch_v23.py').read_text().split('with sync_playwright() as p:')[0])
with sync_playwright() as p:
    b=p.chromium.launch(channel='msedge',headless=True,args=['--enable-unsafe-swiftshader'])
    c=b.new_context(viewport={'width':844,'height':390},is_mobile=True,has_touch=True)
    page=c.new_page();page.on('pageerror',lambda e:print('PAGE ERROR',str(e),flush=True));page.goto('http://127.0.0.1:8771/?v=22',wait_until='networkidle')
    page.wait_for_function("document.querySelector('#scene canvas') && !document.querySelector('#scene').hidden",timeout=90000)
    page.wait_for_timeout(2000)
    before=page.locator('#scene canvas').screenshot()
    swipe(page,(180,65),(460,100));page.wait_for_timeout(500)
    after=page.locator('#scene canvas').screenshot()
    assert before!=after,'Landscape camera did not change'
    c.close()
    c=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    page=c.new_page();page.on('pageerror',lambda e:print('PAGE ERROR',str(e),flush=True));page.goto('http://127.0.0.1:8771/?v=22',wait_until='networkidle')
    page.wait_for_function("document.querySelector('#scene canvas') && !document.querySelector('#scene').hidden",timeout=90000)
    page.wait_for_timeout(1500)
    page.locator('[data-project-drawer="salifort-motors"]').tap();page.wait_for_function("!document.querySelector('#close-drawer').hidden",timeout=90000);idle(page)
    page.locator('#close-drawer').tap();idle(page)
    assert page.locator('#close-drawer').get_attribute('aria-pressed')=='false'
    page.locator('[data-project-file="body-performance"]').tap()
    page.wait_for_function("!document.querySelector('#reader').hidden",timeout=90000);idle(page)
    c.close();b.close()
result=dict(landscapeCameraMoves=True,handleTapReleasesLock=True,mapStillOpensAfterHandleTap=True)
(OUT/'qa-touch-edges-v23.json').write_text(json.dumps(result,indent=2));print(json.dumps(result))
