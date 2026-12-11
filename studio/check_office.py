"""Check office navigation through its normal links, GLB, and native deep links."""
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
expect.set_options(timeout=120000)

root=Path(__file__).resolve().parent
url='http://127.0.0.1:8771/'
projects=[('karhutla-pulse','KarhutlaPulse'),('salifort-motors','Salifort Motors'),('rupiah-index','Rupiah Index')]
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    context=browser.new_context(viewport={'width':1440,'height':1050},reduced_motion='reduce')
    page=context.new_page()
    page.set_default_timeout(120000)
    errors=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.goto(url,wait_until='networkidle')
    assert page.locator('[data-project]').count()==3
    for slug,title in projects:
        page.locator('[data-project="'+slug+'"]').click()
        expect(page.locator('#reader')).to_be_visible()
        expect(page.locator('#reader h1')).to_have_text(title)
        page.keyboard.press('Shift+Tab')
        assert page.locator('.reader-bar a').evaluate('(x)=>x===document.activeElement')
        assert '/studi/'+slug+'/' in page.url
        assert page.locator('#reader iframe').count()==0
        assert page.locator('#reader .study-block').count()>=4
        page.locator('.reader-bar a').click()
        page.wait_for_function("document.activeElement?.dataset.project === '"+slug+"'")
        expect(page.locator('#reader')).to_be_hidden()
    page.go_forward()
    expect(page.locator('#reader')).to_be_visible()
    expect(page.locator('#reader h1')).to_have_text('Rupiah Index')
    page.go_back()
    page.wait_for_function("document.activeElement?.dataset.project === 'rupiah-index'")
    page.set_viewport_size({'width':390,'height':844})
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.screenshot(path=str(root/'public/office-mobile.png'))
    # Fetch failure preserves the office and exposes a real direct link.
    failure=context.new_page()
    failure.set_default_timeout(120000)
    failure.route('**/studi/salifort-motors/',lambda route:route.abort())
    failure.goto(url,wait_until='networkidle')
    failure.locator('[data-project="salifort-motors"]').click()
    expect(failure.locator('#status a')).to_have_text('Buka halaman langsung')
    expect(failure.locator('#reader')).to_be_hidden()
    assert failure.locator('#office').evaluate('(x)=>!x.inert')
    failure.close()
    fallback=context.new_page()
    fallback.set_default_timeout(120000)
    fallback.route('**/office-corner.glb*',lambda route:route.abort())
    fallback.goto(url,wait_until='networkidle')
    fallback.get_by_role('button',name='Ruang 3D',exact=True).click()
    expect(fallback.locator('#status')).to_contain_text('3D belum dapat dimuat')
    fallback.locator('[data-project="karhutla-pulse"]').click()
    expect(fallback.locator('#reader')).to_be_visible()
    fallback.close()
    alias=context.new_page()
    alias.set_default_timeout(120000)
    alias.goto(url+'studio/',wait_until='networkidle')
    alias.locator('[data-project="salifort-motors"]').click()
    expect(alias.locator('#reader h1')).to_have_text('Salifort Motors')
    alias.locator('.reader-bar a').click()
    alias.wait_for_function("document.activeElement?.dataset.project === 'salifort-motors'")
    assert '/studio/' in alias.url
    alias.close()
    # No JavaScript still gives every study its real HTML entry point.
    native=browser.new_context(java_script_enabled=False,viewport={'width':390,'height':844})
    direct=native.new_page()
    direct.goto(url)
    direct.locator('[data-project="karhutla-pulse"]').click()
    expect(direct.locator('main.study-main h1')).to_have_text('KarhutlaPulse')
    direct.locator('.topbar .back-pill').click()
    expect(direct.locator('[data-project]')).to_have_count(3)
    native.close()
    # Live 3D, animation, forward/back and refresh use the same published URLs.
    live=browser.new_context(viewport={'width':1440,'height':1050})
    visual=live.new_page()
    visual.set_default_timeout(120000)
    visual.on('pageerror',lambda error:errors.append(str(error)))
    visual.goto(url,wait_until='networkidle')
    expect(visual.locator('#scene canvas')).to_be_visible()
    visual.locator('#scene').screenshot(path=str(root/'public/office-three-cabinets.png'))
    visual.evaluate("window.__sawSheet=false; new MutationObserver(()=>{const sheet=document.querySelector('.transition-sheet');if(sheet){window.__sawSheet=true;window.__sheetSize=[sheet.clientWidth,sheet.clientHeight]}}).observe(document.body,{childList:true})")
    visual.locator('[data-project="karhutla-pulse"]').click()
    visual.wait_for_function("document.querySelector('#scene').dataset.openSlug === 'karhutla-pulse'")
    expect(visual.locator('#reader')).to_be_visible()
    expect(visual.locator('.transition-sheet')).to_have_count(0)
    assert visual.evaluate('window.__sawSheet')
    assert visual.evaluate('window.__sheetSize')==[1440,1050]
    visual.screenshot(path=str(root/'public/office-study.png'))
    visual.locator('.reader-bar a').click()
    visual.wait_for_function("document.activeElement?.dataset.project === 'karhutla-pulse'")
    assert visual.locator('#scene').get_attribute('data-open-slug')==''
    # All cabinets can enter their own study while keeping one selected drawer.
    for slug,title in projects[1:]:
        visual.locator('[data-project="'+slug+'"]').click()
        expect(visual.locator('#reader h1')).to_have_text(title)
        visual.locator('.reader-bar a').click()
        visual.wait_for_function("document.activeElement?.dataset.project === '"+slug+"'")
    visual.locator('[data-project="rupiah-index"]').click()
    expect(visual.locator('#reader')).to_be_visible()
    visual.reload(wait_until='networkidle')
    expect(visual.locator('main.study-main h1')).to_have_text('Rupiah Index')
    assert visual.locator('#reader').count()==0
    visual.locator('.topbar .back-pill').click()
    expect(visual.locator('[data-project]')).to_have_count(3)
    assert not errors,errors
    browser.close()
print('PASS: three study routes, drawer+paper transition, return focus, Back/Forward, native refresh, no-JS links, fetch failure, mobile layout, no uncaught JS errors')
