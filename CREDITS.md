# Credits

## Model 3D Kabinet prototipe sebelumnya

Bagian ini mencatat aset yang masih disimpan dari prototipe awal. Katalog kantor terbaru memakai tiga kabinet orisinal pada bagian terakhir dokumen ini.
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

## Sudut kantor untuk tinjauan · 11 Desember 2026

Sumber adegan dan build ada di `studio/`. Render dibuat dengan Blender 4.3 Cycles.

| Aset Poly Haven | Berkas sumber | Ukuran terverifikasi | Sumber CC0 |
|---|---|---:|---|
| Wood Floor | 2K JPG diffuse, normal OpenGL, roughness | 2.983.667 / 1.863.576 / 2.267.559 B | https://polyhaven.com/a/wood_floor |
| Painted Plaster Wall | 2K JPG diffuse, normal OpenGL, roughness | 3.132.937 / 4.048.392 / 1.595.466 B | https://polyhaven.com/a/painted_plaster_wall |
| Poly Haven Studio | Radiance HDR 1024 × 512 | 1.682.195 B | https://polyhaven.com/a/poly_haven_studio |
| Desk Lamp Arm 01 | glTF 1K, BIN, tiga JPG | 4.453 / 736.804 / 651.826 / 702.522 / 780.379 B | https://polyhaven.com/a/desk_lamp_arm_01 |

Kabinet menggunakan aset Modern Wooden Cabinet yang dicatat di atas. Model dan tekstur baru diambil dari domain unduhan resmi `dl.polyhaven.org`. Seluruh aset Poly Haven tersebut berlisensi CC0, https://polyhaven.com/license.

Modifikasi bahan dinding mencampur albedo sumber dengan warna cat terang dan menurunkan kekuatan normal. Penempatan, pembingkaian, exposure serta pencahayaan disusun untuk adegan ini. Dinding, jendela, meja, monitor, keyboard, buku, bingkai dan tulisan dibuat khusus dengan geometri Blender. Grafik pada cetakan Karhutla memakai tiga hitungan label sistem yang tercatat di `content/studies.json` dan plan.

Render 4K mempertahankan material PBR dan pencahayaan Cycles. Ekspor GLB terbaru memakai tujuh atlas cahaya terpisah yang sudah melalui AgX dan kamera yang sama. Badan kabinet dan lantai mendapat atlas 4096 × 4096, sedangkan kedua pintu, ruang, cetakan, dan meja mendapat atlas 2048 × 2048. Sisi dalam pintu mempertahankan material PBR asli dan UV sumber agar menerima cahaya saat berayun. Pintu berputar 95° pada origin model. Permukaan baked mendapat kalibrasi exposure per material terhadap render acuan. Lantai menerima bayangan pintu secara dinamis.

## Tiga kabinet arsip · versi 4 · 11 Desember 2026

Versi ini menggantikan sideboard dan pintu berengsel di prototipe sebelumnya. Tiga kabinet dan lacinya merupakan geometri orisinal yang dibuat di `studio/build_corner.py`. Bentuk umum kabinet arsip kayu mengikuti referensi pengguna; gambar referensi dan logo di dalamnya tidak dipakai sebagai tekstur atau aset situs.

- **Oak Veneer 01**, Jenelle van Heerden / Poly Haven, CC0. [Sumber resmi](https://polyhaven.com/a/oak_veneer_01) · [Lisensi](https://polyhaven.com/license). Diffuse, normal OpenGL dan roughness JPG 2K: 2.831.117 / 2.429.019 / 3.968.436 byte, disimpan di `studio/source-assets/`.
- Lantai, dinding, HDRI dan lampu tetap memakai sumber Poly Haven yang tercatat di atas. Tiga cetakan dinding dibuat khusus dari angka pada `content/studies.json`.
- Tujuh atlas statis: lantai 4096 × 4096; ruang, cetakan, meja dan tiga badan kabinet masing-masing 2048 × 2048. Ketiga laci mempertahankan UV dan material PBR agar cahaya berubah saat ditarik 0,34 meter. Laci disembunyikan selama bake agar tidak meninggalkan bayangan beku.
- Kamera Blender dan browser sama. Render acuan 3840 × 2160 memakai Cycles; browser memakai Three.js lokal, filtering anisotropik, atlas cahaya serta bayangan laci dinamis. Warna dan pantulan kedua renderer masih dapat berbeda.

## Interaksi berkas · versi 5 · 11 Desember 2026

Folder, kertas dan tinta di dalam model yang sama dipisahkan menjadi grup bergerak saat dimuat. Lembar di atas folder memakai CanvasTexture dari judul dan SVG studi yang sudah tersedia; pelat nama pada laci juga dibuat secara runtime. Tidak ada aset eksternal atau model baru yang diunduh. `document-flight.js` memproyeksikan keempat sudut kertas 3D untuk menyambungkan gerak ke permukaan HTML. Konten studi dan data sumber tetap sama.
# Pemandangan jendela versi 21

Pemandangan taman pada `studio/public/garden-view.webp` dibuat dengan imagegen berdasarkan arahan visual kantor. Bayangan kanopi memakai tekstur prosedural yang diproyeksikan pada koordinat dunia. Poster siang dan malam versi ini diambil dari scene Three.js pada ukuran native 3840 × 2160 agar cocok dengan ruang interaktif.
