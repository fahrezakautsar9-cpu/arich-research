const DATA_URL = new URL('./evidence-aggregates.json', import.meta.url);
const money = new Intl.NumberFormat('id-ID');
const pct = (value) => `${value < 0 ? '−' : '+'}${Math.abs(value).toFixed(2).replace('.', ',')}%`;
const proportion = (value) => `${value.toFixed(2).replace('.', ',')}%`;
const points = (value) => `${value < 0 ? '−' : '+'}${Math.abs(value).toFixed(2).replace('.', ',')} poin persentase`;
const date = (value) => new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${value}T00:00:00Z`));

export function createEvidenceDesk({ projects = [], onStudy = () => {} } = {}) {
  const dialog = document.createElement('dialog');
  dialog.className = 'evidence-desk';
  dialog.setAttribute('aria-labelledby', 'evidence-title');
  dialog.lang = 'id';
  document.body.append(dialog);
  let dataPromise;
  let activeProject;
  let returnFocus;
  let revision = 0;

  const readData = () => dataPromise ||= fetch(DATA_URL).then((response) => {
    if (!response.ok) throw new Error('Snapshot bukti tidak dapat dimuat.');
    return response.json();
  }).catch((error) => { dataPromise = undefined; throw error; });
  const close = (study = false) => {
    ++revision;
    const project = study === true ? activeProject : null;
    const focus = returnFocus;
    activeProject = null;
    returnFocus = null;
    if (dialog.open) dialog.close();
    if (focus?.isConnected) focus.focus?.({ preventScroll: true });
    if (project) onStudy(project);
  };
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    close();
  });
  let backdropPress = false;
  const outside = (event) => {
    const rect = dialog.getBoundingClientRect();
    return event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
  };
  dialog.addEventListener('pointerdown', (event) => { backdropPress = event.target === dialog && outside(event); });
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog && backdropPress && outside(event)) close();
    backdropPress = false;
  });

  function table(headers, rows, caption) {
    return `<div class="ed-table-wrap" tabindex="0" role="region" aria-label="${caption}"><table><caption>${caption}</caption><thead><tr>${headers.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map((row) => `<tr>${row.map((cell, i) => `<${i ? 'td' : 'th'}${i ? '' : ' scope="row"'}>${cell}</${i ? 'td' : 'th'}>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }
  function barChart(values, labels, max, unit = '') {
    const format = (value) => unit ? `${value.toFixed(2).replace('.', ',')}${unit}` : money.format(value);
    const rows = values.map((v, i) => `<div class="ed-bar-row"><span>${labels[i]}</span><div class="ed-track"><i style="width:${Math.min(100, Math.max(0, v / max * 100))}%"></i></div><strong>${format(v)}</strong></div>`).join('');
    return `<div class="ed-bars" role="img" aria-label="${labels.map((label, i) => `${label}: ${format(values[i])}`).join('; ')}. Skala 0 sampai ${format(max)}.">${rows}<div class="ed-axis" aria-hidden="true"><div><span>0${unit}</span><span>${format(max / 2)}</span><span>${format(max)}</span></div></div></div>`;
  }
  function shell(project, kicker, summary, contents, source) {
    return `<header class="ed-head"><div><p class="ed-kicker">${kicker}</p><h2 id="evidence-title">${project.title}</h2><p class="ed-question">${project.question}</p></div><button class="ed-close" type="button" aria-label="Tutup meja periksa">Tutup <span aria-hidden="true">×</span></button></header><p class="ed-summary">${summary}</p>${contents}<footer class="ed-sources"><strong>Sumber dan cakupan</strong><p>${source}</p><button class="ed-study" type="button">Baca studi <span aria-hidden="true">↗</span></button></footer>`;
  }

  function karhutla(project, data) {
    const labels = data.labels;
    let mode = 'final';
    let selected = null;
    const detail = (cell) => {
      const [r, c] = cell.split(',').map(Number);
      return `${labels[r]} menjadi ${labels[c]}: ${money.format(data.matrix[r][c])} dari ${money.format(data.initial[r])} entri (${proportion(data.matrix[r][c] / data.initial[r] * 100)}) yang awalnya berlabel ${labels[r]}.`;
    };
    const render = () => {
      const vals = data[mode];
      const matrix = `<div class="ed-matrix-wrap" tabindex="0" role="region" aria-label="Matriks perubahan label, geser untuk melihat semua kolom"><table class="ed-matrix"><caption>Matriks perubahan label, baris label awal dan kolom label akhir. Pilih sel untuk rincian.</caption><thead><tr><th scope="col">Awal ↓ / Akhir →</th>${labels.map((label) => `<th scope="col">${label}</th>`).join('')}<th scope="col">Total awal</th></tr></thead><tbody>${labels.map((start, r) => `<tr><th scope="row">${start}</th>${labels.map((end, c) => `<td><button type="button" data-cell="${r},${c}" aria-pressed="${selected === `${r},${c}`}" aria-label="${start} menjadi ${end}: ${money.format(data.matrix[r][c])} dari ${money.format(data.initial[r])} label awal">${money.format(data.matrix[r][c])}</button></td>`).join('')}<td>${money.format(data.initial[r])}</td></tr>`).join('')}<tr><th scope="row">Total akhir</th>${data.final.map((n) => `<td>${money.format(n)}</td>`).join('')}<td>${money.format(data.denominator)}</td></tr></tbody></table></div>`;
      dialog.innerHTML = shell(project, 'Meja bukti · Ke mana label berubah?', 'Margin label awal dan akhir tidak menunjukkan berapa banyak catatan yang benar-benar berpindah. Buka satu label untuk menelusuri asal dan tujuannya.', `<div class="ed-controls" role="group" aria-label="Pilih tahap label"><button type="button" data-mode="initial" aria-pressed="${mode === 'initial'}">Label awal</button><button type="button" data-mode="final" aria-pressed="${mode === 'final'}">Label akhir</button></div><figure><figcaption>Jumlah entri · skala tetap 0–16.000</figcaption>${barChart(vals, labels, 16000, '')}</figure>${matrix}<p class="ed-live" aria-live="polite" aria-atomic="true">${selected ? detail(selected) : 'Pilih satu sel untuk melihat jumlah dan proporsi terhadap label awal.'}</p><p class="ed-note">${money.format(data.denominator)} entri · ${money.format(data.sarcasmMarkers)} penanda kemungkinan sarkasme ditampilkan terpisah.</p>`, `Hitung silang ${data.source} · hasil pelabelan otomatis, bukan label kebenaran manusia.`);
      dialog.querySelector('.ed-close').onclick = close;
      dialog.querySelector('.ed-study').onclick = () => close(true);
      dialog.querySelectorAll('[data-mode]').forEach((button) => button.onclick = () => { mode = button.dataset.mode; render(); dialog.querySelector(`[data-mode="${mode}"]`).focus({ preventScroll: true }); });
      dialog.querySelectorAll('[data-cell]').forEach((button) => button.onclick = () => {
        selected = button.dataset.cell;
        dialog.querySelector('.ed-live').textContent = detail(selected);
        dialog.querySelectorAll('[data-cell]').forEach((cell) => cell.setAttribute('aria-pressed', String(cell === button)));
      });
    };
    render();
  }

  function salifortDesk(project, data) {
    let excluded = false;
    const render = () => {
      const rows = excluded
        ? [['Baris unik', `${proportion(data.exits.unique / data.rows.unique * 100)}`, `${money.format(data.exits.unique)} / ${money.format(data.rows.unique)}`], ['Baris dikeluarkan', `${proportion(data.exits.removed / data.rows.removed * 100)}`, `${money.format(data.exits.removed)} / ${money.format(data.rows.removed)}`]]
        : [['Data mentah', `${proportion(data.exits.raw / data.rows.raw * 100)}`, `${money.format(data.exits.raw)} / ${money.format(data.rows.raw)}`], ['Baris unik', `${proportion(data.exits.unique / data.rows.unique * 100)}`, `${money.format(data.exits.unique)} / ${money.format(data.rows.unique)}`]];
      const unique = data.exits.unique / data.rows.unique * 100;
      const raw = data.exits.raw / data.rows.raw * 100;
      dialog.innerHTML = shell(project, 'Meja bukti · Siapa yang terhitung dua kali?', 'Perbandingan menggunakan baris profil sebagai unit analisis. Lihat perubahan rasio, lalu rekonsiliasi hitungan baris yang dihapus.', `<div class="ed-controls" role="group" aria-label="Perbandingan deduplikasi"><button type="button" aria-pressed="${!excluded}" data-toggle="raw">Bandingkan mentah dan unik</button><button type="button" aria-pressed="${excluded}" data-toggle="removed">Periksa baris dikeluarkan</button></div><figure><figcaption>Proporsi profil berlabel keluar · skala tetap 0–60%</figcaption>${barChart(excluded ? [unique, data.exits.removed / data.rows.removed * 100] : [raw, unique], excluded ? ['Baris unik', 'Baris dikeluarkan'] : ['Data mentah', 'Baris unik'], 60, '%')}</figure><div class="ed-strip" role="img" aria-label="Dari ${money.format(data.rows.removed)} baris yang dikeluarkan: ${money.format(data.exits.removed)} berlabel keluar dan ${money.format(data.nonExitsRemoved)} tidak keluar"><span style="width:${data.exits.removed / data.rows.removed * 100}%">${money.format(data.exits.removed)} keluar</span><span style="width:${data.nonExitsRemoved / data.rows.removed * 100}%">${money.format(data.nonExitsRemoved)} lainnya</span></div>${table(['Kelompok', 'Proporsi keluar', 'Pembilang / penyebut'], rows, 'Rekonsiliasi deduplikasi') }<p class="ed-note">Perubahan baris unik terhadap mentah: ${points(unique - raw)} (dihitung dari pecahan sebelum pembulatan). ${money.format(data.rows.removed)} baris duplikat persis; data tidak memiliki ID karyawan.</p>`, `${data.source}. Dataset studi kasus tanpa ID orang atau tanggal observasi; selisih mendeskripsikan komposisi baris.`);
      dialog.querySelector('.ed-close').onclick = close;
      dialog.querySelector('.ed-study').onclick = () => close(true);
      dialog.querySelectorAll('[data-toggle]').forEach((button) => button.onclick = () => { excluded = button.dataset.toggle === 'removed'; render(); dialog.querySelectorAll('[data-toggle]')[excluded ? 1 : 0].focus({ preventScroll: true }); });
    };
    render();
  }

  function rupiah(project, data, selection={}) {
    let group = selection.group==='6'?'6':'4';
    const render = () => {
      const current = data.groups[group];
      const gap = data.idr - current.median;
      dialog.innerHTML = shell(project, 'Meja bukti · Bagaimana jika pembandingnya diganti?', 'Periode dan perubahan IDR tetap. Pilih kelompok pembanding untuk melihat bagaimana median dan jarak berubah.', `<div class="ed-controls" role="group" aria-label="Kelompok pembanding"><button type="button" data-group="4" aria-pressed="${group === '4'}">4 mata uang ASEAN</button><button type="button" data-group="6" aria-pressed="${group === '6'}">6 mata uang Asia</button></div><p class="ed-date">${data.history ? `${date(data.history.start)}–${date(data.history.end)} · ${money.format(data.history.observations)} observasi` : `Tanggal akhir · ${date(data.date)}`}</p><figure><figcaption>Perubahan kurs terhadap USD${data.history ? ` sejak ${date(data.history.start)}` : ''} · kenaikan berarti pelemahan</figcaption>${barChart([data.idr, current.median], ['USD/IDR', `Median ${group} pembanding`], 6, '%')}</figure><div class="ed-gap"><span>Selisih IDR − median</span><strong>${points(gap)}</strong></div>${table(['Seri', 'Perubahan'], [['USD/IDR', pct(data.idr)], [current.name, pct(current.median)], ['Selisih IDR − median', points(gap)]], 'Perbandingan tanggal akhir') }<p class="ed-note">${group === '4' ? 'MYR, THB, PHP, dan SGD' : 'MYR, THB, PHP, SGD, KRW, dan INR'}. Grafik membandingkan perubahan pada tanggal akhir yang sama, bukan lintasan harian selama periode tersebut.</p>`, `${data.source} · analisis valas berdasarkan tanggal snapshot, tidak menyatakan sebab-akibat.`);
      dialog.querySelector('.ed-close').onclick = close;
      dialog.querySelector('.ed-study').onclick = () => close(true);
      dialog.querySelectorAll('[data-group]').forEach((button) => button.onclick = () => { group = button.dataset.group; render(); dialog.querySelector(`[data-group="${group}"]`).focus({ preventScroll: true }); });
    };
    render();
  }

  async function open(slug, trigger, selection={}) {
    const project = projects.find((item) => item.slug === slug);
    if (!project) throw new Error(`Proyek tidak dikenal: ${slug}`);
    const renderers = { 'karhutla-pulse': karhutla, 'salifort-motors': salifortDesk, 'rupiah-index': rupiah };
    const keys = { 'karhutla-pulse': 'karhutla', 'salifort-motors': 'salifort', 'rupiah-index': 'rupiah' };
    if (!renderers[slug]) throw new Error(`Eksperimen tidak tersedia: ${slug}`);
    const request = ++revision;
    activeProject = project;
    returnFocus = trigger || (dialog.open ? returnFocus : document.activeElement);
    dialog.innerHTML = shell(project, 'Meja bukti', 'Memuat snapshot bukti…', '<p class="ed-note" role="status">Menyiapkan hitungan dan sumber.</p>', 'Snapshot agregat dari sumber studi.');
    dialog.querySelector('.ed-close').onclick = close;
    dialog.querySelector('.ed-study').onclick = () => close(true);
    dialog.scrollTop = 0;
    if (!dialog.open) dialog.showModal();
    dialog.querySelector('.ed-close').focus();
    try {
      const data = await readData();
      if (request !== revision || !dialog.open) return;
      renderers[slug](project, data[keys[slug]], selection);
      dialog.querySelector('.ed-close').focus({ preventScroll: true });
    } catch {
      if (request !== revision || !dialog.open) return;
      dialog.innerHTML = shell(project, 'Meja bukti', 'Snapshot bukti belum dapat dimuat.', '<p class="ed-note" role="alert">Periksa koneksi lalu coba lagi, atau lanjutkan ke studi lengkap.</p><div class="ed-controls"><button type="button" data-retry>Coba lagi</button></div>', 'Agregat belum tersedia untuk sesi ini.');
      dialog.querySelector('.ed-close').onclick = close;
      dialog.querySelector('.ed-study').onclick = () => close(true);
      dialog.querySelector('[data-retry]').onclick = () => open(slug, returnFocus);
      dialog.querySelector('[data-retry]').focus({ preventScroll: true });
    }
  }

  return { open, close };
}
