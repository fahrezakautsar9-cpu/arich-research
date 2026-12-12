"""Verify the actual Pages deployment with the shared office interaction checks."""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
from qa_release_prefix_v20 import check

os.environ['RELEASE_QA_VERSION']='21'
base='https://fahrezakautsar9-cpu.github.io/arich-research/'
with sync_playwright() as p:
    browser=p.chromium.launch(channel='msedge',headless=True,args=['--enable-unsafe-swiftshader'])
    results=[check(browser,base,mode) for mode in ['poster','live']]
    page=browser.new_page()
    page.goto(base+'?v=21',wait_until='networkidle')
    page.wait_for_function("document.querySelector('#scene').dataset.gardenLoaded==='true'",timeout=90000)
    assert page.locator('#office').get_attribute('data-build')=='21'
    assets={}
    for name in ['office-daylight.js','garden-view.webp','office-corner-display.webp','office-corner-night-display.webp']:
        response=page.request.get(base+'studio/'+name+'?v=21')
        assert response.ok,(name,response.status)
        assets[name]=dict(status=response.status,bytes=len(response.body()))
    browser.close()
evidence=dict(base=base,build=21,checks=results,gardenLoaded=True,assets=assets,
    deployment='https://github.com/fahrezakautsar9-cpu/arich-research/actions/runs/48930230688')
(Path(__file__).parent/'qa-public-v21.json').write_text(json.dumps(evidence,indent=2),encoding='utf-8')
print(json.dumps(evidence),flush=True)
