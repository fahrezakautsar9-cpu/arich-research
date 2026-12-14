import {quadTransform} from './document-flight.js?v=14';

// Method summaries checked against content/studies.json on 11 December 2026.
const RECORDS = [
  {slug:'malam-gerah',title:'Malam Gerah',dashboard:'https://malam-gerah.vercel.app/',
    method:'Observasi sore pukul 16.00 WIB di Soekarno–Hatta dipakai untuk mempelajari awal episode panas lembap malam. Ridge memperkirakan THI, kemudian skor dikalibrasi dan dibandingkan dengan model V1 B pada periode Januari–November 2026.',
    limit:'Uji utama: 60 malam terverifikasi, satu awal episode. Analisis sensitivitas sumber 413: 180 malam, 40 awal episode. Keduanya beririsan dan tidak dijumlahkan; studi historis satu stasiun, bukan prakiraan operasional.'},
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

export function createRoomObjects({ projects = [], onClose = async () => {}, onProjector = () => {}, reducedMotion = () => false, getOriginQuad = () => null } = {}) {
  if (!document.querySelector('link[data-room-objects-style]')) {
    const stylesheet = document.createElement('link');
    stylesheet.rel = 'stylesheet';
    stylesheet.href = new URL('./room-objects.css?v=14', import.meta.url).href;
    stylesheet.setAttribute('data-room-objects-style', '');
    document.head.append(stylesheet);
  }

  const stylesheet = document.querySelector('link[data-room-objects-style]');
  const styleReady = stylesheet.sheet ? Promise.resolve() : new Promise(resolve => {
    stylesheet.addEventListener('load', resolve, {once: true});
    stylesheet.addEventListener('error', resolve, {once: true});
  });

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

  let revision = 0;
  let closing = null;
  const animations = new Set();
  const prefersStill = () => reducedMotion() || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cancelAnimations = () => {
    animations.forEach(animation => animation.cancel());
    animations.clear();
  };
  async function animate(node, frames, options) {
    if (prefersStill() || !node.animate) return;
    const animation = node.animate(frames, options);
    animations.add(animation);
    try { await animation.finished; } catch { /* A newer transition owns the panel. */ }
    finally {
      animation.cancel();
      animations.delete(animation);
    }
  }
  function naturalQuad(bounds) {
    return [{x: bounds.left, y: bounds.top}, {x: bounds.right, y: bounds.top},
      {x: bounds.right, y: bounds.bottom}, {x: bounds.left, y: bounds.bottom}];
  }
  function sourceQuad(kind, bounds) {
    const supplied = getOriginQuad(kind);
    if (supplied?.length === 4 && supplied.every(point => Number.isFinite(point.x) && Number.isFinite(point.y))) {
      return supplied.map(point => ({x: point.x, y: point.y}));
    }
    const triggerBounds = returnFocus?.getBoundingClientRect();
    return naturalQuad(triggerBounds?.width > 1 && triggerBounds?.height > 1 ? triggerBounds : bounds);
  }
  function visibleQuad(matrix, bounds) {
    const transform = new DOMMatrix(matrix === 'none' ? undefined : matrix);
    return [[0, 0], [bounds.width, 0], [bounds.width, bounds.height], [0, bounds.height]].map(([x, y]) => {
      const point = new DOMPoint(x, y).matrixTransform(transform);
      return {x: bounds.left + point.x / point.w, y: bounds.top + point.y / point.w};
    });
  }
  function projectionFrames(start, end, bounds, closing = false, initialOpacity = 1) {
    return [0, .08, .2, .35, .55, .75, .9, 1].map(progress => {
      const quad = start.map((point, index) => ({
        x: point.x + (end[index].x - point.x) * progress - bounds.left,
        y: point.y + (end[index].y - point.y) * progress - bounds.top
      }));
      const opacity = closing
        ? initialOpacity * (progress <= .8 ? 1 : 1 - .7 * (progress - .8) / .2)
        : .3 + .7 * Math.min(1, progress / .2);
      return {offset: progress, opacity, transform: quadTransform(quad, bounds.width, bounds.height)};
    });
  }
  const restoreFocus = () => {
    const target = returnFocus;
    returnFocus = null;
    backdropPress = false;
    if (target?.isConnected) target.focus?.({ preventScroll: true });
  };
  const close = ({ immediate = false, handoff = false } = {}) => {
    if (closing) return closing;
    if (!dialog.open) return Promise.resolve();
    const operation = ++revision;
    const presentation = getComputedStyle(dialog);
    const opacity = Number(presentation.opacity);
    const presentationMatrix = presentation.transform;
    cancelAnimations();
    dialog.dataset.phase = 'closing';
    closing = (async () => {
      if (!immediate) {
        const bounds = dialog.getBoundingClientRect();
        const origin = sourceQuad(dialog.dataset.kind, bounds);
        dialog.dataset.originQuad = JSON.stringify(origin);
        await animate(dialog, projectionFrames(visibleQuad(presentationMatrix, bounds), origin, bounds, true, opacity),
          { duration: 750, easing: 'cubic-bezier(.45,0,.3,1)', fill: 'forwards' });
      }
      if (operation !== revision) return;
      dialog.close();
      cancelAnimations();
      dialog.dataset.phase = 'closed';
      try { await onClose(dialog.dataset.kind,{handoff}); }
      finally { if (operation === revision) restoreFocus(); }
    })().finally(() => { closing = null; });
    return closing;
  };
  dialog.addEventListener('close', () => {
    if (!dialog.open && !closing) restoreFocus();
  });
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

  async function open(kind, trigger) {
    if (kind !== 'monitor' && kind !== 'methods') return false;
    await styleReady;
    if (closing) await closing;
    const operation = ++revision;
    cancelAnimations();
    if (!dialog.open) returnFocus = trigger || document.activeElement;
    backdropPress = false;
    dialog.dataset.kind = kind;
    const sheet = element('div', 'ro-sheet');
    const header = element('header', 'ro-header');
    const heading = element('h2', '', kind === 'monitor' ? 'Dashboard riset' : 'Catatan metode');
    heading.id = titleID;
    const dismiss = element('button', 'ro-close', 'Kembali ke kantor');
    dismiss.type = 'button';
    dismiss.addEventListener('click', () => close());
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
        if(record.slug==='karhutla-pulse'){
          const projector=element('button','ro-projector','Buka proyektor transparansi');
          projector.type='button';projector.dataset.projectorOpen='';
          projector.addEventListener('click',async()=>{
            if(closing)return;
            const trigger=returnFocus;
            await close({handoff:true});
            await onProjector(trigger);
          });
          section.append(projector);
        }
        pages.append(section);
      });
      sheet.append(pages);
    }
    dialog.replaceChildren(sheet);
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    dialog.dataset.phase = 'opening';
    dialog.tabIndex = -1;
    dialog.focus({ preventScroll: true });
    const bounds = dialog.getBoundingClientRect();
    const origin = sourceQuad(kind, bounds);
    dialog.dataset.originQuad = JSON.stringify(origin);
    const transitions = [animate(dialog, projectionFrames(origin, naturalQuad(bounds), bounds),
      { duration: 900, easing: 'cubic-bezier(.2,.75,.25,1)' })];
    [...dialog.querySelectorAll('.ro-dashboard-list li, .ro-method')].forEach((card, index) => {
      transitions.push(animate(card, [
        { opacity: 0, transform: 'translateY(8px)' },
        { opacity: 1, transform: 'translateY(0)' }
      ], { duration: 240, delay: 500 + index * 55, easing: 'ease-out', fill: 'backwards' }));
    });
    await Promise.all(transitions);
    if (operation !== revision) return false;
    dialog.dataset.phase = 'open';
    dismiss.focus({ preventScroll: true });
    return true;
  }
  return { open, close };
}
