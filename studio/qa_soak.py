"""Sustained same-page office QA. Stops at the requested local deadline.

One persistent headless Edge page, normal motion, no reloads. One study roundtrip
and one evidence/room-object dialog every two minutes. Logs each cycle and richer
browser/renderer metrics every ten cycles. This does not alter application files.
"""
import json
import os
import time
import traceback
from datetime import datetime, timedelta, timezone
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
LOG = ROOT / "qa-soak.log"
REPORT = ROOT / "SOAK_REVIEW.md"
WIB = timezone(timedelta(hours=7))
DEADLINE = datetime(2026, 12, 11, 20, 40, tzinfo=WIB)
SLUGS = ["karhutla-pulse", "salifort-motors", "rupiah-index"]
URL = "http://127.0.0.1:8771/?v=7&qa=soak"

STATE = """() => {
  const office = document.querySelector('#office');
  const active = document.activeElement;
  return {
    url: location.href, historyLength: history.length, historyState: history.state,
    readerHidden: document.querySelector('#reader').hidden,
    busy: office.getAttribute('aria-busy'), inert: office.inert,
    ariaHidden: office.getAttribute('aria-hidden'),
    canvasCount: document.querySelectorAll('#scene canvas').length,
    sheetCount: document.querySelectorAll('.transition-sheet').length,
    dialogCount: document.querySelectorAll('dialog').length,
    openDialogs: document.querySelectorAll('dialog[open]').length,
    active: {tag: active?.tagName, object: active?.dataset.object,
      slug: active?.dataset.slug || active?.dataset.projectDrawer,
      disabled: !!active?.disabled, connected: !!active?.isConnected},
    elements: document.querySelectorAll('*').length,
    mode: document.querySelector('#scene').hidden ? 'poster' : 'live'
  };
}"""


def log(kind, **values):
    record = {"timeWIB": datetime.now(WIB).isoformat(), "event": kind, **values}
    text = json.dumps(record, ensure_ascii=False)
    print(text, flush=True)
    with LOG.open("a", encoding="utf-8") as handle:
        handle.write(text + "\n")


def settle(page, study=False):
    page.wait_for_function(
        "want => document.querySelector('#reader').hidden !== want && "
        "document.querySelector('#office').getAttribute('aria-busy') === 'false'",
        arg=study, timeout=25000,
    )


def mode_selector(mode, slug):
    return (f'[data-project-drawer="{slug}"]' if mode == "live" else
            f'[data-object="drawer"][data-slug="{slug}"]')


def switch_mode(page, mode):
    page.locator('.room-menu summary').click()
    page.locator('#live' if mode == 'live' else '#reference').click()
    page.wait_for_function(
        "want => document.querySelector('#scene').hidden !== want", arg=mode == 'live')
    page.locator('.room-menu summary').click()


def metrics(page, cdp):
    gpu = page.evaluate("""() => {
      const canvas=document.querySelector('#scene canvas');
      const gl=canvas.getContext('webgl2') || canvas.getContext('webgl');
      const ext=gl.getExtension('WEBGL_debug_renderer_info');
      return {width:canvas.width,height:canvas.height,
        contextLost:gl.isContextLost(),version:gl.getParameter(gl.VERSION),
        renderer:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)};
    }""")
    return {"renderer": gpu, "heap": cdp.send("Runtime.getHeapUsage"),
            "dom": cdp.send("Memory.getDOMCounters")}


def write_report(started, cycles, failed, last_state, final_metrics, errors, finished=False):
    ended = datetime.now(WIB)
    outcome = "FAILED" if failed else ("PASSED" if finished else "RUNNING")
    REPORT.write_text(
        f"# Sustained office session review\n\n"
        f"Status: **{outcome}**. Started {started.isoformat()}; "
        f"last update {ended.isoformat()}. Deadline: {DEADLINE.isoformat()}.\n\n"
        f"Completed cycles: **{cycles}**. Page errors: **{len(errors)}**.\n\n"
        "One persistent 1440 × 900 headless Edge page, normal motion, one initial "
        "3D load, no reloads. Each cycle exercises one study roundtrip and one "
        "chart/monitor/methods dialog, rotating all three projects at two-minute "
        "intervals. Occasional poster/live switches reuse the same scene. "
        "Checks cover focus, room ARIA/inert recovery, history length, canvas and "
        "dialog counts, and orphan transition sheets.\n\n"
        f"Failure: `{failed}`\n\n"
        "Latest state:\n\n```json\n" + json.dumps(last_state, indent=2) +
        "\n```\n\nBrowser and renderer metrics:\n\n```json\n" +
        json.dumps(final_metrics, indent=2) + "\n```\n\n"
        "Full timestamped records: `qa-soak.log`. Headless GPU rendering uses "
        "Edge's available backend; the renderer string above records the actual "
        "backend rather than assuming physical GPU coverage.\n",
        encoding="utf-8",
    )


def main():
    LOG.write_text("", encoding="utf-8")
    started = datetime.now(WIB)
    cycles = 0
    errors = []
    failed = None
    last_state = {}
    last_metrics = {}
    log("start", pid=os.getpid(), deadline=DEADLINE.isoformat(), url=URL)
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel='msedge', headless=True,
            args=['--enable-unsafe-swiftshader'])
        page = browser.new_page(viewport={"width": 1440, "height": 900},
                                reduced_motion='no-preference')
        page.set_default_timeout(15000)
        page.on('pageerror', lambda error: errors.append(str(error)))
        cdp = page.context.new_cdp_session(page)
        try:
            page.goto(URL, wait_until='networkidle')
            page.wait_for_selector('#scene canvas', timeout=60000)
            page.wait_for_function("document.querySelector('#live').getAttribute('aria-pressed')==='true'")
            page.wait_for_timeout(1200)
            baseline_history = page.evaluate("history.length")
            last_metrics = metrics(page, cdp)
            log("baseline", state=page.evaluate(STATE), metrics=last_metrics)
            next_cycle = time.monotonic()
            mode = 'live'
            while datetime.now(WIB) < DEADLINE:
                if time.monotonic() < next_cycle:
                    # Short chunks process browser events and keep this process interruptible.
                    page.wait_for_timeout(min(5000, (next_cycle-time.monotonic())*1000))
                    if errors:
                        raise AssertionError(f"Page errors during idle: {errors}")
                    continue
                cycle = cycles + 1
                if cycle % 10 == 5:
                    switch_mode(page, 'poster'); mode = 'poster'
                elif cycle % 10 == 6:
                    switch_mode(page, 'live'); mode = 'live'
                slug = SLUGS[(cycle - 1) % len(SLUGS)]
                source = page.locator(mode_selector(mode, slug))
                source.focus()
                page.keyboard.press('Enter')
                settle(page, True)
                assert page.locator('#reader .study-main').evaluate('(el)=>el===document.activeElement')
                assert page.locator('#office').evaluate('(el)=>el.inert && el.getAttribute("aria-hidden")==="true"')
                page.keyboard.press('Tab')
                assert page.locator('#reader').evaluate('(el)=>el.contains(document.activeElement)')
                if cycle % 4 == 0:
                    page.keyboard.press('Escape')
                else:
                    page.locator('#reader .reader-bar a').click()
                settle(page)
                assert source.evaluate('(el)=>el===document.activeElement')
                object_kind = ['chart', 'monitor', 'methods'][(cycle - 1) % 3]
                chart_slug = SLUGS[((cycle - 1) // 3) % len(SLUGS)]
                trigger = (page.locator(f'[data-object="print"][data-slug="{chart_slug}"]')
                           if object_kind == 'chart' else
                           page.locator(f'[data-object="{object_kind}"]'))
                trigger.click()
                page.wait_for_selector('dialog[open]')
                page.keyboard.press('Escape')
                page.wait_for_selector('dialog[open]', state='hidden')
                assert trigger.evaluate('(el)=>el===document.activeElement')
                last_state = page.evaluate(STATE)
                assert not errors, errors
                assert last_state['canvasCount'] == 1, last_state
                assert last_state['sheetCount'] == 0, last_state
                assert last_state['dialogCount'] <= 2, last_state
                assert last_state['openDialogs'] == 0, last_state
                assert last_state['historyLength'] <= baseline_history + 1, last_state
                assert last_state['readerHidden'] and last_state['busy'] == 'false', last_state
                assert not last_state['inert'] and last_state['ariaHidden'] == 'false', last_state
                assert last_state['historyState']['view'] == 'room', last_state
                assert last_state['active']['connected'] and not last_state['active']['disabled'], last_state
                cycles = cycle
                log("cycle-pass", cycle=cycle, slug=slug, chartSlug=chart_slug, mode=mode, object=object_kind,
                    state=last_state)
                if cycle % 10 == 0:
                    last_metrics = metrics(page, cdp)
                    assert not last_metrics['renderer']['contextLost'], last_metrics
                    log("metrics", cycle=cycle, metrics=last_metrics)
                write_report(started, cycles, failed, last_state, last_metrics, errors)
                next_cycle += 120
            last_state = page.evaluate(STATE)
            last_metrics = metrics(page, cdp)
            log("complete", cycles=cycles, state=last_state, metrics=last_metrics, errors=errors)
        except BaseException as error:
            failed = f"{type(error).__name__}: {error}"
            try:
                last_state = page.evaluate(STATE)
                screenshot = ROOT / 'qa-soak-failure.png'
                page.screenshot(path=str(screenshot), full_page=True)
            except Exception:
                screenshot = None
            log("failure", cycles=cycles, error=failed, traceback=traceback.format_exc(),
                screenshot=str(screenshot) if screenshot else None, state=last_state,
                errors=errors)
            raise
        finally:
            write_report(started, cycles, failed, last_state, last_metrics, errors, finished=True)
            browser.close()


if __name__ == '__main__':
    main()
