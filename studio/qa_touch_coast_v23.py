import json
from pathlib import Path
exec((Path(__file__).parent/'qa_touch_v23.py').read_text().split('with sync_playwright() as p:')[0])
with sync_playwright() as p:
 b=p.chromium.launch(channel='msedge',headless=True,args=['--enable-unsafe-swiftshader'])
 results=[]
 for width,height in [(390,844),(820,1180)]:
  c=b.new_context(viewport={'width':width,'height':height},is_mobile=True,has_touch=True)
  page=c.new_page();page.goto('http://127.0.0.1:8771/?v=23',wait_until='networkidle')
  page.wait_for_function("document.querySelector('#scene canvas') && !document.querySelector('#scene').hidden")
  page.wait_for_timeout(1800)
  # Keep the viewport away from either edge to measure the braking tail.
  page.locator('#office').evaluate('(el)=>el.scrollLeft=(el.scrollWidth-el.clientWidth)*.7')
  swipe(page,(width*.2,height*.15),(width*.45,height*.15))
  samples=[]
  for _ in range(6):
   samples.append(page.locator('#office').evaluate('(el)=>el.scrollLeft'));page.wait_for_timeout(70)
  assert samples[0]-samples[-1]>8,samples
  assert abs(samples[-1]-samples[-2])<abs(samples[1]-samples[0]),samples
  page.touchscreen.tap(35,90);at=page.locator('#office').evaluate('(el)=>el.scrollLeft');page.wait_for_timeout(350)
  assert abs(page.locator('#office').evaluate('(el)=>el.scrollLeft')-at)<2
  results.append(dict(width=width,releaseSamples=samples,touchStopsCoast=True));c.close()
 b.close()
(OUT/'qa-touch-coast-v23.json').write_text(json.dumps(results,indent=2));print(json.dumps(results))
