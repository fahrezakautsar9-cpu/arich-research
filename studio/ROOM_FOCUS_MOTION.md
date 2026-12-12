# Fokus monitor, meja dan gagang laci

12 Desember 2026. Modul adegan menyediakan fokus fisik sebelum panel dashboard atau catatan metode muncul.

## API adegan

- `focusRoomObject(kind, immediate=false)` menerima `monitor` atau `methods`. Posisi kamera sebelum fokus disimpan. Kamera bergerak selama 650 ms memakai easing yang juga dipakai pada laci. Monitor tampil dari depan. Metode tampil dari atas buku dan permukaan meja.
- `restoreRoomObject(immediate=false)` mengembalikan posisi kamera tersimpan dan memadamkan layar monitor.
- `setMonitorPower(value, immediate=false)` menaikkan atau menurunkan opasitas kaca layar selama 220 ms. Tekstur kanvas menampilkan empat judul riset dengan latar hijau gelap dan tinta hangat. Layar berada sedikit di depan permukaan baked agar bagian kaki monitor tidak menembus gambar.
- `getCloseDrawerAnchor(slug)` menerima kategori atau slug riset dan mengembalikan posisi viewport gagang. Titik mengikuti perpindahan laci. Pusat gagang di koordinat dunia adalah `(cabinetX, .69, -1.658 + opening*.34 + hover*.004)`.

Viewport sempit menyesuaikan jarak kamera dari lebar objek yang diproyeksikan. Posisi fokus tetap berada di tengah bidang kamera. Integrator memusatkan area panorama agar fokus juga berada dalam bagian layar yang terlihat pada ponsel.

## Pemeriksaan

Pemeriksaan sintaks Node lulus. Uji Edge headless terisolasi memanggil fokus monitor, mengembalikan kamera, lalu fokus metode. Opasitas monitor mencapai satu ketika aktif dan nol setelah kembali. Ketiga gagang laci menghasilkan koordinat viewport yang valid setelah laci dibuka. Tidak ada pageerror.

Tinjauan visual memeriksa `qa-monitor-focus-isolated.png` dan `qa-methods-focus-isolated.png`. Monitor terlihat utuh di tengah layar dengan empat judul terbaca. Sudut metode memperlihatkan buku di kiri dan keyboard di kanan dari atas. Pengujian ini memeriksa API adegan. Urutan munculnya dialog serta kontrol gagang diuji dalam harness integrasi milik tim QA.

Artefak data pemeriksaan awal berada di `qa-room-focus-isolated.json`. Kamera dan bidang kaca diperbaiki sesudah tinjauan awal. Screenshot terakhir memakai sumber yang sudah diperbaiki.
