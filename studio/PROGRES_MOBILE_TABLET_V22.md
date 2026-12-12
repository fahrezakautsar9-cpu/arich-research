# Kantor sentuh untuk HP dan tablet

## Perubahan

HP sekarang memuat ruang 3D otomatis. Pengguna dengan penghemat data tetap mendapat gambar interaktif. Gerakan dikurangi mengikuti preferensi perangkat.

Geser ke kiri atau kanan pada ruang untuk mengubah pembingkaian panorama. Pada layar landscape tanpa panorama yang meluber, geseran mengubah posisi kamera 3D dengan batas gerak. Tap objek membuka fitur yang sama dengan versi desktop.

Tap bagian depan laci atau tarik ke bawah lebih dari 30 piksel lalu lepaskan untuk menjalankan animasi pembukaan. Sesudah terbuka, tap map 3D untuk masuk ke studi. Pegang gagang dengan satu sentuhan dan dorong ke dalam untuk menutup. Gerakan penutupan memakai filter halus dan perlambatan yang sudah tersedia. Sentuhan singkat tanpa gerakan melepas kontrol gagang sehingga ruang tetap dapat dipakai.

Panduan kecil menjadi “Tap atau tarik laci”. Menu bantuan memuat petunjuk sentuh. Desktop mempertahankan kontrol mouse dan keyboard.

## Perbaikan teknis

`office-touch.js` membedakan tap, geser ruang dan tarik laci. Tap mengaktifkan tombol atau tautan objek yang sama melalui satu jalur, dengan pencegahan klik sintetis ganda. Perpindahan pointer capture dari objek ke viewport tidak lagi menghentikan geseran. Geseran di atas map tidak berubah menjadi tap ketika jari dilepas.

`drawer-grab.js` mengaktifkan kontrol langsung pada touch pointer. Pointer cancel serta tap tanpa gerak memulihkan kontrol. CSS memakai touch-action pada ruang sehingga browser tidak mengambil alih gestur objek menjadi scroll halaman. Panel studi dan dialog tetap memakai perilaku gulirnya sendiri.

## Pemeriksaan

Playwright Chromium dengan touch input dan viewport 390 × 844 serta 820 × 1180 memeriksa:

- Geser panorama masing-masing 195 dan 410 piksel.
- Empat studi dibuka dengan tap map, kembali ke laci, lalu ditutup dengan satu geseran gagang.
- Monitor, buku metode dan telepon dibuka dan ditutup melalui sentuhan.
- Tarik bagian depan laci untuk membuka pada kedua ukuran layar.
- Tidak ada page error pada alur utama.

Pemeriksaan desktop mode poster dan live juga lulus untuk keempat studi serta 12 jawaban telepon per mode. Bukti berada pada `qa-touch-v22.json` dan `qa-release-prefix-v22.json`.

`qa-touch-edges-v22.json` mengonfirmasi kamera landscape bergerak, tap singkat pada gagang melepas kontrol, dan map masih dapat dibuka sesudah tap tersebut. Review kedua dilakukan oleh agen `touch_review_v22`; tiga temuannya tentang geseran map, kamera landscape dan penguncian gagang sudah ditangani sebelum publikasi.

Pemeriksaan ini memakai simulasi sentuhan di Windows. Safari pada iPhone/iPad fisik tetap perlu dicoba langsung oleh pengguna.

## Preview

Commit implementasi `b530ec1` berhasil dideploy melalui GitHub Actions run `48993991497`. Pemeriksaan langsung versi publik pada simulasi HP berhasil membuka laci Manusia & organisasi lalu map BodyPerformance, tanpa page error. Bukti berada pada `qa-public-touch-v22.json`.

- [Localhost v22](http://127.0.0.1:8771/?v=22)
- [Website v22](https://fahrezakautsar9-cpu.github.io/arich-research/?v=22)
