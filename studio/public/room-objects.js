// Method summaries checked against content/studies.json on 11 December 2026.
const RECORDS = [
  {slug:'body-performance',title:'BodyPerformance',dashboard:'',
    method:'CCA menghubungkan enam karakteristik tubuh dengan empat tes performa pada 13.367 observasi. Model gabungan dibandingkan dengan pemusatan menurut gender.',
    limit:'Validasi silang dan bootstrap merupakan pemeriksaan internal pada dataset BodyPerformance.'},

  {
    slug: 'karhutla-pulse', title: 'KarhutlaPulse',
    dashboard: 'https://fahrezakautsar9-cpu.github.io/KarhutlaPulse/',
    method: 'Pelabelan batch memakai leksikon sentimen Indonesia versi 2.2.1, dengan aturan konteks, negasi dan petunjuk sarkasme. Label awal dan akhir dibandingkan pada 28.285 entri dari 12 arsip terpilih.',
    limit: 'Label otomatis pada arsip terpilih; bukan ukuran opini penduduk. Akurasi terhadap label manusia pada sampel representatif belum ditetapkan.'
  },
  {
    slug: 'salifort-motors', title: 'Salifort Motors',
    dashboard: 'https://salifort-motors-dkak5uimnpyetbzcd4er7n.streamlit.app/',
    method: 'Duplikat baris persis dihapus sebelum 11.991 baris unik dibagi secara terstratifikasi menjadi 60% latih, 20% validasi dan 20% uji. Pohon keputusan terkalibrasi memakai ambang 0,28 yang dipilih pada validasi menurut skor F2.',
    limit: 'Unitnya baris profil, bukan orang unik: data studi kasus tidak memiliki ID karyawan atau tanggal observasi. Skor risiko tidak membuktikan efek intervensi atau penghematan aktual.'
  },
  {
    slug: 'rupiah-index', title: 'Rupiah Index',
    dashboard: 'https://fahrezakautsar9-cpu.github.io/rupiah-index/?tab=overview&period=3m',
    method: 'Kurs referensi silang ECB melalui Frankfurter dibandingkan pada 65 tanggal bersama, 10 September–9 Desember 2026. Perubahan dihitung sebagai 100 × (kurs / kurs dasar − 1), lalu IDR dibandingkan dengan median MYR, SGD, PHP dan THB.',
    limit: 'Kenaikan kurs per USD berarti mata uang lokal melemah. Hasil bersifat deskriptif, bergantung periode dan pembanding; tidak mengidentifikasi penyebab atau memproyeksikan kurs.'
  }
];
let instanceCount = 0;

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function dashboardURL(project, fallback) {
  const candidate = project.dashboard || project.dashboardUrl || project.links?.dashboardUrl;
  try {
    const url = new URL(candidate);
    if (url.protocol === 'https:' || url.protocol === 'http:') return url.href;
  } catch { /* Use the verified dashboard URL when the supplied record is incomplete. */ }
  return fallback;
}

export function createRoomObjects({ projects = [] } = {}) {
  if (!document.querySelector('link[data-room-objects-style]')) {
    const stylesheet = document.createElement('link');
    stylesheet.rel = 'stylesheet';
    stylesheet.href = new URL('./room-objects.css', import.meta.url).href;
    stylesheet.setAttribute('data-room-objects-style', '');
    document.head.append(stylesheet);
  }

  const records = RECORDS.map((record) => {
    const project = projects.find((entry) => entry.slug === record.slug) || {};
    return { ...record, title: project.title || record.title, dashboard: dashboardURL(project, record.dashboard) };
  });
  const titleID = `room-object-title-${++instanceCount}`;
  const introID = `room-object-intro-${instanceCount}`;
  const dialog = element('dialog', 'room-object-dialog');
  dialog.lang = 'id';
  dialog.setAttribute('aria-labelledby', titleID);
  dialog.setAttribute('aria-describedby', introID);
  document.body.append(dialog);
  let returnFocus = null;
  let backdropPress = false;

  const restoreFocus = () => {
    const target = returnFocus;
    returnFocus = null;
    backdropPress = false;
    if (target?.isConnected) target.focus?.({ preventScroll: true });
  };
  const close = () => {
    if (dialog.open) {
      dialog.close();
      restoreFocus();
    }
  };
  dialog.addEventListener('close', () => { if (!dialog.open) restoreFocus(); });
  dialog.addEventListener('cancel', (event) => { event.preventDefault(); close(); });
  const outside = (event) => {
    const bounds = dialog.getBoundingClientRect();
    return event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom;
  };
  dialog.addEventListener('pointerdown', (event) => { backdropPress = event.target === dialog && outside(event); });
  dialog.addEventListener('pointercancel', () => { backdropPress = false; });
  dialog.addEventListener('click', (event) => {
    const dismiss = backdropPress && event.target === dialog && outside(event);
    backdropPress = false;
    if (dismiss) close();
  });

  function open(kind, trigger) {
    if (kind !== 'monitor' && kind !== 'methods') return false;
    if (!dialog.open) returnFocus = trigger || document.activeElement;
    backdropPress = false;
    dialog.dataset.kind = kind;
    const sheet = element('div', 'ro-sheet');
    const header = element('header', 'ro-header');
    const heading = element('h2', '', kind === 'monitor' ? 'Dashboard riset' : 'Catatan metode');
    heading.id = titleID;
    const dismiss = element('button', 'ro-close', 'Kembali ke kantor');
    dismiss.type = 'button';
    dismiss.addEventListener('click', close);
    header.append(heading, dismiss);
    const intro = element('p', 'ro-intro', kind === 'monitor'
      ? 'Pilih dashboard untuk menjelajahi data. Setiap tautan membuka tab baru.'
      : 'Cara tiap studi membentuk temuan, beserta batas pembacaannya.');
    intro.id = introID;
    sheet.append(header, intro);

    if (kind === 'monitor') {
      const list = element('ul', 'ro-dashboard-list');
      records.forEach((record) => {
        const item = element('li');
        const anchor = element('a', 'ro-dashboard-link');
        anchor.href = record.dashboard;
        anchor.target = '_blank';
        anchor.rel = 'noopener';
        anchor.append(element('span', 'ro-project-title', record.title), element('span', 'ro-link-note', 'Buka dashboard ↗'));
        anchor.setAttribute('aria-label', `Buka dashboard ${record.title} (tab baru)`);
        item.append(anchor);
        list.append(item);
      });
      sheet.append(list);
    } else {
      const pages = element('div', 'ro-methods');
      records.forEach((record) => {
        const section = element('section', 'ro-method');
        section.append(element('h3', '', record.title), element('p', '', record.method));
        const limit = element('p', 'ro-limit');
        limit.append(element('strong', '', 'Batas pembacaan. '), document.createTextNode(record.limit));
        section.append(limit);
        pages.append(section);
      });
      sheet.append(pages);
    }
    dialog.replaceChildren(sheet);
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    dismiss.focus({ preventScroll: true });
    return true;
  }
  return { open, close };
}
