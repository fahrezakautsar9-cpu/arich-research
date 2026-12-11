"""Exercise the real office routes after publishing a matched asset set."""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
SLUGS = ['karhutla-pulse', 'salifort-motors', 'rupiah-index', 'body-performance']
URL = os.environ.get('OFFICE_QA_URL', 'http://127.0.0.1:8771/?v=9')

def check(page, mode):
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(URL, wait_until='networkidle')
    page.set_default_timeout(15000)
    if mode == 'poster':
        page.locator('.room-menu summary').click()
        page.locator('#reference').click()
        page.locator('.room-menu summary').click()
    else:
        page.wait_for_selector('#scene canvas', timeout=60000)
    page.screenshot(path=str(ROOT / ('qa-' + mode + '.png')))
    projects={project['slug']:project for project in json.loads(page.locator('#projects-data').inner_text())}
    for slug in SLUGS:
        lead=projects[slug]['drawerSlug']
        selector = (f'[data-object="drawer"][data-slug="{lead}"]'
                    if mode == 'poster' else f'[data-project-drawer="{lead}"]')
        page.locator(selector).click()
        assert page.locator('#reader').is_hidden()
        choice=f'[data-choose-file="{slug}"]' if mode=='poster' else f'[data-project-file="{slug}"]'
        page.locator(choice).click()
        page.wait_for_function("!document.querySelector('#reader').hidden && document.querySelector('#office').getAttribute('aria-busy')==='false'")
        assert page.url.endswith('/studi/' + slug + '/'), page.url
        if slug=='body-performance':
            frame=page.frame_locator('.body-study-frame')
            frame.locator('#rho-pair').select_option('3')
            assert '0,2742' in frame.locator('#rho-chart').inner_text()
        else:
            assert page.locator('#reader .study-main').is_visible()
        page.locator('#reader .reader-bar a').click()
        page.wait_for_function("document.querySelector('#reader').hidden && document.querySelector('#office').getAttribute('aria-busy')==='false'")
        assert page.locator('.transition-sheet').count() == 0
        if mode == 'live':
            assert page.locator('#scene').get_attribute('data-open-slug') == lead
            assert page.locator(f'[data-project-file="{slug}"]').is_visible()
        if slug=='body-performance':
            page.locator('#close-drawer').click()
            page.wait_for_function("document.querySelector('#office').getAttribute('aria-busy')==='false'")
            print(mode,slug,'round trip passed',flush=True)
            continue
        page.locator('.room-menu summary').click()
        page.locator(f'[data-evidence="{slug}"]').click()
        page.wait_for_selector('dialog[open]')
        assert page.locator('dialog[open] h2').inner_text()
        page.keyboard.press('Escape')
        page.wait_for_selector('dialog[open]', state='hidden')
        print(mode, slug, 'round trip and chart passed', flush=True)
    assert not errors, errors
    return {'mode': mode, 'roundTrips': 4, 'charts': 3, 'errors': errors}

if __name__ == '__main__':
    reports = []
    with sync_playwright() as p:
        browser = p.chromium.launch(channel='msedge', headless=True, args=['--enable-unsafe-swiftshader'])
        for mode in ['poster', 'live']:
            page = browser.new_page(viewport={'width':1440,'height':900})
            reports.append(check(page, mode))
            page.close()
        browser.close()
    (ROOT / 'qa-results.json').write_text(json.dumps(reports, indent=2), encoding='utf-8')
