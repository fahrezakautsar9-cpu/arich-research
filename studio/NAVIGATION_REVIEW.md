# Navigation and animation review

Review scope: `public/studio.js`, `public/document-flight.js`, `public/office-scene.js`, and `public/studio.css`. Read-only review; application files were not changed by this reviewer. Line references below describe the current working source and may move during implementation.

## Reproduced live finding — fixed and retested

### P2 — The monitor is unreachable in the portrait poster

Reproduced on the published v7 build at `http://127.0.0.1:8771/?v=7`, Chromium/Edge, 390 × 844 viewport, reduced motion. All three study drawers work, but clicking `[data-object="monitor"]` times out because it remains outside the viewport after scrolling all the way right.

`public/studio.css` sets the portrait `.office-viewport` to `width:max(100%,105dvh)`, producing a stage approximately 886 px wide. The 16:9 image and SVG both crop within that stage. At maximum office `scrollLeft=496`, the monitor target's screen rectangle is x=518.78–695.60, entirely beyond the 390 px screen. The methods book is only partly exposed (x=375.66–465.60) but remains clickable.

Suggested change: expose the full 16:9 room in the horizontally pannable portrait stage, such as a width based on `100dvh * 16 / 9`, or provide another visible monitor control. Retest the maximum pan and monitor click after rebuilding.

Retest after root copied the panorama fix to dist: **passed** at 390 × 844. Stage scrollWidth is now 1500 px, initial scrollLeft is 227 px, and the monitor is fully reachable at x=211.90–388.73 after panning. All three drawer roundtrips and both room-object dialogs pass and restore focus. Dialog bounds stay within the screen. Keyboard Tab reaches all eight SVG hotspots with visible focus, automatically scrolling as necessary; the monitor and methods targets are both visible at the final pan. No page errors. This finding is resolved.

## Static finding fixed after initial review

### P3 — A captured camera drag survives the scene becoming noninteractive

`public/office-scene.js:167–170` clears hover state in `setInteractive(false)`, but leaves `pointerStart` intact. The canvas `pointermove` handler at lines 183–187 checks `pointerStart` and touch input, without checking `interactive` or `visible`. Consequently a previously captured drag can continue changing the camera while opening/return animations are running or after switching to the poster.

Reproduction to check live: focus a drawer with the keyboard, hold the primary pointer on empty canvas (which calls `setPointerCapture`), press Enter to open the focused drawer, then continue moving the held pointer. The animation disables interaction, but the existing drag still updates the camera. A similar case is a held canvas pointer followed by keyboard activation of the reference view.

Suggested change: clear the pending drag when disabling interaction or hiding the scene, and guard `pointermove` with `interactive && visible`. Release capture where the pointer ID is retained. This is a minor interaction edge case; ordinary single-pointer operation is unaffected. Root reports this has been fixed; it is no longer an outstanding finding.

## Findings fixed during this review

- Escape during the first 140 ms of the return animation previously called `history.back()` again because the reader was still visible. The current busy-first Escape handling finishes the flight instead.
- Escape during a history-driven study load previously displayed the room while retaining a study history entry and URL. The current cancellation branch replaces the current entry with the room state and restores drawer focus.
- The reader back link previously repeated `history.back()` while the return flight covered the still-visible reader. Its current busy guard finishes animations instead.
- Camera drag clamps previously applied to each drag independently, so repeated gestures could move the camera arbitrarily far. Current code clamps accumulated displacement against the original camera position.

## Verification so far

Executed the current extracted reader-click and Escape callbacks in a Node VM with `busy=true` and a visible reader. Escape plus clicking Back invoked flight finishing twice and invoked `history.back()` zero times. This checks the updated event guards without relying on the old localhost build.

Reviewed cancellation revision checks, fetch abortion, animation rejection handling, reverse keyframe offsets, focus restoration after re-enabling drawer buttons, and `worldToLocal` / quaternion conversion for the moving folio. No additional concrete defect was established in those paths from the current source.

## Live verification of v7

Actual Python Playwright checks on the published build passed:

- All three projects, poster and live: keyboard Enter opens the study, initial study-main focus, Tab/Shift+Tab reader containment, keyboard return, and exact source-control focus restoration.
- Monitor and methods dialogs, poster and live desktop: pointer activation, initial close-button focus, native modal tab navigation, Escape dismissal, and exact source focus return.
- Browser Back followed by Forward during the return cover; Forward interrupted by Escape; seven rapid Escape presses during return. Final room/reader state and URL agree, with no transition sheets or inert room left behind.
- Delaying study fetch by 2.2 seconds and cancelling at 100 ms works in both modes. The delayed result does not reopen the reader, and focus returns to the drawer.
- Double-clicking the reader Back link in both modes returns once without leaving the office.
- Aborting every GLB request falls back to the poster, permits a study roundtrip and both new dialogs, and leaves the room enabled.
- At 390 × 844 with reduced motion, all three study roundtrips restore focus, use no transition sheets, and report no page errors. The monitor failure above was found while continuing this portrait check.

No page errors occurred in these runs. Native dialog tab cycles briefly use the body as the active element between the last and first dialog controls in Chromium; no underlying office control becomes focusable, so this is not reported as a defect.

## Further checks after final assets

- Open all three drawers; interrupt fetch, drawer opening, file lifting, expansion, reader reveal, return cover, contraction, lowering, and drawer closing with Escape.
- Use browser Back/Forward during both outgoing and returning transitions. Verify final URL, room/reader visibility, no orphan transition sheet, and focus on an enabled visible control.
- Repeat with reduced motion, resize during flight, and tab visibility changes.
- Navigate every reader with Tab/Shift+Tab and return with both keyboard and pointer.
- Compare projected targets and file corners with the actual new meshes under maximum camera drag and in portrait/mobile view. The previous GLB is not suitable evidence for the new geometry.
