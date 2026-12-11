# Adding studies and assigning office categories

The office has three physical cabinets and three wall frames. Each cabinet and
its matching frame open one category. Categories are configured in
`content/office-drawers.json`; projects use their own independent study slugs.
The category `slug` is a stable physical slot ID, not a required project member:

| Stable category ID | Physical model slot |
| --- | --- |
| `karhutla-pulse` | `CabinetKarhutla` / `DrawerKarhutla` |
| `salifort-motors` | `CabinetSalifort` / `DrawerSalifort` |
| `rupiah-index` | `CabinetRupiah` / `DrawerRupiah` |

These IDs match `studio/public/scene.json`, model nodes and click regions. Keep
them unchanged when moving a project. A category can contain any published
study, including a study whose slug differs from its physical ID. Each category
must contain at least one project and no more than its declared `capacity`
(maximum three). Every office project must appear exactly once across the
three `projects` lists. There are no empty categories or placeholder files.

To add a standard study:

1. Add a complete record to `content/studies.json`, using the existing schema:
   `slug`, `title`, `question`, `topic`, `status`, `presentation`, `scope`,
   `evidence`, `links`, `sources` and `credits`. Supply real figures, tables,
   sources, limitations and checked destination links. Existing records are
   schema examples; do not reuse their research claims for a new study.
2. Use a unique lowercase URL segment such as `new-study`, made of letters,
   digits and single separating hyphens. Set `status` to `published`. Put its
   `presentation.figureAsset` in `static/` and keep any additional assets there
   so the build copies them. The three legacy studies `karhutla-pulse`,
   `salifort-motors` and `rupiah-index` remain required because the separate
   evidence exports use those sources. Their input order is unrestricted.
3. Add the new slug to exactly one category's `projects` list in
   `content/office-drawers.json`, within capacity. List order determines the
   file order and the first native destination for its cabinet/frame. It does
   not require the first member to match the category ID.
4. Run `python scripts/test_office_catalog.py`, then `python scripts/build.py`.
   Check the dynamic published-slug audit printed by the build. Every published
   standard study receives `dist/studi/<slug>/index.html`; all are included in
   required-output verification. The office menu is generated from the same
   records. No HTML template, JavaScript project registry or model edit is
   needed to add a standard study within available category capacity.
5. Verify the study through its category cabinet and matching wall frame, its
   menu entry and its native study URL. Check keyboard navigation, the narrow
   viewport and the native link fallback.

`body-performance` is supplied separately by `scripts/body_bundle.py` and its
approved sibling source project. Keep that slug out of `content/studies.json`,
but assign it once in the category JSON like every other office project. Its
standalone premium page and bundled return strip follow `BODY_BUNDLE.md`.

Deployment update, 12 December 2026: the approved 16-file Body source is now
vendored under `content/body-performance/`. The build reads this in-repository
copy so GitHub Actions does not depend on the sibling `apg_project` directory.
Sync approved Body changes into this copy before building the archive.

For example, moving Salifort into the economic category while BodyPerformance
is the only member of the people category requires only these membership
changes (the stable category IDs remain the same):

```json
{
  "version": 1,
  "drawers": [
    {"slug": "karhutla-pulse", "title": "Lingkungan & bahasa", "capacity": 3,
     "projects": ["karhutla-pulse", "new-study"]},
    {"slug": "salifort-motors", "title": "Manusia & organisasi", "capacity": 3,
     "projects": ["body-performance"]},
    {"slug": "rupiah-index", "title": "Ekonomi & pasar", "capacity": 3,
     "projects": ["salifort-motors", "rupiah-index"]}
  ]
}
```

This example assumes a real published `new-study` record exists. It produces
five office projects across the same three cabinets and frames. Both category
anchors carry their stable physical ID and a native link to their first member;
each project's `drawerSlug` identifies the assigned category. The three legacy
graphs remain available through separate `Data <title>` evidence links.

Membership, ordering and new study records require a site rebuild, followed by
the usual deployment; they do not require Blender or new model assets. Category
titles also drive runtime accessible labels. If a category title is changed,
regenerate the matching baked cabinet/frame lettering and preview/render/model
assets through the existing asset workflow so the room's visible labels agree
with its JSON. Changing category membership alone does not need that work.

The fixture tests deep-copy metadata solely in a temporary test workspace.
They add a fifth office project, move Salifort into the Rupiah physical slot,
leave BodyPerformance alone in the people slot, and verify the three category
anchors, dynamic menu entries, source evidence links and mesh assignments.
They also reject overcapacity, empty categories, duplicate/unassigned/unknown
members, invalid physical IDs, duplicate study slugs and unsafe URL segments.
They never run the production build or modify source catalog data.
