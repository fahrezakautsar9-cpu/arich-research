"""Weather scheduler, visual states and touch regression checks on the built site."""
import json
from datetime import datetime, timezone, timedelta
from pathlib import Path
from playwright.sync_api import sync_playwright

OUT=Path(__file__).parent
BASE='http://127.0.0.1:8771/'
NOON=datetime(2026,12,12,12,tzinfo=timezone(timedelta(hours=7)))

def tick(page,ms):
    # Small steps also let asynchronous load/compile work reach a microtask boundary.
    for _ in range(ms//100):
        page.clock.run_for(100)
    if ms%100:page.clock.run_for(ms%100)

def state(page):
    return page.locator('#office').evaluate('(el)=>JSON.parse(el.dataset.weatherState)')

def activate(page,mode):
    page.locator('.room-menu').evaluate('(el)=>el.open=true')
    page.locator('[data-weather-select]').select_option(mode)
    page.locator('.room-menu').evaluate('(el)=>el.open=false')

def idle(page):
    page.wait_for_function("document.querySelector('#office').getAttribute('aria-busy')!=='true'")

def pinch(page):
    width=page.viewport_size['width'];height=page.viewport_size['height']
    x,y=width*.5,height*.46
    c=page.context.new_cdp_session(page)
    def points(d):return [{'id':1,'x':x-d/2,'y':y},{'id':2,'x':x+d/2,'y':y}]
    c.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':points(70)})
    for i in range(1,13):
        c.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':points(70+100*i/12)})
        page.wait_for_timeout(20)
    c.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});c.detach()
    page.wait_for_timeout(300)

def scheduler_check(browser):
    context=browser.new_context(viewport={'width':900,'height':700})
    page=context.new_page()
    html="""<!doctype html><html><body><main id="office"><details id="menu" open><div class="menu-content"></div></details></main>
    <script type="module">
    import {createOfficeWeather} from '/studio/office-weather.js?v=25';
    window.framesWeather=0;window.samples=[];window.allowWeather=true;window.reduceWeather=false;
    window.weather=createOfficeWeather({menu:document.querySelector('#menu'),office:document.querySelector('#office'),
      reducedMotion:()=>window.reduceWeather,canAnimate:()=>window.allowWeather,
      onChange:s=>{window.currentWeather=s;window.samples.push({...s})},onFrame:()=>window.framesWeather++});
    window.phaseHistory=[];
    new MutationObserver(()=>phaseHistory.push(document.querySelector('#office').dataset.weatherMode))
      .observe(document.querySelector('#office'),{attributes:true,attributeFilter:['data-weather-mode']});
    window.readyWeather=true;
    </script></body></html>"""
    page.route('**/weather-qa-harness',lambda route:route.fulfill(body=html,content_type='text/html'))
    page.clock.install(time=NOON)
    page.goto(BASE+'weather-qa-harness',wait_until='networkidle')
    page.wait_for_function('window.readyWeather')
    page.clock.pause_at(NOON+timedelta(seconds=30))
    page.locator('[data-weather-select]').select_option('cloudy')
    tick(page,2000);middle=page.evaluate('weather.getState()')
    assert .01<middle['cloud']<.99,middle
    tick(page,6500);cloudy=page.evaluate('weather.getState()')
    assert cloudy['cloud']>.99 and not cloudy['transitioning'],cloudy
    count=page.evaluate('framesWeather');tick(page,1000)
    assert page.evaluate('framesWeather')==count,'Static cloudy mode runs an animation loop'
    page.locator('[data-weather-select]').select_option('rain');tick(page,8500)
    rain=page.evaluate('weather.getState()');assert rain['rain']>.99,rain
    count=page.evaluate('framesWeather');tick(page,500)
    assert page.evaluate('framesWeather')>count,'Rain animation did not advance'
    page.locator('[data-weather-select]').select_option('sunny');tick(page,2000)
    before=page.evaluate('weather.getState()');page.evaluate('allowWeather=false')
    tick(page,2000);paused=page.evaluate('weather.getState()')
    assert abs(before['rain']-paused['rain'])<.02,(before,paused)
    page.evaluate('allowWeather=true;weather.refresh()');tick(page,8500)
    assert page.evaluate('weather.getState().rain')<.01
    page.evaluate('samples=[];phaseHistory=[]')
    page.locator('[data-weather-demo]').click()
    tick(page,62000)
    final=page.evaluate('weather.getState()')
    phases=page.evaluate("phaseHistory.filter((v,i,a)=>i===0 || v!==a[i-1])")
    assert final['blue']>.99 and not final['demo'],final
    assert phases==['sunny','cloudy','rain','blue'],phases
    mode_changes=page.locator('#office').get_attribute('data-weather-mode')
    assert mode_changes=='blue',mode_changes
    page.evaluate("reduceWeather=true;weather.refresh();document.querySelector('#menu').open=true")
    page.locator('[data-weather-select]').select_option('rain');tick(page,150)
    count=page.evaluate('framesWeather');tick(page,1200)
    assert page.evaluate('framesWeather')==count,'Reduced motion rain keeps animating'
    page.evaluate('weather.dispose()');count=page.evaluate('framesWeather');tick(page,1200)
    assert page.evaluate('framesWeather')==count,'Disposed controller keeps animating'
    result=dict(intermediateCloud=middle['cloud'],demoPhaseChanges=phases,demoEndsBlue=True,
      staticStops=True,rainAnimates=True,canAnimatePause=True,reducedMotionStops=True,disposeStops=True)
    context.close();return result

def visual_check(browser):
    context=browser.new_context(viewport={'width':1440,'height':900},reduced_motion='reduce',timezone_id='Asia/Jakarta')
    page=context.new_page();errors=[];failed=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' and ('Shader' in msg.text or 'THREE' in msg.text) else None)
    page.on('requestfailed',lambda req:failed.append({'url':req.url,'failure':req.failure}))
    page.clock.install(time=NOON)
    page.goto(BASE+'?v=25',wait_until='networkidle')
    page.wait_for_function("document.querySelector('#scene canvas') && !document.querySelector('#scene').hidden",timeout=90000)
    assert page.locator('#office').get_attribute('data-build')=='25'
    page.wait_for_timeout(1000)
    states={}
    for mode,key in [('sunny',None),('cloudy','cloud'),('rain','rain'),('blue','blue')]:
        activate(page,mode);page.wait_for_timeout(250)
        current=state(page)
        if key:assert current[key]>.99,(mode,current)
        if mode=='blue':
            page.wait_for_function("Number(document.querySelector('#scene').dataset.nightMixApplied)>.6",timeout=90000)
        states[mode]=current
        page.screenshot(path=str(OUT/f'qa-weather-{mode}-v25.png'))
    activate(page,'auto');page.wait_for_timeout(200)
    page.clock.set_fixed_time(datetime(2026,12,12,20,tzinfo=timezone(timedelta(hours=7))))
    page.evaluate("window.dispatchEvent(new Event('focus'))")
    page.wait_for_function("JSON.parse(document.querySelector('#office').dataset.weatherState).night>.99",timeout=90000)
    assert not errors,errors
    assert not failed,failed
    result=dict(states=states,autoClockNight=True,errors=errors,failedRequests=failed)
    context.close();return result

def tablet_check(browser):
    context=browser.new_context(viewport={'width':820,'height':1180},is_mobile=True,has_touch=True,timezone_id='Asia/Jakarta')
    page=context.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(BASE+'?v=25',wait_until='networkidle')
    page.wait_for_function("document.querySelector('#scene canvas') && !document.querySelector('#scene').hidden",timeout=90000)
    page.wait_for_timeout(1400)
    activate(page,'rain')
    page.wait_for_function("JSON.parse(document.querySelector('#office').dataset.weatherState).rain>.99",timeout=20000)
    pinch(page)
    zoom=float(page.locator('#scene').get_attribute('data-touch-zoom'));assert zoom>1.5,zoom
    assert page.locator('#close-drawer').is_hidden()
    page.locator('[data-project-drawer="salifort-motors"]').tap()
    page.wait_for_function("!document.querySelector('#close-drawer').hidden && document.querySelector('#office').getAttribute('aria-busy')==='false'")
    page.locator('[data-project-file="body-performance"]').tap()
    page.wait_for_function("!document.querySelector('#reader').hidden && document.querySelector('#office').getAttribute('aria-busy')==='false'")
    page.locator('#reader [data-office-back]').first.tap()
    page.wait_for_function("document.querySelector('#reader').hidden && document.querySelector('#office').getAttribute('aria-busy')==='false'")
    page.locator('#close-drawer').focus();page.keyboard.press('Enter')
    page.wait_for_function("document.querySelector('#close-drawer').hidden && document.querySelector('#office').getAttribute('aria-busy')==='false'")
    page.screenshot(path=str(OUT/'qa-weather-tablet-rain-v25.png'))
    assert not errors,errors
    result=dict(rain=True,pinchZoom=zoom,bodyMapAndReturn=True,drawerClose=True,errors=errors)
    context.close();return result

if __name__=='__main__':
    with sync_playwright() as p:
        browser=p.chromium.launch(channel='msedge',headless=True,args=['--enable-unsafe-swiftshader'])
        result={'scheduler':scheduler_check(browser)}
        print(json.dumps(result),flush=True)
        result['visuals']=visual_check(browser);print('Visual states checked',flush=True)
        result['tablet']=tablet_check(browser)
        browser.close()
    (OUT/'qa-weather-v25.json').write_text(json.dumps(result,indent=2),encoding='utf-8')
    print(json.dumps(result),flush=True)
