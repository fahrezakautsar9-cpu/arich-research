# Pemeriksaan map meja dan jam kantor

12 Desember 2026. Lingkup pemeriksaan adalah satu map BodyPerformance pada meja,
perjalanan kembali ke slot kategori Manusia & organisasi, serta jam suasana lokal.
Preview diuji melalui localhost 8771 dengan Edge headless dan Playwright.

## Hasil siang setelah integrasi gerak

- Mode poster desktop dan WebGL dengan reduced motion lulus perjalanan dari
  laci ke pembaca, parkir map, membaca map dari meja, Escape dari iframe Body,
  kembali ke meja, lalu mengembalikan map ke laci asal.
- Ketiga riset lain dapat dibaca dan dikembalikan sementara BodyPerformance
  berada di meja. Kontrol meja muncul kembali setelah laci lain ditutup.
- Emulasi ponsel 390 × 844 pada mode poster dan WebGL lulus alur yang sama.
- Mode WebGL dengan gerakan normal lulus perjalanan map. Kotak proyeksi map
  sebelum dan sesudah kembali mempunyai selisih maksimum 0,0 piksel CSS setelah
  hover dan fokus dilepas. Angka ini mengukur posisi diam dan bukan lintasan.
- Nilai jam 05.29, 05.45, 06.00, 17.29, 17.45, 18.00 dan 00.00 sesuai jadwal
  yang direncanakan. Nilai fajar/senja di tengah interval adalah 0,5.
- Semua skenario tersebut berakhir tanpa pageerror dan tanpa lembar transisi
  tertinggal. Data pengujian disimpan pada [qa-desk-night.json](qa-desk-night.json).

## Peninjauan visual dan batas pemeriksaan

Tangkapan WebGL normal memperlihatkan map plum dan cover yang terbaca di antara
buku serta keyboard, tanpa tumpang tindih yang terlihat dari kamera pembaca.
Pemeriksaan posisi akhir perlu dilengkapi peninjauan rekaman lintasan untuk
menilai perubahan ukuran dan berat map. Kontrol reduced motion dan ponsel diuji
melalui emulasi. Ponsel fisik belum diuji pada putaran ini.

Pengujian akhir malam telah selesai setelah atlas dan model final dipublikasikan ke localhost. Geometri serta UV seluruh 14 node identik dengan model siang. Uji shader, poster, penundaan perubahan cahaya selama transfer, dan kembali ke siang lulus tanpa error. Perjalanan map kembali pada suasana malam dan campuran senja 0,5 juga lulus. Bukti ada di qa-night-final.json, qa-night-roundtrips.json dan qa-night-uv.json.

## Putaran integrasi pengendali

Escape saat map sedang berpindah ke meja dan saat sedang kembali ke laci lulus
setelah pengendali transfer disatukan. Reload melalui poster lalu WebGL menjaga
satu map fisik dengan kontrol meja yang sesuai. Refresh jam ruang pada pukul
20.00 lalu 12.00 mengubah nilai suasana menjadi 1 lalu 0. Pemeriksaan ini berakhir
tanpa pageerror. Bukti terpisah ada pada [qa-desk-interrupt.json](qa-desk-interrupt.json).

Putaran siang terakhir juga mengembalikan map melalui mode poster setelah map
diparkir pada WebGL. Aktivasi WebGL berikutnya memperlihatkan map pada slot laci,
dengan satu target fisik. Semua lima variasi dan skenario interupsi terbarunya
tercatat pada [qa-desk-night.json](qa-desk-night.json).

## Menjalankan ulang

Jalankan `python studio/qa_desk_night.py` setelah build lokal diperbarui.
`OFFICE_QA_URL` dapat menunjuk root preview lain dengan prefix yang sama.
Harness memakai halaman serta sesi terpisah per variasi agar map yang diparkir
dalam satu pengujian tidak mengubah pengujian berikutnya.
