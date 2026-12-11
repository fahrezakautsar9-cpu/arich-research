# Category cabinet and frame artwork

The three physical cabinets retain their original lead slugs, mesh group names, positions, dimensions, camera, and click-region coordinates. Visible category titles now come from `content/office-drawers.json` for all three cabinets: Lingkungan & bahasa, Manusia & organisasi, and Ekonomi & pasar.

`build_corner.py` uses each category title for the two cabinet-header lines and the active drawer's paper label. Uppercase headers split at ` & `, retaining the ampersand on the second line. Text fitting keeps a future title within the existing label boundaries. Existing research dossier papers, furniture, books, lamp, and materials are preserved.

The three wall frames retain their exact frame/mount geometry and click quads. Their former research questions, charts, statistics, dates, and project-name headings have been removed. Each sign now contains its category title on two uppercase lines, a narrow signature line in the cabinet's existing category tone, an original geometric index-folder motif, and the instruction `BUKA LACI · PILIH MAP`. No research names or membership counts are baked into these signs, so assigning another research file to an existing category requires only catalog/runtime content updates.

All new wall objects retain an `Archive` or `Print` name prefix and therefore remain in the `Prints` static group. `bake_corner.py` accepts repeated or comma-separated `--rebake` names, validates them against actual static groups, and reuses the other existing atlas files. The changed static groups are `CabinetKarhutla`, `CabinetSalifort`, `CabinetRupiah`, and `Prints`. Dynamic drawer and file groups are freshly exported as before. The `Prints` origin is explicitly held at its legacy position so a changed heading position cannot move the exported group's transform.

## Build commands

Started 12 December 2026, 00:21:20 Asia/Jakarta, using Blender 4.3, hidden background processes and four threads per process. Rendering and baking use separate logs. Only render mode saves `office-corner.blend`; bake mode does not save the blend file.

```powershell
& 'C:/Program Files/Blender Foundation/Blender 4.3/blender.exe' --background --threads 4 --python 'studio/build_corner.py' -- --mode render
& 'C:/Program Files/Blender Foundation/Blender 4.3/blender.exe' --background --threads 4 --python 'studio/build_corner.py' -- --mode bake --rebake CabinetKarhutla,CabinetSalifort,CabinetRupiah,Prints
& 'C:/Program Files/Blender Foundation/Blender 4.3/blender.exe' --background --threads 4 --python 'studio/build_corner.py' -- --mode bake --rebake ,
& 'C:/Program Files/Blender Foundation/Blender 4.3/blender.exe' --background --threads 4 --python 'studio/build_corner.py' -- --mode bake --rebake Prints
```

These equivalent commands are shown from the repository root. Actual process launches use `Start-Process -WindowStyle Hidden` with the absolute script path, `studio` as the working directory, and stdout/stderr redirects. Render logs: `render-v9-categories.log`, `render-v9-categories.err.log`. Bake logs: `bake-v9-categories.log`, `bake-v9-categories.err.log`. The third command was an intermediate cached export after fixing the `Prints` origin; it was superseded by the fourth command because live QA found a UV mismatch. The final command rebakes only `Prints` with its final origin and exports in that same run. Final repair logs: `bake-v9-prints-repair.log`, `bake-v9-prints-repair.err.log`. An explicitly empty comma selection (`--rebake ,`) means reuse all existing atlases; it is valid only when their generated UV coordinates are unchanged. Omitting `--rebake` still bakes everything.

## Verification

- Python compilation of both source scripts passed before launching Blender.
- Render completed in 8 minutes 33.21 seconds, saved `public/office-corner-4k.png` at 00:29:57 on 12 December 2026, and exited. The PNG is exactly 3840 × 2160 pixels and 10,019,225 bytes. SHA-256: `1d76483e365387bc4cefdb6ecbc3b56775aa83120fb25bdfa790441b5b718d90`.
- Bake logs contain `BAKE_START` and `BAKE_DONE` for exactly the four intended groups. Both bake and cached export logs contain `OFFICE_EXPORT_COMPLETE` and `Blender quit`. All three stderr logs are empty; all three launched process IDs had exited before handoff.
- Final repaired `public/office-corner.glb` is valid GLB, 15,251,736 bytes, with every original cabinet, drawer, and file group. All 14 node names/transforms, camera metadata, cabinet positions, and click-region arrays compare exactly equal to the captured prior version. SHA-256: `33be2d3ed6294c40bd64225008cc1cef4f1d8a0681d3a1d654d3a886cedb6e52`.
- Manifest and actual images agree: the four changed atlases, Room, and Workstation are 2048 × 2048; Floor is 4096 × 4096. Exactly the four requested atlas hashes changed. Room, Floor, Workstation, and the three unused legacy cabinet atlas caches retain their prior hashes.
- Inspected the rendered room at 1920 × 1080 for visual review: all three frames and cabinet headers show complete category titles; signs contain only category/index navigation artwork, and the room furniture and composition remain intact. The review image was generated in the system temporary directory; the full source poster was preserved.

| Changed atlas | Prior SHA-256 | New SHA-256 |
| --- | --- | --- |
| `cabinetkarhutla-lightmap.png` | `09D35ACC971DE68D24FC8CE72DED83946CF58EEE41B0BAAACEA622BCFAF66E5A` | `B74DE4137C4CF9567EBB9B9CA50948B1A8603319055CC8B566041C2CE9903B8F` |
| `cabinetrupiah-lightmap.png` | `5BFB1701731845415235A28E236F8269892C5368CF516033EAA6C8A98EEE84EE` | `271B60057F53B1C8F6008791805607F8ACFC4926310EBA8C539B007F8EFE87B5` |
| `cabinetsalifort-lightmap.png` | `802ACA1F6854CF1DECD37C5DD71351B8CB391F41201629DBD1D766C2FD5E0C0D` | `5C03CE8C2F32051D672C3F2F2D804C72C2B6ABE0BBFE1219A741FCEC4DB26ABF` |
| `prints-lightmap.png` | `9F7996DAC11BC7C651EF9401C76735A15A60A5F4B05F74254C188F2100102416` | `267C57AFC60EFB79E8A63D4827A26615E2DAA0FB2AE63429D6BAD3D49BB119BC` |

## Live texture diagnosis and repair

The first live screenshot (`qa-live.png`) showed faint duplicate category titles, dark folder insets, and stray category-color fragments on the wall brand, while the 4K source poster was clean. Those artifacts affected the `Prints` texture group across unrelated surfaces, demonstrating a UV/atlas mismatch rather than expected self-shadowing or duplicate title geometry.

The intermediate cached export pinned the group origin but regenerated smart-projected UV coordinates after changing local coordinates. Reusing the earlier `Prints` atlas then sampled the wrong portions of that atlas. Matching node transforms and image hashes did not validate the UV-to-image mapping.

At 00:37:51 Asia/Jakarta, a hidden four-thread Blender process ran the final `--mode bake --rebake Prints` command. It rebaked only `Prints` with the final pinned origin and exported immediately afterward; no cached re-export followed. The log contains `BAKE_START Prints`, `BAKE_DONE Prints`, `OFFICE_EXPORT_COMPLETE`, and `Blender quit`; stderr is empty and the process exited.

Final verification loaded the actual source GLB into a live 1440 × 900 browser view using a request override, before relying on a publish. `qa-category-prints-repair.png` shows clean single category titles, cream folder insets, intact colored outlines/signature rules, and clean wall-brand lettering. No page errors occurred. Only `prints-lightmap.png` changed from the intermediate export; all other nine atlas caches, the source poster hash, node transforms, camera metadata, and room regions remained unchanged.
