"""Serve the generated site beneath its Pages prefix and check application URLs."""
import functools
import json
import os
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
PREFIX = '/arich-research/'


class PrefixHandler(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        route = urlsplit(path).path
        if not route.startswith(PREFIX):
            return str(ROOT / '.missing-release-path')
        return super().translate_path('/' + route[len(PREFIX):])

    def log_message(self, *args):
        pass


def check(browser, base, mode):
    page = browser.new_page(viewport={'width': 1440, 'height': 900},
                            reduced_motion='reduce', timezone_id='Asia/Jakarta')
    errors = []
    failed = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('response', lambda response: failed.append({'url': response.url, 'status': response.status})
            if response.url.startswith(base) and response.status >= 400 else None)
    page.goto(base, wait_until='networkidle')
    expected = os.environ.get('RELEASE_QA_VERSION')
    build = page.locator('#office').get_attribute('data-build')
    if expected:
        assert build == expected, {'expected': expected, 'actual': build}
    if mode == 'live':
        page.locator('.room-menu > summary').click()
        page.locator('#live').click()
        page.locator('.room-menu > summary').click()
        page.wait_for_function("!document.querySelector('#scene').hidden && document.querySelector('#scene canvas')")
    checks = []
    for slug in ['karhutla-pulse', 'salifort-motors', 'rupiah-index', 'body-performance']:
        page.locator('.room-menu > summary').click()
        page.locator(f'[data-project="{slug}"]').click()
        page.wait_for_function("!document.querySelector('#reader').hidden && document.querySelector('#office').getAttribute('aria-busy')==='false'")
        assert '/arich-research/studi/' + slug + '/' in page.url, page.url
        if slug == 'body-performance':
            page.frame_locator('#reader iframe').locator('#isi').wait_for(state='visible')
        page.locator('#reader [data-office-back]').first.click()
        page.wait_for_function("document.querySelector('#reader').hidden && document.querySelector('#office').getAttribute('aria-busy')==='false'")
        page.locator('#close-drawer').focus()
        page.keyboard.press('Enter')
        page.wait_for_function("document.querySelector('#close-drawer').hidden && document.querySelector('#office').getAttribute('aria-busy')==='false'")
        checks.append(slug)
    page.locator('.room-menu > summary').click()
    page.locator('.menu-content [data-phone-open]').click()
    page.wait_for_function("document.querySelector('.office-phone')?.dataset.phase==='open'")
    phone = page.locator('.office-phone')
    assert phone.locator('[data-phone-study]').count() == 4
    answers = []
    for slug in ['karhutla-pulse', 'salifort-motors', 'rupiah-index', 'body-performance']:
        phone.locator(f'[data-phone-study="{slug}"]').click()
        for question in range(3):
            phone.locator(f'[data-phone-question="{question}"]').click()
            page.wait_for_function("""({slug,question}) => {
              const phone=document.querySelector('.office-phone');
              return phone.dataset.answerPhase==='ready' &&
                phone.dataset.study===slug && phone.dataset.question===String(question);
            }""", arg={'slug': slug, 'question': question})
            assert len(phone.locator('.phone-answer').inner_text()) > 60
            answers.append({'slug': slug, 'question': question})
    phone.locator('[data-phone-close]').click()
    page.wait_for_function("document.querySelector('.office-phone').dataset.phase==='closed' && document.querySelector('#office').getAttribute('aria-busy')==='false'")
    assert not errors, errors
    assert not failed, failed
    page.close()
    return {'mode': mode, 'build': build, 'studies': checks, 'phone': True,
            'phoneAnswers': answers, 'pageErrors': errors, 'failedApplicationResponses': failed}


if __name__ == '__main__':
    handler = functools.partial(PrefixHandler, directory=str(ROOT / 'dist'))
    server = ThreadingHTTPServer(('127.0.0.1', 0), handler)
    thread = Thread(target=server.serve_forever, daemon=True)
    thread.start()
    try:
        base = f'http://127.0.0.1:{server.server_port}{PREFIX}'
        with sync_playwright() as p:
            browser = p.chromium.launch(channel='msedge', headless=True,
                                        args=['--enable-unsafe-swiftshader'])
            results = [check(browser, base, 'poster'), check(browser, base, 'live')]
            browser.close()
        (ROOT / 'studio' / 'qa-release-prefix-v20.json').write_text(
            json.dumps(results, indent=2), encoding='utf-8')
        print(json.dumps(results))
    finally:
        server.shutdown()
        server.server_close()
