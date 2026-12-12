from capture_continuous_v26 import *
with sync_playwright() as p:
 b=p.chromium.launch(channel='msedge',headless=True,args=['--enable-unsafe-swiftshader'])
 page=b.new_page(viewport={'width':1920,'height':1080})
 source=(ROOT/'studio/public/office-scene.js').read_text(encoding='utf-8').replace('const saved=roomFocusPose;roomFocusPose=undefined;',"const saved=host.dataset.roomFocus==='phone'?roomFocusPose:null;if(saved)roomFocusPose=undefined;")
 page.route('**/office-scene.js*',lambda route:route.fulfill(body=source,content_type='text/javascript'))
 now=datetime(2026,12,13,12,tzinfo=timezone(timedelta(hours=7)));page.clock.install(time=now)
 page.goto('http://127.0.0.1:8771/?v=25',wait_until='networkidle');page.wait_for_function("document.querySelector('#scene canvas') && !document.querySelector('#scene').hidden");page.wait_for_timeout(1000);page.clock.pause_at(now+timedelta(seconds=60));prepare(page,'desk-sequence')
 for frame in range(720):
  actions(page,'desk-sequence',frame,{})
  advance(page,34)
  if frame in [130,194,285,374,434,525,614,719]:
   current=page.evaluate("({focus:document.querySelector('#office').dataset.roomFocus,dialog:document.querySelector('.room-object-dialog')?.dataset.kind,phase:document.querySelector('.room-object-dialog')?.dataset.phase,phone:document.querySelector('.office-phone')?.dataset.phase,busy:document.querySelector('#office').getAttribute('aria-busy'),scroll:document.querySelector('#viewport').scrollLeft})")
   print(frame,current,flush=True)
   if frame in [285,374]:assert current['focus']=='methods' and current['phase']=='open',current
   if frame==614:assert current['phone']=='open',current
 b.close()
