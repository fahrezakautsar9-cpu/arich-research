# Sustained office session review

Status: **PASSED**. Started 2026-12-11T19:12:17.012304+07:00; last update 2026-12-11T20:40:00.690261+07:00. Deadline: 2026-12-11T20:40:00+07:00.

Completed cycles: **44**. Page errors: **0**.

One persistent 1440 × 900 headless Edge page, normal motion, one initial 3D load, no reloads. Each cycle exercises one study roundtrip and one chart/monitor/methods dialog, rotating all three projects at two-minute intervals. Occasional poster/live switches reuse the same scene. Checks cover focus, room ARIA/inert recovery, history length, canvas and dialog counts, and orphan transition sheets.

Failure: `None`

Latest state:

```json
{
  "url": "http://127.0.0.1:8771/?v=7&qa=soak#lemari-salifort-motors",
  "historyLength": 3,
  "historyState": {
    "arichOffice": true,
    "view": "room",
    "scroll": 0,
    "selected": "salifort-motors"
  },
  "readerHidden": true,
  "busy": "false",
  "inert": false,
  "ariaHidden": "false",
  "canvasCount": 1,
  "sheetCount": 0,
  "dialogCount": 2,
  "openDialogs": 0,
  "active": {
    "tag": "a",
    "object": "monitor",
    "slug": null,
    "disabled": false,
    "connected": true
  },
  "elements": 247,
  "mode": "live"
}
```

Browser and renderer metrics:

```json
{
  "renderer": {
    "width": 2880,
    "height": 1800,
    "contextLost": false,
    "version": "WebGL 2.0 (OpenGL ES 3.0 Chromium)",
    "renderer": "ANGLE (AMD, AMD Radeon(TM) Graphics (0x00001681) Direct3D11 vs_5_0 ps_5_0, D3D11)"
  },
  "heap": {
    "usedSize": 7829384,
    "totalSize": 11902976,
    "embedderHeapUsedSize": 29177264,
    "backingStorageSize": 7889526
  },
  "dom": {
    "documents": 6,
    "nodes": 3913,
    "jsEventListeners": 121
  }
}
```

Full timestamped records: `qa-soak.log`. Headless GPU rendering uses Edge's available backend; the renderer string above records the actual backend rather than assuming physical GPU coverage.
