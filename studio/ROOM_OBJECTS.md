# Monitor dan buku metode

Modul lokal `public/room-objects.js` menambahkan satu native dialog yang dipakai ulang. Tidak mengubah scene, template atau navigasi utama; tidak memakai iframe, jaringan fetch, aset baru atau proyek Body.

```js
import { createRoomObjects } from './room-objects.js';
const roomObjects = createRoomObjects({ projects });
roomObjects.open('monitor', triggerElement);
roomObjects.open('methods', triggerElement);
roomObjects.close();
```

`open()` mengembalikan `true` untuk monitor/methods dan `false` untuk jenis yang tidak dikenal. Root harus menutup pembaca/meja bukti lain sebelum membuka modul dan memanggil `close()` saat meninggalkan ruang. Modul tidak menambah history. Buat satu instance per ruang. `triggerElement` adalah elemen interaktif yang memperoleh fokus lagi sesudah dialog ditutup; jika tidak diberikan, memakai `document.activeElement`. Fokus awal berada pada **Kembali ke kantor**. Native dialog mengisolasi fokus; Escape, tombol kembali dan klik backdrop (pointer-down serta click sama-sama di luar bounds) menutupnya. Klik padding di dalam dialog tidak menutupnya.

CSS dimuat satu kali melalui `new URL('./room-objects.css', import.meta.url)`, sehingga tetap absolut saat URL halaman berubah. Salin **kedua** berkas public ke lokasi distribusi yang sama. Root tidak perlu menambahkan link CSS.

## Data dan konten

Tiga record mengikuti urutan Karhutla, Salifort dan Rupiah. Judul dan dashboard diambil dari projects berdasarkan slug. URL mendukung properti `dashboard` pada template saat ini, `dashboardUrl`, atau `links.dashboardUrl`; hanya protokol HTTP(S) diterima. Jika tidak tersedia/valid, memakai tiga URL sumber yang diverifikasi di `content/studies.json`. Anchor native memakai `target="_blank"`, `rel="noopener"` dan nama proyek serta pemberitahuan tab baru.

Ringkasan metode dan batas pembacaan disarikan dari `evidence.method`, `evidence.limitations`, `scope` pada `content/studies.json` tanggal 11 Desember 2026. Karhutla: batch leksikon 2.2.1 dan aturan konteks. Salifort: deduplikasi, split terstratifikasi 60/20/20 dan pohon keputusan terkalibrasi. Rupiah: 65 tanggal bersama, perubahan kurs berbasis tanggal dasar, median empat mata uang ASEAN. Ringkasan ini adalah konstanta modul karena payload projects saat ini tidak membawa evidence; bila metode sumber berubah, perbarui konstanta dalam perubahan yang sama. Tidak menyebut hasil sebagai efek sebab-akibat.

## Alasan desain

Pelajaran [Henry Heffernan](https://henryheffernan.com/) yang dirinci di [REFERENCE_RESEARCH.md](REFERENCE_RESEARCH.md): monitor mempunyai fungsi membaca konten nyata. Pelajaran [Erfan's room](https://rfannn.github.io/portfolio/) dan [README pembuat](https://github.com/Rfannn/portfolio): objek 3D dapat menjadi pintu ke bacaan HTML. Arich memakai kertas hangat, garis pemisah dan tipografi buku; tiga tautan besar serta tiga catatan ringkas dapat dibaca di ponsel. Tidak menambah tip sekali pakai karena label fungsi dan instruksi tab baru sudah cukup.

## Verifikasi

`node --check studio/public/room-objects.js` lulus. Harness DOM sementara Node 24 lulus untuk impor modul, tiga URL yang dicocokkan langsung dengan JSON sumber, target/rel/nama anchor, fallback protokol tidak valid, injeksi CSS satu kali, tiga catatan metode, open/close/cancel, klik padding, drag isi-ke-backdrop, klik backdrop asli dan pemulihan fokus. Kasus close lalu langsung reopen juga lulus: event close tertunda tidak mengambil fokus dari dialog baru. Harness dihapus setelah dijalankan.

Pengujian simulasi tidak membuktikan tampilan browser, focus trap native atau perilaku GPU. Integrator tetap perlu meninjau dialog pada desktop/390 px, Tab/Shift+Tab, Escape, klik backdrop, serta fokus sesudah kembali.
