"""Exercise the physical-file handoff, drawer targets, and interrupted navigation."""
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
expect.set_options(timeout=120000)

root=Path(__file__).resolve().parent
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={'width':1440,'height':1050})
    page.set_default_timeout(120000)
    errors=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.goto('http://127.0.0.1:8771/',wait_until='networkidle')
    assert page.evaluate("""async()=>{
      const {quadTransform}=await import('/studio/document-flight.js?v=5');
      const quad=[{x:100,y:50},{x:500,y:65},{x:490,y:320},{x:110,y:310}];
      const matrix=new DOMMatrix(quadTransform(quad,1000,500));
      return [[0,0],[1000,0],[1000,500],[0,500]].every(([x,y],i)=>{
        const p=new DOMPoint(x,y).matrixTransform(matrix);
        // Chromium's CSS matrix parser quantizes the perspective coefficients.
        return Math.abs(p.x/p.w-quad[i].x)<0.25 && Math.abs(p.y/p.w-quad[i].y)<0.25;
      });
    }""")
    expect(page.locator('#scene canvas')).to_be_visible()
    assert page.locator('.drawer-target').count()==3, 'Each research needs its own drawer target'
    page.evaluate("""window.flights=[]; new MutationObserver(()=>{
      const sheet=document.querySelector('.transition-sheet');
      if(sheet && !sheet.dataset.observed){sheet.dataset.observed='true';
        window.flights.push({direction:sheet.dataset.direction,project:sheet.dataset.project});
      }
    }).observe(document.body,{childList:true})""")
    target=page.get_by_role('button',name='Buka laci KarhutlaPulse',exact=True)
    target.hover()
    expect(page.locator('#drawer-hint')).to_contain_text('KarhutlaPulse')
    target.click()
    expect(page.locator('#reader h1')).to_have_text('KarhutlaPulse')
    expect(page.locator('.transition-sheet')).to_have_count(0)
    assert '/studi/karhutla-pulse/' in page.url
    page.locator('.reader-bar a').click()
    page.wait_for_function("document.activeElement?.dataset.project === 'karhutla-pulse'")
    assert page.evaluate('window.flights')==[
        {'direction':'out','project':'karhutla-pulse'},
        {'direction':'in','project':'karhutla-pulse'}]
    expect(target).to_be_enabled()
    assert page.locator('#scene').get_attribute('data-open-slug')==''
    page.evaluate("""()=>{
      const animate=Element.prototype.animate;
      Element.prototype.animate=function(frames,options){
        const animation=animate.call(this,frames,options);
        if(window.pauseNextFlight && this.classList.contains('transition-sheet') && frames.some(f=>f.transform)){
          window.pauseNextFlight=false;animation.pause();animation.currentTime=options.duration/3;window.flightPaused=true;
        }
        return animation;
      };
      window.pauseNextFlight=true;
    }""")
    # Forward can be reversed while the file is still on its way to the reader.
    page.go_forward()
    page.wait_for_function('window.flightPaused')
    page.go_back()
    page.wait_for_function("document.activeElement?.dataset.project === 'karhutla-pulse'")
    expect(page.locator('.transition-sheet')).to_have_count(0)
    expect(target).to_be_enabled()
    # A resize finishes the flight and leaves the real reader usable.
    page.evaluate('window.pauseNextFlight=true;window.flightPaused=false')
    target.click()
    page.wait_for_function('window.flightPaused')
    page.set_viewport_size({'width':1280,'height':900})
    expect(page.locator('#reader h1')).to_have_text('KarhutlaPulse')
    expect(page.locator('.transition-sheet')).to_have_count(0)
    page.locator('.reader-bar a').click()
    page.wait_for_function("document.activeElement?.dataset.project === 'karhutla-pulse'")
    # Escape during a pending fetch restores the original drawer and controls.
    pending=[]
    page.route('**/studi/salifort-motors/',lambda route:pending.append(route))
    page.get_by_role('button',name='Buka laci Salifort Motors',exact=True).click()
    page.wait_for_function("document.querySelector('#scene').dataset.openSlug === 'salifort-motors'")
    page.keyboard.press('Escape')
    expect(page.locator('#reader')).to_be_hidden()
    expect(page.locator('.transition-sheet')).to_have_count(0)
    expect(page.get_by_role('button',name='Buka laci Rupiah Index',exact=True)).to_be_enabled()
    for route in pending:
        route.abort()
    page.unroute('**/studi/salifort-motors/')
    # The next project still works after cancelling a physical transition.
    page.get_by_role('button',name='Buka laci Rupiah Index',exact=True).click()
    expect(page.locator('#reader h1')).to_have_text('Rupiah Index')
    page.keyboard.press('Escape')
    page.wait_for_function("document.activeElement?.dataset.project === 'rupiah-index'")
    page.screenshot(path=str(root/'public/office-microinteractions.png'))
    assert not errors,errors
    reduced=browser.new_page(reduced_motion='reduce',viewport={'width':390,'height':844})
    reduced.goto('http://127.0.0.1:8771/',wait_until='networkidle')
    reduced.locator('[data-project="salifort-motors"]').click()
    expect(reduced.locator('#reader h1')).to_have_text('Salifort Motors')
    expect(reduced.locator('.transition-sheet')).to_have_count(0)
    browser.close()
print('PASS: dedicated drawers, file out/in, cancellation, next selection, reduced motion')
