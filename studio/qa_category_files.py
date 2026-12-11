"""Focused v9 category, narrow-screen and physical file hit regressions."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
URL = 'http://127.0.0.1:8771/?v=9'
READY = "document.querySelector('#office').getAttribute('aria-busy')==='false'"


def check(browser, mode):
    page = browser.new_page(viewport={'width': 390, 'height': 844},
                            is_mobile=True, has_touch=True, reduced_motion='reduce')
    page.set_default_timeout(30000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(URL, wait_until='networkidle')
    if mode == 'live':
        page.locator('.room-menu summary').click()
        page.locator('#live').click()
        page.locator('.room-menu summary').click()
        page.wait_for_selector('#scene canvas')
    projects = json.loads(page.locator('#projects-data').inner_text())
    for project in projects:
        slug, category = project['slug'], project['drawerSlug']
        drawer = (f'[data-project-drawer="{category}"]' if mode == 'live'
                  else f'[data-object="drawer"][data-slug="{category}"]')
        page.locator(drawer).click()
        page.wait_for_function(READY)
        assert page.locator('#reader').is_hidden()
        file = page.locator(f'[data-project-file="{slug}"]' if mode == 'live'
                            else f'[data-choose-file="{slug}"]')
        bounds = file.bounding_box()
        assert bounds and bounds['x'] >= -1 and bounds['x'] + bounds['width'] <= 391, bounds
        file.click()
        page.wait_for_function("!document.querySelector('#reader').hidden && " + READY)
        assert page.url.endswith('/studi/' + slug + '/')
        if slug == 'body-performance':
            frame = page.frame_locator('.body-study-frame')
            frame.locator('#rho-pair').select_option('3')
            assert '0,2742' in frame.locator('#rho-chart').inner_text()
        page.locator('#reader .reader-bar a').click()
        page.wait_for_function("document.querySelector('#reader').hidden && " + READY)
        assert file.is_visible()
        assert page.locator('.transition-sheet').count() == 0
        if mode == 'live':
            assert page.locator('#scene').get_attribute('data-open-slug') == category
            assert page.locator('#archive-picker').is_hidden()
        page.keyboard.press('Escape')
        page.wait_for_function(READY)
        assert page.locator('#close-drawer').is_hidden()
    assert not errors, errors
    page.screenshot(path=str(ROOT / ('qa-category-mobile-' + mode + '.png')))
    page.close()
    return {'mode': mode, 'viewport': '390x844 emulation', 'roundTrips': len(projects),
            'escapeClosesEachDrawer': True, 'errors': errors}


def check_ray(browser):
    page = browser.new_page(viewport={'width': 1440, 'height': 900}, reduced_motion='reduce')
    page.goto(URL, wait_until='networkidle')
    page.locator('.room-menu summary').click()
    page.locator('#live').click()
    page.locator('.room-menu summary').click()
    page.wait_for_selector('#scene canvas')
    page.locator('[data-project-drawer="salifort-motors"]').click()
    page.wait_for_function(READY)
    # Disable the native accessibility hit surface to exercise the real mesh raycast.
    page.add_style_tag(content='.file-target {pointer-events:none !important}')
    file = page.locator('[data-project-file="body-performance"]')
    box = file.bounding_box()
    page.mouse.click(box['x'] + box['width'] / 2, box['y'] + box['height'] / 2)
    page.wait_for_function("!document.querySelector('#reader').hidden && " + READY)
    assert page.url.endswith('/studi/body-performance/')
    page.locator('#reader .reader-bar a').click()
    page.wait_for_function("document.querySelector('#reader').hidden && " + READY)
    assert file.is_visible()
    page.close()
    return {'physicalMeshRaycast': 'body-performance', 'returned': True}


if __name__ == '__main__':
    with sync_playwright() as p:
        browser = p.chromium.launch(channel='msedge', headless=True,
                                    args=['--enable-unsafe-swiftshader'])
        results = [check(browser, mode) for mode in ['poster', 'live']]
        results.append(check_ray(browser))
        browser.close()
    (ROOT / 'qa-category-files.json').write_text(json.dumps(results, indent=2), encoding='utf-8')
    print(json.dumps(results, indent=2), flush=True)
