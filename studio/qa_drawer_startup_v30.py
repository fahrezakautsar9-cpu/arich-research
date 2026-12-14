"""A drawer clicked before the GLB arrives must open in 3D when it is ready."""
import asyncio
import json
import os
from pathlib import Path
from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parent
URL = os.environ.get('OFFICE_QA_URL', 'http://127.0.0.1:8771/?v=30')

async def check(browser, slug, *, mobile=False, cancel=False, poster=False):
    page=await browser.new_page(viewport={'width':820 if mobile else 1440,'height':1180 if mobile else 900}, is_mobile=mobile, has_touch=mobile, reduced_motion='reduce' if mobile or cancel or poster else 'no-preference')
    errors=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    gate,requested=asyncio.Event(),asyncio.Event()
    async def delay_model(route):
        requested.set()
        await gate.wait()
        await route.continue_()
    await page.route('**/office-corner.glb*',delay_model)
    await page.goto(URL,wait_until='domcontentloaded')
    await asyncio.wait_for(requested.wait(),30)
    target=page.locator('[data-object="drawer"][data-slug="'+slug+'"]')
    await (target.tap() if mobile else target.click())
    if cancel:
        await page.keyboard.press('Escape')
    if poster:
        await page.locator('.room-menu summary').click()
        await page.locator('#reference').click()
        await page.locator('.room-menu summary').click()
    gate.set()
    idle="document.querySelector('#office').getAttribute('aria-busy')!=='true'"
    try:
        if poster:
            await page.wait_for_function("document.querySelector('[data-project-file]') && !document.querySelector('#live').disabled")
            assert await page.locator('#scene').is_hidden()
            assert await page.locator('#archive-picker').is_hidden()
        elif cancel:
            await page.wait_for_function("!document.querySelector('#scene').hidden && !document.querySelector('#live').disabled")
            assert await page.locator('#scene').get_attribute('data-open-slug')==''
            assert await page.locator('#archive-picker').is_hidden()
        else:
            await page.wait_for_function("!document.querySelector('#scene').hidden && document.querySelector('#scene').dataset.openSlug==='"+slug+"' && "+idle,timeout=60000)
            assert await page.locator('#archive-picker').is_hidden()
            file=page.locator('[data-project-file="'+slug+'"]')
            assert await file.is_visible()
            await (file.tap() if mobile else file.click())
            await page.wait_for_function("!document.querySelector('#reader').hidden && "+idle)
            await page.locator('#reader [data-office-back]').first.click()
            await page.wait_for_function("document.querySelector('#reader').hidden && "+idle)
            assert await file.is_visible()
            await page.locator('#close-drawer').focus()
            await page.keyboard.press('Enter')
            await page.wait_for_function(idle)
            await page.wait_for_timeout(1200)
            assert await page.locator('#scene').get_attribute('data-open-slug')==''
            assert await page.locator('#close-drawer').is_hidden()
        assert not errors,errors
        result={'slug':slug,'mobile':mobile,'cancel':cancel,'poster':poster,'passed':True,'errors':errors}
        print(json.dumps(result),flush=True)
        return result
    finally:
        await page.close()

async def main():
    async with async_playwright() as p:
        browser=await p.chromium.launch(channel='msedge',headless=True,args=['--enable-unsafe-swiftshader'])
        results=[]
        for slug in ['karhutla-pulse','salifort-motors','rupiah-index']:
            results.append(await check(browser,slug))
        results.append(await check(browser,'karhutla-pulse',mobile=True))
        results.append(await check(browser,'rupiah-index',cancel=True))
        results.append(await check(browser,'rupiah-index',poster=True))
        await browser.close()
        (ROOT/'qa-startup-drawer-v30.json').write_text(json.dumps({'url':URL,'checks':results},indent=2),encoding='utf-8')

if __name__ == "__main__":
    asyncio.run(main())
