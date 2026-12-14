"""Exercise the new file with its neighbour, return slot and room entry points."""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
URL = os.environ.get('OFFICE_QA_URL', 'http://127.0.0.1:8771/?v=29')
IDLE = "document.querySelector('#office').getAttribute('aria-busy')!=='true'"
results = []
with sync_playwright() as p:
    browser = p.chromium.launch(channel='msedge', headless=True, args=['--enable-unsafe-swiftshader'])
    for label, width, height, mode in [('desktop',1440,900,'live'), ('poster',1440,900,'reference'), ('mobile',390,844,'live'), ('tablet',820,1180,'live')]:
        page = browser.new_page(viewport={'width':width,'height':height}, is_mobile=width<1000, has_touch=width<1000, reduced_motion='reduce' if width<1000 else 'no-preference')
        page.set_default_timeout(60000)
        errors = []
        page.on('pageerror',lambda error: errors.append(str(error)))
        page.goto(URL,wait_until='networkidle')
        assert page.locator('#office').get_attribute('data-build') == '29'
        page.locator('.room-menu summary').click()
        page.locator('#'+mode).click()
        page.locator('.room-menu summary').click()
        page.wait_for_function(IDLE)
        live = mode == 'live'
        if live:
            page.locator('#scene canvas').wait_for(state='visible')
        drawer = '[data-project-drawer="karhutla-pulse"]' if live else '[data-object="drawer"][data-slug="karhutla-pulse"]'
        page.locator(drawer).click()
        page.wait_for_function(IDLE)
        for slug in ['malam-gerah','karhutla-pulse','malam-gerah']:
            selector = f'[data-project-file="{slug}"]' if live else f'[data-choose-file="{slug}"]'
            target = page.locator(selector)
            (target.tap if width<1000 else target.click)()
            page.wait_for_function("!document.querySelector('#reader').hidden && " + IDLE)
            assert page.url.endswith('/studi/'+slug+'/')
            if slug == 'malam-gerah':
                assert page.locator('#reader a.btn-primary').first.get_attribute('href')=='https://malam-gerah.vercel.app/'
                assert page.locator('#reader .evidence-figure img').evaluate('(img)=>img.complete && img.naturalWidth>0')
                page.screenshot(path=str(ROOT/f'qa-malam-{label}-reader.png'))
            page.locator('#reader [data-office-back]').first.click()
            page.wait_for_function("document.querySelector('#reader').hidden && " + IDLE)
            assert target.is_visible()
            if live:
                assert page.locator('#scene').get_attribute('data-open-slug')=='karhutla-pulse'
        page.screenshot(path=str(ROOT/f'qa-malam-{label}-drawer.png'))
        page.locator('#close-drawer').focus()
        page.keyboard.press('Enter')
        page.wait_for_function(IDLE)
        page.wait_for_timeout(1500)
        assert page.locator('#close-drawer').is_hidden()
        # Keyboard activation uses the same physical object handler without depending on its current projected size.
        for kind in ['monitor','methods']:
            trigger = page.locator(f'[data-project-object="{kind}"]') if live else page.locator(f'[data-object="{kind}"]')
            if not trigger.count():
                trigger = page.locator(f'[data-object="{kind}"]')
            trigger.focus()
            page.keyboard.press('Enter')
            dialog=page.locator('.room-object-dialog[open]')
            dialog.wait_for(state='visible')
            page.wait_for_function(IDLE)
            if kind=='monitor':
                link=dialog.get_by_role('link',name='Buka dashboard Malam Gerah (tab baru)')
                assert link.get_attribute('href')=='https://malam-gerah.vercel.app/'
                assert link.get_attribute('target')=='_blank'
                assert dialog.locator('.ro-dashboard-link').count()==5
            else:
                assert dialog.get_by_role('heading',name='Malam Gerah',exact=True).is_visible()
            dialog.locator('.ro-close').click()
            dialog.wait_for(state='hidden')
            page.wait_for_function(IDLE)
        page.locator('.room-menu summary').click()
        page.locator('.menu-content [data-phone-open]').click()
        page.locator('.office-phone[open]').wait_for()
        page.locator('[data-phone-study="malam-gerah"]').click()
        for index in range(3):
            page.locator(f'[data-phone-question="{index}"]').click()
            page.wait_for_function("document.querySelector('.office-phone').dataset.answerPhase==='ready'")
            assert len(page.locator('.phone-answer').inner_text())>50
        page.locator('[data-phone-close]').click()
        page.locator('.office-phone[open]').wait_for(state='hidden')
        page.wait_for_function(IDLE)
        assert not errors,errors
        results.append({'device':label,'fileRoundtrips':3,'monitor':True,'methods':True,'phoneAnswers':3,'errors':errors})
        print(label+' passed',flush=True)
        page.close()
    browser.close()
(ROOT/'qa-malam-gerah-v29.json').write_text(json.dumps({'url':URL,'results':results},indent=2),encoding='utf-8')
print(json.dumps(results),flush=True)
