"""Publish the approved standalone BodyPerformance page into an archive build."""

from html.parser import HTMLParser
from pathlib import Path
import re
import shutil
from urllib.parse import unquote, urlsplit


BODY_SOURCE = Path(__file__).resolve().parents[1] / "content" / "body-performance"
BODY_ROUTE = Path("studi/body-performance")
BRIDGE_URL = "../../studio/body-office-bridge.js?v=8"
OFFICE_HOME_STYLE = """  <style data-office-home-style>
    [data-office-home-bar] {background:#2c1928;color:#e7caa5;border-bottom:1px solid #715366;padding:4px clamp(16px,4vw,48px)}
    [data-office-home-bar] a {display:inline-flex;align-items:center;min-height:44px;max-width:100%;color:inherit;font:14px/1.5 "Segoe UI",Arial,sans-serif;text-decoration:none}
    [data-office-home-bar] a:hover {color:#faf7f4;text-decoration:underline}
    [data-office-home-bar] a:focus-visible {outline:2px solid #e7caa5;outline-offset:2px}
  </style>
"""
OFFICE_HOME_NAV = """
  <nav data-office-home-bar aria-label="Kembali ke ruang kantor"><a data-office-home href="../../">← Ruang kantor</a></nav>"""

# Keep this explicit: do not publish the source project's other analyses,
# archives, screenshots, or intermediate exports.
BODY_FILES = (
    "index.html",
    "body-study.css",
    "body-study.js",
    "charts_v2/c05_dumbbell_cv1.png",
    "charts_v2/c11_forest.png",
    "final_deliverables/output_r/fig2_perbandingan_rho_r.png",
    "final_deliverables/output_r/validasi_cv_bootstrap.csv",
    "final_deliverables/output_r/loading_X_pooled.csv",
    "final_deliverables/output_r/loading_X_adj.csv",
    "final_deliverables/output_r/loading_Y_pooled.csv",
    "final_deliverables/output_r/loading_Y_adj.csv",
    "final_deliverables/Artikel_Analisis_Kanonik_BodyPerformance.pdf",
    "final_deliverables/Slide_Analisis_Kanonik_BodyPerformance.pptx",
    "final_deliverables/analisis_kanonik_bodyperformance.R",
    "final_deliverables/bodyPerformance.csv",
    "final_deliverables/bodyPerformance_clean.csv",
)


class _References(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.files: set[str] = set()

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        for name, value in attrs:
            if name in {"href", "src"} and value:
                url = urlsplit(value)
                if not url.scheme and not url.netloc and url.path:
                    self.files.add(unquote(url.path).removeprefix("./"))


def _validate_source() -> str:
    missing = [name for name in BODY_FILES
               if not (BODY_SOURCE / name).is_file() or (BODY_SOURCE / name).stat().st_size == 0]
    if missing:
        raise ValueError("BodyPerformance source files missing or empty: " + ", ".join(missing))

    markup = (BODY_SOURCE / "index.html").read_text(encoding="utf-8")
    references = _References()
    references.feed(markup)
    script = (BODY_SOURCE / "body-study.js").read_text(encoding="utf-8")
    # Current JS has one static URL and a four-file loading URL family.
    for quote, path in re.findall(r"new URL\(\s*(['\"`])(.*?)\1", script):
        if "${" in path:
            if path != "./final_deliverables/output_r/loading_${set}_${model}.csv":
                raise ValueError(f"BodyPerformance has an unknown dynamic asset URL: {path}")
            references.files.update(
                f"final_deliverables/output_r/loading_{group}_{model}.csv"
                for group in ("X", "Y") for model in ("pooled", "adj")
            )
        else:
            references.files.add(path.removeprefix("./"))
    expected = set(BODY_FILES) - {"index.html"}
    if references.files != expected:
        raise ValueError(
            "BodyPerformance asset manifest differs from HTML/JS references; "
            f"unlisted={sorted(references.files - expected)}, "
            f"unreferenced={sorted(expected - references.files)}"
        )
    # The approved stylesheet is self-contained. Fail rather than silently
    # missing a future font/image dependency outside the explicit manifest.
    css = (BODY_SOURCE / "body-study.css").read_text(encoding="utf-8")
    if re.search(r"\burl\s*\(|@import\b", css, re.IGNORECASE):
        raise ValueError("BodyPerformance CSS has a new asset dependency; update its manifest validation")
    if markup.count("</head>") != 1:
        raise ValueError("BodyPerformance HTML must contain exactly one closing head tag")
    if len(re.findall(r"<body\b[^>]*>", markup)) != 1:
        raise ValueError("BodyPerformance HTML must contain exactly one opening body tag")
    return markup


def publish_body_study(destination: Path) -> None:
    """Copy required Body files under a staging root, preserving native URLs.

    All source validation happens before writes. The caller publishes the
    studio/public tree separately, including body-office-bridge.js.
    """
    markup = _validate_source()
    output = Path(destination) / BODY_ROUTE
    for name in BODY_FILES:
        target = output / name
        target.parent.mkdir(parents=True, exist_ok=True)
        if name == "index.html":
            bridge = f'  <script defer src="{BRIDGE_URL}"></script>\n'
            bundled = markup.replace("</head>", OFFICE_HOME_STYLE + bridge + "</head>")
            bundled = re.sub(r"(<body\b[^>]*>)", lambda match: match[1] + OFFICE_HOME_NAV, bundled, count=1)
            target.write_text(bundled, encoding="utf-8")
        else:
            shutil.copy2(BODY_SOURCE / name, target)
