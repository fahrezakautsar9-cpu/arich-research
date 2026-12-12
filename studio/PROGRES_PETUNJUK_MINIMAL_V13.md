# Petunjuk kantor yang lebih ringkas

12 Desember 2026. Preview v13 menempatkan petunjuk **Pilih laci** dekat gagang pertama yang terlihat. Petunjuk mengikuti panorama dan ukuran jendela, kemudian hilang sesudah satu laci berhasil dibuka. Penanda sesi menjaga petunjuk tetap hilang ketika halaman dimuat ulang dalam tab yang sama.

Tombol gagang memakai kata **Tutup**. Di desktop, label muncul ketika kursor atau fokus keyboard berada pada gagang. Di perangkat sentuh, label tampil selama laci terbuka. Sasaran tombol tetap 64 × 44 piksel CSS. Menu **Cara menjelajah** menyediakan petunjuk buka map, monitor, buku, Tab dan Escape.

Pengumuman rutin pada status tetap tersedia untuk pembaca layar. Pemuatan 3D dan kesalahan tetap dapat terlihat. Saat ruang diam, kalimat instruksi panjang tersembunyi secara visual sehingga bingkai kategori dan tab map menjadi petunjuk utama.

## Integrasi

Template ada di `studio/office.html`, tampilan pada `studio/public/studio.css`, dan perilaku petunjuk pada `studio/public/room-guides.js`. Integrator memanggil `createRoomGuides({office,host,roomMap,closeDrawer,status})` setelah elemen gagang tersedia. Petunjuk memantau pembukaan laci yang selesai lewat kontrol tutup yang terlihat. Pengamat posisi dilepas setelah pengunjung berhasil membuka laci pertama.

## Bukti pengujian

Pemeriksaan Playwright pada viewport desktop 1440 × 900 dan ponsel emulasi 390 × 844, mode poster dengan reduced motion, lulus. Petunjuk berada dalam viewport, bantuan dapat dibuka dan ditutup, tombol gagang memenuhi ukuran sentuh, dan petunjuk pembuka tetap hilang setelah reload. Kedua perjalanan selesai tanpa page error. Bukti tersimpan pada `qa-guides-v13.json` dan empat gambar `qa-guide-v13-*-initial.png` serta `qa-guide-v13-*-open.png`.

Peninjauan visual dilakukan pada dua gambar ponsel. Uji ini memakai emulasi. Pengujian gerak kabinet normal dan kejadian laci berulang dicatat terpisah oleh jalur QA laci.

## Regresi meja dan suasana malam

Build v13 juga diuji dengan jam perangkat simulasi pukul 20.00 WIB. Pada 3D desktop dengan gerakan normal, BodyPerformance dapat diparkir di meja, dibaca lewat map fisik, ditutup dengan Escape dari iframe, dan dikembalikan ke slot semula. Selisih kotak map terhadap posisi awal tercatat 0,0 piksel CSS. KarhutlaPulse, Salifort dan Rupiah masing-masing dapat dibaca dan dikembalikan ketika BodyPerformance tetap berada di meja.

Perjalanan yang sama lulus pada poster ponsel emulasi dengan reduced motion. Kedua varian selesai tanpa page error dan tanpa lembar transisi yang tertinggal. Pemeriksaan terpisah memastikan `nightMixApplied` bernilai 1 pada 3D pukul 20.00. Bukti tersedia pada `qa-v13-desk-regression.json` dan `qa-v13-night-room-confirmed.png`.
