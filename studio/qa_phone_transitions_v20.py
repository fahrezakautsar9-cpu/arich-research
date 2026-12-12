"""Verify stable reading frame, content fade sequencing and latest selection."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parent
SLUGS=['karhutla-pulse','salifort-motors','rupiah-index','body-performance']


def ready(page):
    page.wait_for_function("document.querySelector('.office-phone').dataset.answerPhase==='ready'")


def run(browser,mobile=False,reduced=False):
    page=browser.new_page(viewport={'width':390 if mobile else 1440,'height':844 if mobile else 960},
                          is_mobile=mobile,has_touch=mobile,
                          reduced_motion='reduce' if reduced else 'no-preference')
    errors=[];page.on('pageerror',lambda error:errors.append(str(error)))
    page.route('**/phone-transition-test',lambda route:route.fulfill(content_type='text/html',
      body='<meta name="viewport" content="width=device-width,initial-scale=1"><button id="trigger">Telepon</button>'))
    for name in ['office-phone.js','office-phone.css']:
        page.route('**/'+name+'*',lambda route,request,name=name:route.fulfill(path=ROOT/'public'/name))
    page.goto('http://127.0.0.1:8771/phone-transition-test')
    page.evaluate("""async()=>{
      const {createOfficePhone}=await import('/studio/office-phone.js');
      window.phone=createOfficePhone();
      document.querySelector('#trigger').onclick=()=>phone.open(document.querySelector('#trigger'));
    }""")
    page.locator('#trigger').click()
    page.wait_for_selector('.office-phone[data-phase="open"]');ready(page)
    baseline=page.locator('.phone-heading').bounding_box()
    response_top=page.locator('.phone-response').bounding_box()['y']
    checks=[]
    for slug in SLUGS:
        page.locator(f'[data-phone-study="{slug}"]').click();ready(page)
        for index in range(3):
            before=page.locator('.phone-answer').inner_text()
            page.locator(f'[data-phone-question="{index}"]').click()
            if not reduced and index:
                assert page.locator('.phone-answer').inner_text()==before
                assert page.locator('.phone-response').get_attribute('inert') is not None
            ready(page)
            assert page.locator('.office-phone').get_attribute('data-study')==slug
            assert page.locator('.office-phone').get_attribute('data-question')==str(index)
            assert float(page.locator('.phone-response').evaluate('(el)=>getComputedStyle(el).opacity'))==1
            assert not page.locator('.phone-response').evaluate('(el)=>el.inert')
            heading=page.locator('.phone-heading').bounding_box()
            top=page.locator('.phone-response').bounding_box()['y']
            assert abs(heading['y']-baseline['y'])<.1,(heading,baseline)
            assert abs(top-response_top)<.1,(top,response_top)
            checks.append({'slug':slug,'index':index,'frameStable':True})
    # Rapid interaction during fade must finish on the final requested answer.
    page.evaluate("""()=>{
      document.querySelector('[data-phone-study="rupiah-index"]').click();
      document.querySelector('[data-phone-question="1"]').click();
      document.querySelector('[data-phone-study="salifort-motors"]').click();
      document.querySelector('[data-phone-question="2"]').click();
    }""")
    ready(page)
    assert page.locator('.office-phone').get_attribute('data-study')=='salifort-motors'
    assert page.locator('.office-phone').get_attribute('data-question')=='2'
    assert 'intervensi' in page.locator('#phone-question').inner_text()
    page.screenshot(path=str(ROOT/f'qa-phone-v20-{"mobile" if mobile else "desktop"}-{"reduced" if reduced else "normal"}.png'))
    # Closing while old content fades leaves the next opening fully visible.
    page.locator('[data-phone-question="1"]').click()
    page.keyboard.press('Escape')
    page.wait_for_function("document.querySelector('.office-phone').dataset.phase==='closed'")
    page.locator('#trigger').click()
    page.wait_for_selector('.office-phone[data-phase="open"]');ready(page)
    assert float(page.locator('.phone-response').evaluate('(el)=>getComputedStyle(el).opacity'))==1
    assert not page.locator('.phone-response').evaluate('(el)=>el.inert')
    assert page.evaluate("document.querySelector('.office-phone').getAnimations({subtree:true}).length")==0
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    assert not errors,errors
    page.close()
    return dict(mobile=mobile,reduced=reduced,checks=checks,rapidSelection=True,closeDuringFade=True,errors=errors)


if __name__=='__main__':
    with sync_playwright() as p:
        browser=p.chromium.launch(channel='msedge',headless=True,args=['--enable-unsafe-swiftshader'])
        results=[run(browser),run(browser,True),run(browser,True,True)]
        browser.close()
    (ROOT/'qa-phone-transitions-v20.json').write_text(json.dumps(results,indent=2))
    print(json.dumps(results))
