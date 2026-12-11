# Evidence desk improvements

Implemented in `public/evidence-desk.js` and `public/evidence-desk.css`.

## Dialog behavior and recovery

- Backdrop dismissal checks the actual dialog bounds and the pointer-down origin. Clicking empty space inside the dialog or dragging from its interior to the backdrop keeps it open.
- The dialog opens immediately with a loading status. Escape and the close button cancel pending presentation; a revision guard prevents an old request from replacing a newer desk or reopening a dismissed desk.
- Closing clears its state synchronously and returns focus to the initiating control. Opening a full study passes the currently selected project exactly once.
- Failed snapshot requests display a retry action and a full-study action. Failed fetch promises are released so retry performs a fresh request.

## Evidence and chart clarity

- Salifort uses a fixed 0–60% scale in both comparison modes. The removed-row exit proportion is 1,580 / 3,008 = 52.53%; the previous 0–30% scale allowed that bar to overflow its track.
- Salifort proportions no longer display a misleading plus sign. Removed-row strip labels and counts come from the aggregate rather than duplicated constants. The selector explicitly names the removed-row view.
- Percentage-point differences use the correct unit without an additional percent sign.
- Karhutla counts use Indonesian integer formatting. Selecting a matrix cell displays its count, row denominator, and share of its starting label. Selection and its detail remain visible when switching initial/final margins.
- Rupiah displays the source period dates and 65-observation coverage from the existing aggregate metadata. It explicitly describes the chart as a same-date endpoint comparison; no daily observations or trajectories are invented.
- Bar axes align with the actual chart track and include a midpoint. Accessible chart descriptions include the fixed scale.

## Access and small screens

- The Indonesian-language dialog is explicitly marked `lang="id"`.
- Scrollable table regions can receive keyboard focus and have accessible names and visible focus indicators.
- Grouped toggles have descriptive names. Matrix details use a polite atomic live region. Rerendered selector controls retain focus without scrolling the desk.
- At widths of 420px and below, labels and values sit above their bars so the plotting area remains legible. Verified at 390px and 320px without dialog/chart horizontal overflow.
- Subtle button hover/focus feedback respects reduced-motion preferences.

## Verification

Used an isolated temporary HTTP harness serving the source JS, CSS, and actual aggregate JSON; did not rebuild or alter generated assets. Chromium Playwright checks passed:

- All three desks load, switch their controls, and expose their real counts.
- Karhutla selected-cell row percentage (1,299 / 11,566 = 11.23%) and selection persist through margin changes.
- Interior whitespace click and inside-to-outside drag preserve the dialog; a backdrop click dismisses it.
- Escape restores focus, including while loading.
- Salifort's 52.53% removed-row bar stays inside the fixed 60% track; the raw-to-unique difference is −7.20 percentage points.
- Rupiah shows 65 observations and switches its endpoint gap from +2.26 to +2.69 percentage points.
- The full-study action calls the intended project once and closes the dialog.
- A held fetch cannot override a newer opening; a held fetch completed after dismissal cannot reopen the dialog.
- A simulated 503 exposes the error state; retry performs a second request and loads the real data.
- No uncaught browser errors; `git diff --check` passes.

Desktop (1280×1000) and narrow-mobile (320×844) screenshots were visually reviewed from temporary files. These checks target the source desk in isolation; integration with the portfolio build remains the main task's verification step.
