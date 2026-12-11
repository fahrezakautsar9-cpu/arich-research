# Publikasi kantor riset

12 Desember 2026. Target repo: https://github.com/fahrezakautsar9-cpu/arich-research.
Alamat Pages: https://fahrezakautsar9-cpu.github.io/arich-research/.

## Build mandiri

Sumber BodyPerformance yang telah disetujui disimpan di `content/body-performance/`.
Enam belas berkas ini adalah salinan persis sumber premium yang diuji di localhost.
Build menggunakan salinan dalam repo tersebut, sehingga tidak memerlukan folder
saudara `apg_project` pada mesin GitHub Actions. Untuk pembaruan Body berikutnya,
sinkronkan hanya daftar `BODY_FILES` di `scripts/body_bundle.py`, lalu jalankan build.

Render 4K, GLB dan pustaka Three.js disimpan di `studio/public/`. Publikasi tidak
menjalankan Blender ulang. Aset yang sudah ditinjau dipakai langsung agar hasil
publik sama dengan versi lokal. Log proses, cache bake dan tangkapan QA lokal
diabaikan oleh Git. Kredit aset tetap tercatat di `CREDITS.md`.

```powershell
python scripts/test_office_catalog.py
python scripts/build.py
```

## GitHub Pages

Workflow `.github/workflows/pages.yml` berjalan pada push ke `main` atau dispatch
manual. Workflow memvalidasi katalog, membangun `dist`, mengunggah artifact dan
men-deploy ke environment `github-pages`. Sumber Pages memakai GitHub Actions.
Cabang lama `gh-pages` tetap disimpan sebagai riwayat publikasi sebelumnya.

Tautan aset dan studi bersifat relatif untuk mendukung subdirektori
`/arich-research/`. Verifikasi rilis mencakup pemuatan model 3D, pilihan empat map,
perjalanan pembaca kembali ke slot kategori, BodyPerformance embedded dan tautan
studi langsung dari alamat publik. Status aktual publikasi dicatat setelah deploy.

## Pemeriksaan sebelum rilis

Build dari staged checkout bersih lulus tanpa folder saudara. Empat fixture katalog
lulus. Mode poster dan WebGL masing-masing lulus empat perjalanan studi serta
tiga eksperimen data pada prefix `/arich-research/`, tanpa pageerror. Pemindaian
pola kredensial pada berkas teks yang dikirim lulus. Hasil ada di
`studio/qa-release-subpath.json`.
