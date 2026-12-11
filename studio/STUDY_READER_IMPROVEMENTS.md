# Study reader improvements

Changed only `static/site.css`. All additions are scoped to `.office-reader`; the standalone study pages and office scene retain their existing styles and content.

## Changes

- Improved reading rhythm with a restrained serif heading scale, balanced headings, larger question text, generous paragraph leading, and clearer spacing between sections. The existing warm paper/ink colors and each study's accent remain intact.
- Main findings retain the study-colored margin rule. Finding text has more breathing room; coverage and period metadata sit below a fine divider on separate lines.
- Long dashboard link labels wrap comfortably inside their buttons. Link verification dates appear on their own line.
- Method and interpretation sections have quiet top rules; provenance rows have individual separators. These help readers scan evidence, qualifications, and sources without adding new panels or changing claims.
- Figures retain readable SVG details on phones with a 640px minimum image width inside a horizontally scrollable figure. At narrow widths, an explicit Indonesian hint explains panning. Captions remain aligned with the viewport while the chart pans.
- Four-column evidence tables retain a 700px minimum width rather than compressing all columns into a phone screen. They scroll within their own frame, show an Indonesian panning hint, use spacious cells, subtle alternate rows, tabular figures, and wrapping multi-metric values.
- Source links keep underlines and study-accent colors. Hover increases underline thickness; keyboard focus is clearly outlined on links, disclosure controls, and scrollable evidence regions.
- Claim-reference disclosures have a 48px summary target and visible plus/minus state markers. Expanded references have a divider and more legible list spacing.
- Improved long-token wrapping in provenance/links and preserved safe-area bottom padding. A stable reader scrollbar gutter avoids width jumps.
- Reader anchor targets have sticky-header clearance. Reduced-motion users retain immediate scrolling; no animation was added.

## Verification

Served the existing generated `dist` through a temporary isolated HTTP server, overriding only the `static/site.css` response with the edited source. No build or generated asset edits were performed.

Chromium Playwright checks passed:

- All three actual study readers open through the portfolio menu at 1440×1050, receive their expected content focus, and load their genuine SVG figures.
- The reader has no horizontal overflow at desktop, 390×844, or 320×844. Wide evidence stays inside its own figure/table scrolling region.
- Mobile charts preserve at least 640px of rendering width; figures and tables pan horizontally to their final columns/details.
- Keyboard focus has a visible outline. Enter opens/closes claim references and the visible disclosure indicator follows the open state.
- Source links remain underlined; reduced-motion scrolling computes to `auto`.
- A standalone study page retains its original image sizing, confirming the additions do not escape the reader scope.
- No uncaught JavaScript errors; added CSS blocks are balanced and `git diff --check` passes.

Visually reviewed temporary screenshots of the Salifort desktop reader and Rupiah mobile introduction, graph, and table. The graph's title, ticks, and legend remain readable at a panned phone width; table notes are legible when their columns are brought into view. Browser-generated screenshots remain in the temporary directory rather than the project.
