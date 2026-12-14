"""All five studies remain reachable and return to their physical categories."""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

url=os.environ.get('OFFICE_QA_URL','http://127.0.0.1:8771/?v=30')
idle="document.querySelector('#office').getAttribute('aria-busy')!=='true'"
results=[]
with sync_playwright() as p:
    browser=p.chromium.launch(channel='msedge',headless=True,args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={'width':1440,'height':900},reduced_motion='reduce')
    errors=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.goto(url,wait_until='networkidle')
    page.wait_for_selector('#scene canvas',state='visible',timeout=90000)
    assert page.locator('#office').get_attribute('data-build')=='30'
    for category,slugs in [('karhutla-pulse',['karhutla-pulse','malam-gerah']),('salifort-motors',['salifort-motors','body-performance']),('rupiah-index',['rupiah-index'])]:
        page.locator(f'[data-project-drawer="{category}"]').click()
        page.wait_for_function(idle)
        for slug in slugs:
            page.locator(f'[data-project-file="{slug}"]').click()
            page.wait_for_function("!document.querySelector('#reader').hidden && "+idle)
            assert page.url.endswith('/studi/'+slug+'/')
            page.locator('#reader [data-office-back]').first.click()
            page.wait_for_function("document.querySelector('#reader').hidden && "+idle)
            assert page.locator('#scene').get_attribute('data-open-slug')==category
            assert page.locator(f'[data-project-file="{slug}"]').is_visible()
            results.append(slug)
        page.locator('#close-drawer').focus()
        page.keyboard.press('Enter')
        page.wait_for_function(idle)
        assert page.locator('#scene').get_attribute('data-open-slug')==''
    assert not errors,errors
    browser.close()
report={'url':url,'studies':results,'errors':errors}
Path(__file__).with_name('qa-files-v30.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
print(json.dumps(report),flush=True)
