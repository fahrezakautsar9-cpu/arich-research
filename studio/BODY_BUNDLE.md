# BodyPerformance bundle

`scripts/body_bundle.py` exports `publish_body_study(destination: Path)`. Pass the
build's staging **root**; the function publishes `studi/body-performance/` below
it. Source files come from the sibling `../apg_project/`. The source project is
never edited. The archive must also publish `studio/public/` at `/studio/`.

The explicit copy list is:

- `index.html`, `body-study.css`, `body-study.js`
- `charts_v2/c05_dumbbell_cv1.png`, `charts_v2/c11_forest.png`
- `final_deliverables/output_r/fig2_perbandingan_rho_r.png`
- `final_deliverables/output_r/validasi_cv_bootstrap.csv`
- `final_deliverables/output_r/loading_X_pooled.csv`, `loading_X_adj.csv`,
  `loading_Y_pooled.csv`, `loading_Y_adj.csv` (all in the same output directory)
- `final_deliverables/Artikel_Analisis_Kanonik_BodyPerformance.pdf`
- `final_deliverables/Slide_Analisis_Kanonik_BodyPerformance.pptx`
- `final_deliverables/analisis_kanonik_bodyperformance.R`
- `final_deliverables/bodyPerformance.csv`, `bodyPerformance_clean.csv`

These 16 files cover the six archive links, three figure PNGs, and both
interactive CSV readers. All files must exist and be nonempty before copying.
HTML links and JS URL references must match this manifest, including all four
expanded loading CSV paths. New CSS asset dependencies fail validation for
explicit review. No unrelated source charts, ZIPs, QA captures, or exports are
copied. All copied files except HTML retain their original bytes.

The bundled HTML receives a separate plum/champagne return strip above its
masthead: `← Ruang kantor`, with a native `href="../../"`. Its scoped style uses
responsive horizontal padding and a minimum 44px link height. The three-item
research masthead stays unchanged. This return link works without JavaScript
on the direct study route. The opted-in same-origin iframe bridge removes
only this injected strip because the parent reader already supplies its return
bar. No approved Body source files are edited.

The bundled HTML also receives one deferred script tag:
`../../studio/body-office-bridge.js?v=8`. Its native CSS, JS, figure and download
paths stay relative to the study, including when the office is opened at
`/studio/index.html`. The bridge adds no external dependencies or initial focus
changes. Opening the Body route directly retains its native aubergine/champagne
page and keyboard behavior with the added office return strip.

The bridge activates only inside an iframe with `?office=1` and a verified
same-origin parent. It uses that exact origin as the `postMessage` target;
cross-origin and opaque-origin (`file:`) embedding remain inactive. Escape sends
`{type: 'arich-office-back'}`. Shift+Tab on the first visible tab stop or Tab on
the last sends `{type: 'arich-office-focus-back'}` and prevents browser focus
from leaving the frame by its normal route. The parent must verify both
`event.origin` and `event.source === iframe.contentWindow`, close the reader for
the first message, and move focus to a visible office control for the second.

Inside that embedded mode, a plain left click on a same-document hash link
replaces the child's current history URL, scrolls its target into view, and
focuses that target. A temporary `tabindex="-1"` is removed on blur when needed
to focus a section. It never pushes a child history entry, so the parent's
single Back action can return to the office after multiple section visits.
Modified clicks, downloads, and explicit non-self targets retain their native
behavior. Nonhash links without a download attribute or explicit target (the
article PDF) receive `target="_blank" rel="noopener"` while embedded. Existing
image new-tab targets and download links remain intact. Direct standalone
navigation receives none of these changes.

Accessibility verification:

1. Open the bundled page directly: Tab follows native links, summaries and
   loaded selects; Escape has no office side effect. Initial focus is untouched.
   At 320px, verify the separate office return strip has no horizontal overflow
   and its link remains at least 44px high. Disable JavaScript and follow that
   link to confirm the native root navigation.
2. Open it in the same-origin office iframe with `?office=1`: use the pair
   selector, open loading/validation details, and navigate every control.
   The child return strip must be absent, leaving one parent return bar.
3. Shift+Tab from the skip link and Tab from the footer link must return focus
   to the parent's visible control. Hidden/disabled controls and closed-details
   contents must not become boundaries.
4. Press Escape from a link, summary, and loaded selector; the parent must
   restore focus to the originating cabinet or reader trigger.
5. Check a cross-origin iframe and an iframe without `office=1`: the bridge
   must emit no messages or prevent native keyboard behavior.
6. In the office iframe, click Temuan, Metode, Berkas sumber, and Kembali ke
   awal. Each must scroll/focus its section without increasing browser history
   length. A single browser Back must return the parent to the office. Check
   that the PDF opens in a separate tab and downloads retain their attributes.

Verification passed for the manifest, bytes, nonempty files, relative bridge
resolution and JS syntax. A temporary localhost parent/iframe harness tested
the actual bundled page with Playwright in headless Edge: four section links
updated child hashes and focus without increasing joint history; one Back
removed the iframe; the PDF opened a separate tab; download and image targets
were preserved; Escape and both Tab boundaries reached the parent; direct
standalone links retained native navigation. There were no page errors.

The return strip also passed real 320px Edge tests with JavaScript enabled and
disabled: its native link reached the root, its target height was at least
44px, the three existing masthead links stayed intact, and the page had no
horizontal overflow. In the opted-in 320px iframe, the child strip was removed,
one parent return bar remained, and both parent and child had no overflow.

The running office was also tested through its BodyPerformance menu: four
section links left history length unchanged, and one browser Back removed the
Body iframe. Screen-reader announcements still require the manual checks
above. Parent focus restoration depends on its trusted message handler. The
bridge does not implement a focus trap or move focus when the iframe loads.
Native download/PDF viewers and newly opened image tabs use browser behavior.
