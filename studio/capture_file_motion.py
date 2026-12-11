"""Capture both directions at the same point along the paper's flight."""
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
expect.set_options(timeout=120000)

root=Path(__file__).resolve().parent
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={'width':1440,'height':1050})
    page.set_default_timeout(120000)
    errors=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.goto('http://127.0.0.1:8771/',wait_until='networkidle')
    expect(page.locator('#scene canvas')).to_be_visible()
    assert page.locator('.drawer-target').evaluate_all('(buttons)=>buttons.every(button=>button.getBoundingClientRect().height>=44)')
    page.evaluate("""()=>{
      const animate=Element.prototype.animate;
      Element.prototype.animate=function(frames,options){
        const animation=animate.call(this,frames,options);
        if(this.classList.contains('transition-sheet') && frames.some(f=>f.transform) && options.duration>500){
          animation.pause();animation.currentTime=options.duration*(this.dataset.direction==='out'?0.15:0.80);
          window.pausedFlight=animation;window.flightDirection=this.dataset.direction;
        }
        return animation;
      };
    }""")
    page.get_by_role('button',name='Buka laci KarhutlaPulse',exact=True).click()
    page.wait_for_function("window.flightDirection==='out'")
    page.screenshot(path=str(root/'public/file-taking.png'))
    page.evaluate('window.pausedFlight.play()')
    expect(page.locator('#reader h1')).to_have_text('KarhutlaPulse')
    expect(page.locator('.transition-sheet')).to_have_count(0)
    page.locator('.reader-bar a').click()
    page.wait_for_function("window.flightDirection==='in'")
    page.screenshot(path=str(root/'public/file-returning.png'))
    page.evaluate('window.pausedFlight.play()')
    page.wait_for_function("document.activeElement?.dataset.project==='karhutla-pulse'")
    expect(page.locator('.transition-sheet')).to_have_count(0)
    page.evaluate('window.flightDirection=null')
    salifort=page.get_by_role('button',name='Buka laci Salifort Motors',exact=True)
    salifort.focus()
    salifort.press('Enter')
    page.wait_for_function("window.flightDirection==='out'")
    page.get_by_role('button',name='Kurangi gerakan',exact=True).click()
    expect(page.locator('#reader h1')).to_have_text('Salifort Motors')
    expect(page.locator('.transition-sheet')).to_have_count(0)
    page.locator('.reader-bar a').click()
    page.wait_for_function("document.activeElement?.dataset.project==='salifort-motors'")
    expect(page.get_by_role('button',name='Kurangi gerakan',exact=True)).to_have_attribute('aria-pressed','true')
    assert not errors,errors
    browser.close()
print('PASS: file taking/returning captured, 44px targets, keyboard drawer entry, reducing motion during flight')
