import json
from pathlib import Path
from playwright.sync_api import sync_playwright
OUT=Path(__file__).parent

def pinch(page,spread=True,leave_one=False):
    w=page.viewport_size['width'];h=page.viewport_size['height'];x=w*.5;y=h*.47
    c=page.context.new_cdp_session(page)
    def points(distance):return [{'id':1,'x':x-distance/2,'y':y},{'id':2,'x':x+distance/2,'y':y}]
    c.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':points(65 if spread else 180)})
    for i in range(1,19):
        distance=65+115*i/18 if spread else 180-115*i/18
        c.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':points(distance)});page.wait_for_timeout(18)
    if leave_one:
        c.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[points(distance)[0]]})
        c.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'id':1,'x':x-20,'y':y+80}]})
    c.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});c.detach();page.wait_for_timeout(300)

with sync_playwright() as p:
 b=p.chromium.launch(channel='msedge',headless=True,args=['--enable-unsafe-swiftshader'])
 results=[]
 for width,height in [(390,844),(820,1180),(844,390)]:
  context=b.new_context(viewport={'width':width,'height':height},is_mobile=True,has_touch=True)
  page=context.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto('http://127.0.0.1:8771/?v=24',wait_until='networkidle')
  page.wait_for_function("document.querySelector('#scene canvas') && !document.querySelector('#scene').hidden")
  page.wait_for_timeout(1600)
  pinch(page,leave_one=True)
  zoom=float(page.locator('#scene').get_attribute('data-touch-zoom'));assert 1.7<zoom<=2.6,zoom
  assert page.locator('#close-drawer').is_hidden()
  assert page.locator('#reader').is_hidden()
  pinch(page,False)
  out=float(page.locator('#scene').get_attribute('data-touch-zoom'));assert 1<=out<zoom,out
  page.locator('[data-project-drawer="salifort-motors"]').tap()
  page.wait_for_function("!document.querySelector('#close-drawer').hidden && document.querySelector('#office').getAttribute('aria-busy')==='false'")
  assert abs(float(page.locator('#scene').get_attribute('data-touch-zoom'))-1)<.01
  pinch(page,leave_one=True)
  assert page.locator('#close-drawer').is_visible()
  assert page.locator('#reader').is_hidden()
  assert page.locator('#office').get_attribute('aria-busy')=='false'
  # Fit the drawer again via keyboard close, then re-open and tap an actual 3D folder.
  page.keyboard.press('Escape');page.wait_for_function("document.querySelector('#close-drawer').hidden && document.querySelector('#office').getAttribute('aria-busy')==='false'")
  page.locator('[data-project-drawer="salifort-motors"]').tap()
  page.wait_for_function("!document.querySelector('#close-drawer').hidden && document.querySelector('#office').getAttribute('aria-busy')==='false'")
  page.locator('[data-project-file="body-performance"]').tap()
  page.wait_for_function("!document.querySelector('#reader').hidden && document.querySelector('#office').getAttribute('aria-busy')==='false'")
  assert not errors,errors
  result=dict(width=width,height=height,zoomIn=zoom,zoomOut=out,noAccidentalDrawerOrStudy=True,drawerZoomAndSingleFingerRecovery=True,errors=errors)
  results.append(result);print(json.dumps(result),flush=True);context.close()
 b.close()
(OUT/'qa-pinch-v24.json').write_text(json.dumps(results,indent=2))
