"""Check projected daylight, tree view and unaffected interactive targets."""
import json
from datetime import datetime, timedelta, timezone
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parent
ZONE=timezone(timedelta(hours=7))

with sync_playwright() as p:
    browser=p.chromium.launch(channel='msedge',headless=True,args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={'width':1440,'height':900},timezone_id='Asia/Jakarta')
    errors=[]
    failed=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.on('console',lambda message: errors.append(message.text) if message.type=='error' and ('THREE' in message.text or 'Shader' in message.text) else None)
    page.on('requestfailed',lambda request:failed.append({'url':request.url,'failure':request.failure}))
    page.clock.install(time=datetime(2026,12,12,12,0,tzinfo=ZONE))
    app=(ROOT/'public/studio.js').read_text(encoding='utf-8').replace('scene=await sceneLoading;','scene=await sceneLoading;window.sunSceneQA=scene;')
    page.route('**/studio.js*',lambda route:route.fulfill(body=app,content_type='text/javascript'))
    for name in ['office-scene.js','office-daylight.js','office-lighting.js']:
        page.route('**/'+name+'*',lambda route,request,name=name:route.fulfill(path=ROOT/'public'/name))
    page.route('**/garden-view.webp*',lambda route:route.fulfill(path=ROOT/'public/garden-view.webp'))
    page.goto('http://127.0.0.1:8771/?v=21',wait_until='networkidle')
    page.wait_for_function("window.sunSceneQA && !document.querySelector('#scene').hidden",timeout=90000)
    page.wait_for_timeout(1000)
    assert page.locator('#scene').get_attribute('data-garden-loaded')=='true'
    before=page.locator('.drawer-target').evaluate_all('(items)=>items.map(el=>el.getAttribute("style"))')
    page.evaluate('sunSceneQA.setDaylightWeight(0)')
    page.screenshot(path=str(ROOT/'qa-daylight-before-v21.png'))
    page.evaluate('sunSceneQA.setDaylightWeight(1)')
    page.screenshot(path=str(ROOT/'qa-daylight-after-v21.png'))
    after=page.locator('.drawer-target').evaluate_all('(items)=>items.map(el=>el.getAttribute("style"))')
    assert before==after
    result=dict(gardenLoaded=True,targetsUnchanged=True,categories=[],errors=errors)
    for slug in ['karhutla-pulse','salifort-motors','rupiah-index']:
        page.locator(f'[data-project-drawer="{slug}"]').click()
        page.locator('#close-drawer').wait_for(state='visible')
        page.wait_for_function("document.querySelector('#office').getAttribute('aria-busy')==='false'")
        page.locator('#close-drawer').focus();page.keyboard.press('Enter')
        page.wait_for_function("document.querySelector('#office').getAttribute('aria-busy')==='false'")
        assert page.locator('#scene').get_attribute('data-open-slug')==''
        result['categories'].append(slug)
    page.clock.set_fixed_time(datetime(2026,12,12,20,0,tzinfo=ZONE))
    page.evaluate('window.dispatchEvent(new Event("focus"))')
    page.wait_for_function("document.querySelector('#scene').dataset.nightMixApplied==='1'",timeout=90000)
    page.screenshot(path=str(ROOT/'qa-daylight-night-v21.png'))
    page.clock.set_fixed_time(datetime(2026,12,13,12,0,tzinfo=ZONE))
    page.evaluate('window.dispatchEvent(new Event("focus"))')
    page.wait_for_function("document.querySelector('#scene').dataset.nightMixApplied==='0'",timeout=90000)
    page.screenshot(path=str(ROOT/'qa-daylight-return-v21.png'))
    result['nightRoundtrip']=True
    programCount=page.evaluate('sunSceneQA.getLightingContext().renderer.info.programs.length')
    for _ in range(20):
        page.clock.set_fixed_time(datetime(2026,12,12,20,0,tzinfo=ZONE))
        page.evaluate('window.dispatchEvent(new Event("focus"))')
        page.wait_for_function("document.querySelector('#scene').dataset.nightMixApplied==='1'")
        page.clock.set_fixed_time(datetime(2026,12,13,12,0,tzinfo=ZONE))
        page.evaluate('window.dispatchEvent(new Event("focus"))')
        page.wait_for_function("document.querySelector('#scene').dataset.nightMixApplied==='0'")
    assert page.evaluate('sunSceneQA.getLightingContext().renderer.info.programs.length')==programCount
    result['repeatedDayNightRoundtrips']=20
    result['shaderProgramCountStable']=True
    result['failedRequests']=failed
    assert not errors,errors
    (ROOT/'qa-daylight-v21.json').write_text(json.dumps(result,indent=2))
    print(json.dumps(result))
    browser.close()
