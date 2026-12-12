# Gerak BodyPerformance ke meja

12 Desember 2026. Implementasi API scene untuk prototipe satu map.

## Posisi fisik

Map memakai objek folio yang sama saat berada di laci dan di meja. Meja memiliki celah sekitar 0,235 meter antara buku linen dan keyboard. Pose awal prototipe adalah x 1,7925, y 0,813, z -0,99 dalam koordinat Three.js, yaw 90 derajat dan skala 0,72. Dasar map berada sedikit di atas permukaan meja y 0,7975. Kamera mendekati meja dari sisi kanan sehingga tulisan sampul terbaca tegak. Jarak kamera menyesuaikan lebar bagian panorama yang terlihat pada layar.

## Kontrak integrasi

- `parkFile(slug, immediate)` memindahkan folio dari pose terangkat ke meja. Kamera mengikuti setelah 10 persen awal lintasan. Jalur kurva membawa map melalui lorong di depan furnitur.
- `returnParkedFile(slug, immediate)` membuka kategori asal, membawa map ke pose terangkat di atas slot asal, lalu memakai gerak turun laci yang sama dengan alur studi.
- `focusDesk(immediate)` mendekatkan kamera. `isFileParked(slug)` melaporkan kepemilikan berkas.
- `getFileQuad(slug)` memproyeksikan kertas pada posisi laci maupun meja. `setFileVisible` mengatur objek yang sama untuk sambungan HTML.
- Tombol proyeksi tetap memakai `data-project-file`, dengan `data-parked=true` saat di meja. Klik map yang di meja mengirim `onSelect(slug, 'desk-file')`.
- `getLightingContext()` menyediakan scene dan renderer untuk integrasi modul cahaya.

Pose drawer tidak mengubah folio saat kepemilikannya transfer atau meja. Membuka Rupiah sesudah Body ditaruh di meja mempertahankan satu Body pada meja. Pengendali `finish()` menyelesaikan transfer ke satu pose final ketika gerak harus dipersingkat. Reduced motion memakai penempatan langsung. Prototipe scene membatasi satu map di meja.

## Bukti awal

`node --check studio/public/office-scene.js` lulus. Harness browser sementara memuat modul scene terbaru pada halaman lokal. Body dibuka, diangkat, ditaruh, diklik pada meja, lalu dikembalikan. Callback map di meja cocok, map tetap di meja selama laci Rupiah dibuka, dan berkas kembali tampak pada kategori asal. Tidak ada pageerror. Gambar `qa-desk-motion-1440.png` menunjukkan sampul tegak, celah terhadap buku serta keyboard, dan bayangan kontak. Gambar `qa-desk-return.png` menunjukkan laci asal setelah pengembalian. Screenshot awal 390 px mendorong perbaikan jarak kamera agar permukaan map memenuhi bagian layar yang terlihat.

Pengujian ini memakai scene secara terisolasi. Integrator melanjutkan pemeriksaan alur pembaca, history, session restore dan pencahayaan bersama.

Pengujian gerak normal terisolasi selesai. Park berlangsung sekitar 1.418 ms dan perbedaan maksimum proyeksi empat sudut map sebelum serta sesudah kembali adalah 6,82e-13 piksel CSS. Pemanggilan finish di tengah park menyelesaikan map ke meja, kemudian pengembalian langsung berhasil. Tidak ada pageerror. Hasil angka ada di `qa-desk-motion.json`.

Review ukuran membetulkan pengecilan map selama dibawa. `prepareDeskTransfer(slug)` kini menyiapkan pose sampul berukuran 0,72 sebelum halaman menyusut ke sampul tersebut. Gerak melintasi ruang mempertahankan ukuran yang sama di kedua arah. Saat kembali, override ukuran pose terangkat dipertahankan sampai proses masuk ke laci mencapai ukuran slot 0,6. Sebanyak 134 sampel RAF selama perjalanan pergi dan pulang semuanya mencatat skala yang sama sekitar 0,7200000053. Selisih proyeksi slot akhir tetap 6,82e-13 piksel CSS. Bukti pada `qa-desk-constant-scale.json`.
