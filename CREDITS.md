# Credits

## Model 3D Kabinet
- **Nama aset:** `modern_wooden_cabinet` (2K PBR glTF) dari **Poly Haven**
- **Lisensi:** Creative Commons Zero (CC0 1.0) — <https://creativecommons.org/publicdomain/zero/1.0/>
- **Sumber resmi:** <https://polyhaven.com/a/modern_wooden_cabinet>
- **Berkas:** `static/assets/cabinets/modern_wooden_cabinet/modern_wooden_cabinet_2k.gltf`, `modern_wooden_cabinet.bin` (1.170.136 B), dan tekstur PBR 2K (`diff` 2.750.362 B, `nor_gl` 2.038.931 B, `arm` 2.250.188 B).
- **Modifikasi:** Tidak ada modifikasi geometri; satu berkas glTF dimuat sekali dan dikloning untuk tiga instans lemari (berbagi tekstur GPU), dengan pintu `door_l` dan `door_r` berayun keluar pada sumbu Y.
- **Cadangan low-poly sebelumnya:** `static/assets/cabinets/cabinetBed.glb` (Kenney Furniture Kit 2.0, CC0 1.0, 7.496 B).

## Pustaka Renderer 3D Lokal
- **Nama:** Three.js + `GLTFLoader` (`three@0.170.0`)
- **Lisensi:** MIT License — lihat `static/vendor/THREE-LICENSE.txt`
- **Berkas lokal:** `static/vendor/three-cabinet.min.js` (561.788 byte mentah; ~139,3 KB terkompresi gzip), dimuat opsional hanya pada halaman katalog desktop yang memenuhi syarat.

## Visualisasi & Poster
- **Poster kabinet HTML/CSS:** Dibuat khusus untuk proyek ini sebagai tampilan awal ringan dan fallback tanpa WebGL/JS.
- **Figur bukti studi (`static/assets/studies/*.svg`):** Grafik vektor orisinal yang diturunkan dari angka teraudit masing-masing studi (`karhutla-pulse.svg`, `salifort-motors.svg`, `rupiah-index.svg`).
