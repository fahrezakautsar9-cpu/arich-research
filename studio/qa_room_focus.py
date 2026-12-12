"""Exercise room-object approach, panel exit and physical drawer-close guides."""
import json
import os
from datetime import datetime, timedelta, timezone
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
URL = os.environ.get('OFFICE_QA_URL', 'http://127.0.0.1:8771/?v=11')
IDLE = "document.querySelector('#office').getAttribute('aria-busy')!=='true'"
CATEGORIES = ['karhutla-pulse', 'salifort-motors', 'rupiah-index']


def ready(page):
    page.wait_for_function(IDLE, timeout=60000)


def new_page(browser, mode, mobile=False, reduced=False):
    page = browser.new_page(
        viewport={'width': 390 if mobile else 1440, 'height': 844 if mobile else 900},
        is_mobile=mobile, has_touch=mobile, timezone_id='Asia/Jakarta',
        reduced_motion='reduce' if reduced else 'no-preference',
    )
    page.set_default_timeout(30000)
    page.clock.install(time=datetime(2026, 12, 12, 12, 0,
                                    tzinfo=timezone(timedelta(hours=7))))
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('console', lambda message: errors.append(message.text)
            if message.type == 'error' and 'THREE' in message.text else None)
    page.goto(URL, wait_until='networkidle')
    page.locator('.room-menu > summary').click()
    page.locator('#live' if mode == 'live' else '#reference').click()
    page.locator('.room-menu > summary').click()
    if mode == 'live':
        page.wait_for_selector('#scene canvas', timeout=90000)
        if not reduced:
            page.wait_for_timeout(750)
    ready(page)
    return page, errors


def check_objects(browser, mode, mobile=False, reduced=False):
    page, errors = new_page(browser, mode, mobile, reduced)
    variant = mode + ('-mobile' if mobile else '-desktop') + ('-reduced' if reduced else '-normal')
    results = []
    for kind in ['monitor', 'methods']:
        trigger = page.locator(f'[data-object="{kind}"]')
        trigger.scroll_into_view_if_needed()
        initial = trigger.locator('polygon').get_attribute('points')
        page.evaluate("""() => {
          window.objectMotionSamples=[];
          const started=performance.now();
          const sample=()=>{
            const polygon=document.querySelector('[data-object=monitor] polygon');
            const bounds=polygon.getBoundingClientRect();
            window.objectMotionSamples.push({time:performance.now()-started,
              x:bounds.x,y:bounds.y,width:bounds.width,height:bounds.height,
              panel:!!document.querySelector('.room-object-dialog[open]')});
            if(performance.now()-started<1600)requestAnimationFrame(sample);
          };requestAnimationFrame(sample);
        }""")
        trigger.click()
        dialog = page.locator(f'.room-object-dialog[data-kind="{kind}"]')
        dialog.wait_for(state='visible')
        ready(page)
        page.wait_for_function("document.querySelector('.room-object-dialog').dataset.phase==='open'")
        page.wait_for_timeout(90)
        assert float(dialog.evaluate('(element)=>getComputedStyle(element).opacity')) >= .99, 'Completed panel remained transparent'
        assert dialog.locator('.ro-dashboard-link' if kind == 'monitor' else '.ro-method').count() == 4
        assert dialog.locator('.ro-close').is_visible()
        if mode == 'live':
            assert page.locator('#scene').get_attribute('data-room-focus') == kind
            if kind == 'monitor':
                assert float(page.locator('#scene').get_attribute('data-monitor-power') or 0) > .95
        samples = page.evaluate('window.objectMotionSamples')
        if mode == 'live' and not reduced and kind == 'monitor':
            before_panel = [sample for sample in samples if not sample['panel']]
            assert len(before_panel) >= 3
            assert any(abs(sample['width'] - before_panel[0]['width']) > 5
                       for sample in before_panel), 'Monitor camera did not move before panel appeared'
        page.screenshot(path=str(ROOT / f'qa-room-{variant}-{kind}.png'))
        if kind == 'monitor':
            page.keyboard.press('Escape')
        else:
            dialog.locator('.ro-close').click()
        page.wait_for_selector('.room-object-dialog[open]', state='hidden')
        ready(page)
        if mode == 'live':
            page.wait_for_function("!document.querySelector('#scene').dataset.roomFocus")
            assert float(page.locator('#scene').get_attribute('data-monitor-power') or 0) < .01
        assert trigger.evaluate('(element)=>document.activeElement===element')
        after = trigger.locator('polygon').get_attribute('points')
        # SVG local points measure camera geometry without focus-stroke bounds.
        if mode == 'live':
            before_numbers=[float(value) for pair in initial.split() for value in pair.split(',')]
            after_numbers=[float(value) for pair in after.split() for value in pair.split(',')]
            assert max(abs(a-b) for a,b in zip(before_numbers,after_numbers)) < 2, (initial, after)
        results.append(kind)
    assert not errors, errors
    page.close()
    print('Passed object approach', variant, flush=True)
    return {'variant': variant, 'objects': results, 'pageErrors': errors}


def check_drawer_guides(browser, mode, mobile=False):
    page, errors = new_page(browser, mode, mobile, reduced=True)
    checks = []
    for slug in CATEGORIES:
        drawer = page.locator(f'[data-project-drawer="{slug}"]' if mode == 'live'
                              else f'[data-object="drawer"][data-slug="{slug}"]')
        drawer.scroll_into_view_if_needed()
        drawer.click()
        ready(page)
        close = page.locator('#close-drawer')
        close.wait_for(state='visible')
        box = close.bounding_box()
        assert box['y'] > 90, box
        assert box['x'] >= 0 and box['x'] + box['width'] <= page.viewport_size['width'] + 1, box
        drawer_box = drawer.bounding_box()
        dx = abs((box['x'] + box['width']/2) - (drawer_box['x'] + drawer_box['width']/2))
        dy = abs((box['y'] + box['height']/2) - (drawer_box['y'] + drawer_box['height']/2))
        assert dx < 130 and dy < 160, {'drawer': drawer_box, 'guide': box}
        page.screenshot(path=str(ROOT / ('qa-handle-' + mode + ('-mobile' if mobile else '-desktop') + '-' + slug + '.png')))
        close.click()
        ready(page)
        assert close.is_hidden()
        if mode == 'live':
            assert page.locator('#scene').get_attribute('data-open-slug') == ''
        checks.append(slug)
    assert not errors, errors
    page.close()
    print('Passed handle guides', mode, mobile, flush=True)
    return {'mode': mode, 'mobile': mobile, 'handleGuides': checks, 'pageErrors': errors}


if __name__ == '__main__':
    with sync_playwright() as p:
        browser = p.chromium.launch(channel='msedge', headless=True,
                                    args=['--enable-unsafe-swiftshader'])
        results = [check_objects(browser, 'live'),
                   check_objects(browser, 'poster'),
                   check_objects(browser, 'live', mobile=True, reduced=True),
                   check_objects(browser, 'poster', mobile=True, reduced=True)]
        results += [check_drawer_guides(browser, mode, mobile)
                    for mode in ['poster', 'live'] for mobile in [False, True]]
        browser.close()
    (ROOT / 'qa-room-focus.json').write_text(json.dumps(results, indent=2), encoding='utf-8')
    print(json.dumps(results, indent=2), flush=True)

