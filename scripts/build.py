import html
import json
import pathlib
import shutil
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
DATA_PATH = ROOT / "content" / "studies.json"
STATIC_DIR = ROOT / "static"
DIST_DIR = ROOT / "dist"
STAGING_DIR = ROOT / ".dist_staging"

EXPECTED_SLUGS = ["karhutla-pulse", "salifort-motors", "rupiah-index"]
GENERIC_URLS = {"https://github.com", "https://github.com/", "http://localhost", "#"}


def esc(value: object) -> str:
    return html.escape(str(value), quote=True)


def validate_url(url: object, context: str) -> str:
    if not isinstance(url, str) or not url.strip():
        raise ValueError(f"URL kosong pada {context}")
    cleaned = url.strip()
    if cleaned in GENERIC_URLS or not cleaned.startswith("https://"):
        raise ValueError(f"URL tidak valid atau generik pada {context}: {cleaned}")
    return cleaned


def validate_studies(rows: list[dict]) -> list[dict]:
    if not isinstance(rows, list):
        raise ValueError("content/studies.json harus berupa array JSON")

    seen: set[str] = set()
    published: list[dict] = []
    for idx, row in enumerate(rows):
        slug = row.get("slug")
        if not isinstance(slug, str) or not slug.strip():
            raise ValueError(f"Slug kosong pada indeks {idx}")
        if slug in seen:
            raise ValueError(f"Slug duplikat terdeteksi: {slug}")
        seen.add(slug)
        if row.get("status") == "published":
            published.append(row)

    published_slugs = [r["slug"] for r in published]
    if published_slugs != EXPECTED_SLUGS:
        raise ValueError(
            f"Urutan/daftar slug terbit harus tepat {EXPECTED_SLUGS}, ditemukan {published_slugs}"
        )

    for row in published:
        slug = row["slug"]
        for req in ("title", "question", "topic", "presentation", "scope", "evidence", "links", "sources", "credits"):
            if not row.get(req):
                raise ValueError(f"Bagian wajib '{req}' hilang pada {slug}")

        pres = row["presentation"]
        fig_rel = pres.get("figureAsset", "")
        if not fig_rel or not (ROOT / fig_rel).is_file():
            raise ValueError(f"Aset figur tidak ditemukan untuk {slug}: {fig_rel}")

        ev = row["evidence"]
        for field in ("finding", "method", "limitations", "caption", "alt"):
            if not str(ev.get(field, "")).strip():
                raise ValueError(f"Field evidence.{field} kosong pada {slug}")

        table = ev.get("table")
        if not isinstance(table, list) or not table:
            raise ValueError(f"evidence.table wajib diisi pada {slug}")
        for r_idx, t_row in enumerate(table):
            if not str(t_row.get("metric", "")).strip() or not str(t_row.get("value", "")).strip():
                raise ValueError(f"Baris tabel {r_idx} tidak lengkap pada {slug}")
            if not str(t_row.get("unit", "")).strip():
                raise ValueError(f"Satuan (unit) hilang pada tabel baris {r_idx} di {slug}")

        claims = ev.get("claimRefs")
        if not isinstance(claims, list) or not claims:
            raise ValueError(f"evidence.claimRefs (rujukan sumber klaim) kosong pada {slug}")
        for c in claims:
            if not str(c.get("claim", "")).strip() or not str(c.get("sourceRef", "")).strip():
                raise ValueError(f"claimRefs tidak lengkap pada {slug}")

        links = row["links"]
        validate_url(links.get("dashboardUrl"), f"{slug}.links.dashboardUrl")
        validate_url(links.get("fallbackUrl"), f"{slug}.links.fallbackUrl")
        if not str(links.get("checkedDate", "")).strip():
            raise ValueError(f"links.checkedDate wajib diisi pada {slug}")

        sources = row["sources"]
        if not isinstance(sources, list) or not sources:
            raise ValueError(f"sources kosong pada {slug}")
        for s_idx, src in enumerate(sources):
            if not str(src.get("label", "")).strip():
                raise ValueError(f"Label sumber {s_idx} kosong pada {slug}")
            validate_url(src.get("url"), f"{slug}.sources[{s_idx}]")

    return published


def format_period(scope: dict) -> str:
    start = scope.get("startDate")
    end = scope.get("endDate")
    if start and end:
        base = f"{start} s.d. {end}"
    else:
        base = "Periode pengumpulan tidak diketahui (null)"
    return f"{base} · Diverifikasi {scope.get('verifiedDate', '-')}"


def render_study_page(row: dict) -> str:
    slug = row["slug"]
    pres = row["presentation"]
    scope = row["scope"]
    ev = row["evidence"]
    links = row["links"]
    credits = row["credits"]

    table_rows = "".join(
        f"<tr>"
        f"<td>{esc(r['metric'])}</td>"
        f"<td class=\"num\">{esc(r['value'])}</td>"
        f"<td>{esc(r['unit'])}</td>"
        f"<td>{esc(r.get('note', ''))}</td>"
        f"</tr>"
        for r in ev["table"]
    )

    sim_html = ""
    if ev.get("simulation"):
        sim = ev["simulation"]
        items = "".join(f"<li>{esc(a)}</li>" for a in sim.get("assumptions", []))
        sim_html = (
            f"<section class=\"study-block simulation-block\" aria-labelledby=\"sim-heading\">"
            f"<h2 id=\"sim-heading\">{esc(sim['title'])}</h2>"
            f"<p>{esc(sim['summary'])}</p>"
            f"<ul>{items}</ul>"
            f"</section>"
        )

    sources_html = "".join(
        f"<li><a href=\"{esc(s['url'])}\" target=\"_blank\" rel=\"noopener noreferrer\">{esc(s['label'])} ↗</a></li>"
        for s in row["sources"]
    )
    claims_html = "".join(
        f"<li><strong>{esc(c['claim'])}</strong> — <span>{esc(c['sourceRef'])}</span></li>"
        for c in ev["claimRefs"]
    )

    meta_desc = f"{row['question']} {ev['finding']}"

    return f"""<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>{esc(row['title'])} · The Arich Research</title>
  <meta name="description" content="{esc(meta_desc)}">
  <meta property="og:type" content="article">
  <meta property="og:title" content="{esc(row['title'])} · The Arich Research">
  <meta property="og:description" content="{esc(meta_desc)}">
  <link rel="stylesheet" href="../../static/site.css">
</head>
<body class="study-page" style="--study-accent: {esc(pres['accent'])};">
  <a class="skip-link" href="#konten-studi">Langsung ke isi studi</a>
  <header class="topbar">
    <div class="topbar-inner">
      <a class="back-pill" href="../../#lemari-{esc(slug)}">← Kembali ke lemari</a>
    </div>
  </header>

  <main id="konten-studi" class="study-main" tabindex="-1">
    <header class="study-hero">
      <p class="eyebrow">{esc(row['topic'])} · {esc(pres['cabinetName'])}</p>
      <h1>{esc(row['title'])}</h1>
      <p class="study-question">{esc(row['question'])}</p>

      <div class="finding-card">
        <p class="finding-label">Temuan utama</p>
        <p class="finding-text">{esc(ev['finding'])}</p>
        <p class="scope-line">
          <span><strong>Cakupan:</strong> {esc(scope['denominator'])}</span>
          <span><strong>Periode:</strong> {esc(format_period(scope))}</span>
        </p>
      </div>

      <div class="cta-row">
        <a class="btn-primary" href="{esc(links['dashboardUrl'])}" target="_blank" rel="noopener noreferrer">{esc(links['dashboardLabel'])} ↗</a>
        <a class="btn-secondary" href="{esc(links['fallbackUrl'])}" target="_blank" rel="noopener noreferrer">{esc(links['fallbackLabel'])} ↗</a>
        <span class="check-note">Tautan diperiksa {esc(links['checkedDate'])}</span>
      </div>
    </header>

    <figure class="evidence-figure">
      <img src="../../{esc(pres['figureAsset'])}" alt="{esc(ev['alt'])}" width="720" height="420">
      <figcaption>{esc(ev['caption'])}</figcaption>
    </figure>

    <section class="study-block" aria-labelledby="tabel-heading">
      <h2 id="tabel-heading">Ringkasan angka dan satuan</h2>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th scope="col">Ukuran</th>
              <th scope="col" class="num">Nilai</th>
              <th scope="col">Satuan / Penyebut</th>
              <th scope="col">Catatan</th>
            </tr>
          </thead>
          <tbody>
            {table_rows}
          </tbody>
        </table>
      </div>
    </section>

    <div class="study-grid">
      <section class="study-block" aria-labelledby="metode-heading">
        <h2 id="metode-heading">Metode</h2>
        <p>{esc(ev['method'])}</p>
      </section>

      <section class="study-block" aria-labelledby="batas-heading">
        <h2 id="batas-heading">Batas interpretasi</h2>
        <p>{esc(ev['limitations'])}</p>
      </section>
    </div>

    {sim_html}

    <section class="study-block" aria-labelledby="cakupan-heading">
      <h2 id="cakupan-heading">Sumber data dan unit analisis</h2>
      <dl class="scope-dl">
        <div><dt>Unit observasi</dt><dd>{esc(scope['unit'])}</dd></div>
        <div><dt>Provenans</dt><dd>{esc(scope['provenance'])}</dd></div>
        <div><dt>Snapshot data</dt><dd>{esc(scope.get('snapshotDate') or 'Tidak tersedia')}</dd></div>
        <div><dt>Catatan cakupan</dt><dd>{esc(scope['note'])}</dd></div>
      </dl>
    </section>

    <section class="study-block" aria-labelledby="sumber-heading">
      <h2 id="sumber-heading">Sumber dan rujukan klaim</h2>
      <ul class="source-list">{sources_html}</ul>
      <details class="claims-details">
        <summary>Rujukan angka per klaim</summary>
        <ul>{claims_html}</ul>
      </details>
    </section>

    <footer class="study-footer">
      <div class="credits-box">
        <p><strong>Kredit penyusun:</strong> {esc(credits['author'])}</p>
        <p><strong>Kredit data:</strong> {esc(credits['data'])}</p>
        <p><strong>Terakhir diverifikasi:</strong> {esc(scope['verifiedDate'])}</p>
      </div>
      <div class="footer-actions">
        <a class="back-pill" href="../../#lemari-{esc(slug)}">← Kembali ke lemari</a>
        <a class="btn-primary" href="{esc(links['dashboardUrl'])}" target="_blank" rel="noopener noreferrer">{esc(links['dashboardLabel'])} ↗</a>
      </div>
    </footer>
  </main>
</body>
</html>
"""


def render_index_page(rows: list[dict]) -> str:
    cabinet_cards = []

    for row in rows:
        slug = row["slug"]
        pres = row["presentation"]
        accent = pres["accent"]

        cabinet_cards.append(
            f"""<article class="cabinet-slot" id="lemari-{esc(slug)}" data-slug="{esc(slug)}" style="--study-accent: {esc(accent)};">
          <a class="cabinet-trigger" href="studi/{esc(slug)}/" data-study-link="{esc(slug)}">
            <div class="cabinet-visual" aria-hidden="true">
              <div class="cabinet-frame">
                <div class="cabinet-interior">
                  <span class="sheet-preview">
                    <span class="sheet-kicker">{esc(row['topic'])}</span>
                    <strong class="sheet-title">{esc(row['title'])}</strong>
                    <span class="sheet-summary">{esc(pres['sheetSummary'])}</span>
                  </span>
                </div>
                <div class="cabinet-door">
                  <span class="door-grain"></span>
                  <span class="door-knob"></span>
                </div>
              </div>
              <div class="cabinet-plinth"></div>
            </div>
            <div class="nameplate">
              <span class="plate-label">{esc(row['title'])}</span>
              <span class="plate-question">{esc(row['question'])}</span>
              <span class="plate-cta">Buka lemari &amp; baca →</span>
            </div>
          </a>
        </article>"""
        )

    cabinets_html = "\n".join(cabinet_cards)

    return f"""<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>The Arich Research · Tiga Lemari Riset</title>
  <meta name="description" content="Arsip riset The Arich Research: KarhutlaPulse, Salifort Motors, dan Rupiah Index. Pilih lemari untuk membaca temuan, metode, dan batas interpretasi.">
  <link rel="stylesheet" href="static/site.css">
</head>
<body class="catalog-page">
  <a class="skip-link" href="#ruang-lemari">Langsung ke tiga lemari riset</a>

  <header class="catalog-header">
    <div class="catalog-header-inner">
      <div class="brand-block">
        <p class="eyebrow">ARSIP RISET · KATALOG</p>
        <h1>The Arich Research</h1>
        <p class="lead">Pilih satu lemari untuk membaca temuan terkurasi, metode, batas interpretasi, dan tautan dashboard aslinya.</p>
      </div>
      <nav class="catalog-nav" aria-label="Navigasi katalog">
        <button type="button" id="reduce-motion-toggle" class="motion-toggle" aria-pressed="false" hidden>Kurangi gerakan</button>
      </nav>
    </div>
  </header>

  <main>
    <section id="ruang-lemari" class="archive-room" aria-label="Ruang tiga lemari riset">
      <div class="room-stage" id="room-stage">
        <div class="room-backdrop" aria-hidden="true"></div>
        <div class="cabinets-row">
          {cabinets_html}
        </div>
      </div>
    </section>
  </main>

  <footer class="catalog-footer">
    <p>The Arich Research · Catatan riset terkurasi dengan sumber dan batas baca yang eksplisit.</p>
  </footer>
  <script src="static/cabinets.js" defer></script>
</body>
</html>
"""


def build() -> None:
    rows = json.loads(DATA_PATH.read_text(encoding="utf-8-sig"))
    published = validate_studies(rows)

    if STAGING_DIR.exists():
        shutil.rmtree(STAGING_DIR)
    STAGING_DIR.mkdir(parents=True)

    shutil.copytree(STATIC_DIR, STAGING_DIR / "static")
    (STAGING_DIR / "index.html").write_text(render_index_page(published), encoding="utf-8")

    studi_dir = STAGING_DIR / "studi"
    studi_dir.mkdir()
    for row in published:
        s_dir = studi_dir / row["slug"]
        s_dir.mkdir()
        (s_dir / "index.html").write_text(render_study_page(row), encoding="utf-8")

    # Verify staging output before replacing dist
    required_files = [STAGING_DIR / "index.html"] + [
        STAGING_DIR / "studi" / slug / "index.html" for slug in EXPECTED_SLUGS
    ]
    for f in required_files:
        if not f.is_file() or f.stat().st_size == 0:
            raise RuntimeError(f"Verifikasi staging gagal: {f}")

    backup_dir = ROOT / ".dist_old"
    if backup_dir.exists():
        shutil.rmtree(backup_dir, ignore_errors=True)
    if DIST_DIR.exists():
        try:
            DIST_DIR.rename(backup_dir)
        except PermissionError:
            shutil.rmtree(DIST_DIR)
    try:
        STAGING_DIR.rename(DIST_DIR)
    except PermissionError:
        shutil.copytree(STAGING_DIR, DIST_DIR, dirs_exist_ok=True)
        shutil.rmtree(STAGING_DIR, ignore_errors=True)
    if backup_dir.exists():
        shutil.rmtree(backup_dir, ignore_errors=True)
    print(f"Build sukses: {len(published)} studi diterbitkan ke {DIST_DIR}")


if __name__ == "__main__":
    try:
        build()
    except Exception as exc:
        print(f"BUILD GAGAL: {exc}", file=sys.stderr)
        if STAGING_DIR.exists():
            shutil.rmtree(STAGING_DIR, ignore_errors=True)
        sys.exit(1)
