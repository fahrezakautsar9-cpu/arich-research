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

## Hasil publikasi

Rilis `881706796577397abdd826901417b6bd9cbbefb1` sudah aktif di
[kantor publik](https://fahrezakautsar9-cpu.github.io/arich-research/).
[Workflow 48842028198](https://github.com/fahrezakautsar9-cpu/arich-research/actions/runs/48842028198)
selesai dengan status success.

Pengujian Edge langsung pada origin publik lulus untuk empat perjalanan riset
dan tiga eksperimen data pada masing-masing mode poster dan WebGL. Tidak ada
pageerror atau respons aset aplikasi berstatus 400 ke atas. Sebanyak 22 URL
langsung mengembalikan HTTP 200, mencakup empat halaman studi, GLB, render asli
4K dan seluruh 15 aset pendamping BodyPerformance, termasuk PDF, PPTX, R dan CSV.
Bukti lengkap ada di [studio/qa-public-deployment.json](studio/qa-public-deployment.json).
Ponsel fisik belum diuji; hasil emulasi ponsel lokal tercatat pada catatan versi 9.

Commit setelah rilis yang hanya mencatat bukti memakai `[skip ci]` agar tidak
menjalankan publikasi ulang untuk dokumentasi. Push perubahan aplikasi ke `main`
berikutnya tetap memicu workflow secara otomatis.

## Rilis kantor versi 20

Rilis aplikasi `221af49f600cc613523a358e4bb5de17af9e5aac` sudah aktif melalui
[workflow 48919713916](https://github.com/fahrezakautsar9-cpu/arich-research/actions/runs/48919713916)
dengan status success.

Pemeriksaan langsung pada origin publik memverifikasi build 20, empat perjalanan
studi dan dua belas jawaban telepon pada poster serta WebGL. Keduanya selesai
tanpa kesalahan halaman atau respons aset aplikasi gagal. Dua belas URL langsung,
termasuk render malam 4K dan GLB malam, mengembalikan HTTP 200.
Bukti ada pada [studio/qa-public-v20.json](studio/qa-public-v20.json).
