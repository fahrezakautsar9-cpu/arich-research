"""Verify this local prototype, including its real GLB and loading fallback."""
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
URL = 'http://127.0.0.1:8771/studio/'
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(headless=True, args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport={'width': 1600, 'height': 1080}, device_scale_factor=1)
    page.set_default_timeout(120000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(URL, wait_until='networkidle')
    assert page.locator('#reference-image').evaluate('(img) => img.complete && img.naturalWidth > 0')
    page.screenshot(path=str(ROOT / 'public/browser-reference.png'))
    page.get_by_role('button', name='Lihat 3D', exact=True).click()
    page.wait_for_function("document.querySelector('#status').textContent.startsWith('3D ·')", timeout=120000)
    assert page.locator('#scene canvas').is_visible()
    page.locator('#scene').screenshot(path=str(ROOT / 'public/browser-3d.png'))
    door = page.get_by_role('button', name='Buka lemari', exact=True)
    door.click()
    page.wait_for_function("document.querySelector('#scene').dataset.doorProgress === '1.000'")
    assert page.get_by_role('button', name='Tutup lemari', exact=True).get_attribute('aria-expanded') == 'true'
    page.locator('#scene').screenshot(path=str(ROOT / 'public/browser-door-open.png'))
    page.get_by_role('button', name='Tutup lemari', exact=True).click()
    page.wait_for_function("document.querySelector('#scene').dataset.doorProgress === '0.000'")
    # Reversing during motion must settle at the most recent requested pose.
    door.click()
    page.get_by_role('button', name='Tutup lemari', exact=True).click()
    page.wait_for_function("document.querySelector('#scene').dataset.doorProgress === '0.000'")
    assert door.get_attribute('aria-expanded') == 'false'
    canvas = page.locator('#scene canvas')
    bounds = canvas.bounding_box()
    canvas.click(position={'x': bounds['width'] * 0.42, 'y': bounds['height'] * 0.70})
    page.wait_for_function("document.querySelector('#scene').dataset.doorProgress === '1.000'")
    page.get_by_role('button', name='Tutup lemari', exact=True).click()
    page.wait_for_function("document.querySelector('#scene').dataset.doorProgress === '0.000'")
    page.get_by_role('button', name='Kembalikan sudut pandang').click()
    page.get_by_role('button', name='Render 4K', exact=True).click()
    assert page.locator('#scene').is_hidden()
    page.set_viewport_size({'width': 390, 'height': 844})
    page.screenshot(path=str(ROOT / 'public/browser-mobile.png'))
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.emulate_media(reduced_motion='reduce')
    page.get_by_role('button', name='Lihat 3D', exact=True).click()
    page.wait_for_function("document.querySelector('#status').textContent.startsWith('3D ·')")
    page.get_by_role('button', name='Buka lemari', exact=True).click()
    assert page.locator('#scene').get_attribute('data-door-progress') == '1.000'
    page.get_by_role('button', name='Tutup lemari', exact=True).click()
    page.get_by_role('button', name='Render 4K', exact=True).click()
    page.route('**/office-corner.glb*', lambda route: route.abort())
    page.reload(wait_until='networkidle')
    page.get_by_role('button', name='Lihat 3D', exact=True).click()
    page.wait_for_function("document.querySelector('#status').textContent.includes('belum dapat dimuat')")
    assert page.locator('#scene').is_hidden()
    assert page.locator('#reference-image').is_visible()
    assert not errors, errors
    print('PASS: live GLB, open/close, interrupted reversal, reduced motion, camera reset, render switch, 390px layout, failure fallback, no uncaught JS errors')
    browser.close()
