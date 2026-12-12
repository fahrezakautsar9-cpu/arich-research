import json
from pathlib import Path
from playwright.sync_api import sync_playwright
OUT=Path(__file__).parent

def swipe(page,start,end):
    cdp=page.context.new_cdp_session(page)
    cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':start[0],'y':start[1]}]})
    for i in range(1,17):
        t=i/16
        cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':start[0]+(end[0]-start[0])*t,'y':start[1]+(end[1]-start[1])*t}]})
        page.wait_for_timeout(18)
    cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});cdp.detach()

def idle(page):
    page.wait_for_function("document.querySelector('#office').getAttribute('aria-busy')!=='true'")

with sync_playwright() as p:
    browser=p.chromium.launch(channel='msedge',headless=True,args=['--enable-unsafe-swiftshader'])
    results=[]
    for width,height in [(390,844),(820,1180)]:
        context=browser.new_context(viewport={'width':width,'height':height},is_mobile=True,has_touch=True)
        page=context.new_page();errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto('http://127.0.0.1:8771/?v=22',wait_until='networkidle')
        page.wait_for_function("document.querySelector('#scene canvas') && !document.querySelector('#scene').hidden")
        page.wait_for_timeout(1500)
        before=page.locator('#office').evaluate('(el)=>el.scrollLeft')
        swipe(page,(width*.2,height*.15),(width*.7,height*.15))
        after=page.locator('#office').evaluate('(el)=>el.scrollLeft')
        assert after<before-20,(before,after)
        studies=[]
        for slug,drawer in [('karhutla-pulse','karhutla-pulse'),('salifort-motors','salifort-motors'),('body-performance','salifort-motors'),('rupiah-index','rupiah-index')]:
            page.locator(f'[data-project-drawer="{drawer}"]').tap();page.wait_for_timeout(1800);idle(page);print('TAP',slug,page.locator('#status').inner_text(),errors,flush=True);page.screenshot(path=str(OUT/'qa-touch-debug.png'))
            page.locator(f'[data-project-file="{slug}"]').tap()
            page.wait_for_function("!document.querySelector('#reader').hidden");idle(page)
            page.locator('#reader [data-office-back]').first.tap()
            page.wait_for_function("document.querySelector('#reader').hidden");idle(page)
            handle=page.locator('#close-drawer');box=handle.bounding_box()
            track=json.loads(handle.get_attribute('data-drag-track') or '{}')
            # Track is populated on touch down. Read the same physical projected anchors through the handler.
            start=(box['x']+box['width']/2,box['y']+box['height']/2)
            cdp=context.new_cdp_session(page)
            cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':start[0],'y':start[1]}]})
            track=json.loads(handle.get_attribute('data-drag-track'))
            dx=track['closed']['x']-track['open']['x'];dy=track['closed']['y']-track['open']['y']
            for i in range(1,21):
                cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':start[0]+dx*1.4*i/20,'y':start[1]+dy*1.4*i/20}]});page.wait_for_timeout(20)
            cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});cdp.detach()
            page.wait_for_function("document.querySelector('#close-drawer').hidden");idle(page)
            page.wait_for_timeout(700)
            studies.append(slug);print(width,slug,flush=True)
        for kind in ['monitor','methods']:
            page.locator(f'#room-map [data-object="{kind}"]').tap()
            page.locator('.room-object-dialog[open]').wait_for();idle(page)
            page.locator('.room-object-dialog .ro-close').tap();idle(page)
        page.locator('.phone-target').tap()
        page.wait_for_function("document.querySelector('.office-phone')?.dataset.phase==='open'");idle(page)
        page.locator('[data-phone-close]').tap();idle(page)
        page.screenshot(path=str(OUT/f'qa-touch-v23-{width}.png'))
        assert not errors,errors
        result=dict(width=width,height=height,panPixels=after-before,studies=studies,touchCloseCount=4,monitor=True,methods=True,phone=True,errors=errors)
        results.append(result);print(json.dumps(result),flush=True);context.close()
    # Check drawer pull gestures independently from tap-to-open.
    for width,height in [(390,844),(820,1180)]:
        context=browser.new_context(viewport={'width':width,'height':height},is_mobile=True,has_touch=True)
        page=context.new_page();page.goto('http://127.0.0.1:8771/?v=22',wait_until='networkidle')
        page.wait_for_function("document.querySelector('#scene canvas') && !document.querySelector('#scene').hidden")
        page.wait_for_timeout(1500)
        target=page.locator('[data-project-drawer="salifort-motors"]');target.scroll_into_view_if_needed();box=target.bounding_box()
        x=box['x']+box['width']/2;y=box['y']+box['height']/2
        swipe(page,(x,y),(x,y+65))
        page.wait_for_function("!document.querySelector('#close-drawer').hidden");idle(page)
        results.append(dict(width=width,pullToOpen=True));print(width,'pullToOpen passed',flush=True);context.close()
    browser.close()
(OUT/'qa-touch-v23.json').write_text(json.dumps(results,indent=2))
