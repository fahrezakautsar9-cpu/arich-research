# Paket video LinkedIn — kantor v25

## Arah edit

Master baru berdurasi 60 detik, dengan rekaman native 3840 × 2160 pada 30 fps dari website v25. Fokus pada pengalaman kantor, gerakan berkas dan kontrol sentuh. Isi serta kesimpulan riset tidak dijelaskan dalam narasi.

| Waktu | Adegan |
|---|---|
| 00–04 | Pembuka “Portofolio yang bisa kamu masuki.” |
| 04–08 | Pinch zoom dua jari, dengan penanda sentuh untuk demonstrasi |
| 08–14 | Laci dibuka dan didorong kembali |
| 14–19 | Map dibuka menjadi studi dan kembali |
| 19–24 | Berkas dibawa ke meja dan dikembalikan |
| 24–28 | Monitor dan dashboard |
| 28–32 | Buku metode |
| 32–36 | Telepon dan pilihan pertanyaan |
| 36–44 | Cerah perlahan menjadi mendung |
| 44–52 | Hujan tipis muncul pada kaca |
| 52–60 | Blue hour, lampu hangat dan ajakan masuk |

Perubahan cuaca direkam langsung dari pilihan suasana website, berlangsung delapan detik per tahap. Kamera tetap pada komposisi yang sama agar perubahan cahaya mudah diikuti. Label kecil menjelaskan “Demo suasana pilihan”.

## Narasi

Suara diganti ke id-ID-GadisNeural melalui edge-tts, rate −3% dan pitch −2 Hz. Narasi merupakan suara sintetis. Kalimat dipendekkan, ditempatkan per fitur dan diberi jeda. Padding hening pada awal dan akhir take dipotong; kecepatan bicara dipertahankan. Pencampuran audio memakai array berdurasi tetap 60 detik untuk menjaga ukuran output terukur.

Narasi tidak memakai ungkapan promosi umum atau daftar temuan riset. Subtitle menyatu dengan video agar isi tetap dapat diikuti tanpa audio. Caption draf LinkedIn disiapkan sebagai berkas terpisah untuk disunting pengguna.

## Output

Folder media lokal: `antigravity/review-video-linkedin-v25`.

- `The-Arich-LinkedIn-60s-4K.mp4`: master utama.
- `The-Arich-LinkedIn-Cover-4K.png`: cover dari pembuka yang sama dengan website.
- `subtitles.srt`: subtitle pendamping.
- `CAPTION_LINKEDIN.md`: draf tulisan post.
- `PANDUAN_UPLOAD.md`: petunjuk paket serta sumber spesifikasi LinkedIn.

Pipeline berada di `studio/video_review_4k/` dengan nama `capture_linkedin_v25.py`, `voice_linkedin_v25.py`, `edit_linkedin_v25.py`, dan `verify_linkedin_v25.py`.

Master memakai MP4 H.264 High, yuv420p, CRF 14, faststart dan AAC stereo 48 kHz. Bitrate video dibatasi 28 Mbps ditambah audio 192 Kbps. [Persyaratan LinkedIn](https://www.linkedin.com/help/linkedin/answer/a7174587) mencantumkan resolusi maksimum 4096 × 2304, frame rate 10–60 fps dan bitrate maksimum 30 Mbps; diperiksa pada 12 Desember 2026.

Video disiapkan untuk diunggah pengguna. Belum ada post yang dikirim ke LinkedIn. Bukti verifikasi ekspor ditambahkan setelah pemeriksaan seluruh frame selesai.

## Hasil akhir

Master selesai dan seluruh 1.800 frame berhasil didekode pada 3840 × 2160, 30 fps, durasi tepat 60 detik. Audio AAC stereo 48 kHz, puncak −2,1 dB. Tidak ditemukan segmen hitam. Ukuran berkas 97.997.021 byte, sekitar 98 MB. Bukti berada di `studio/video_review_4k/master-linkedin-v25-verification.json`.

Adegan buku memakai pre-roll dua detik sebelum potongan terpilih agar kartu metode sempat muncul penuh. Frame akhir dicek ulang setelah perbaikan edit. Narasi tetap pada kecepatan asli take, dengan jeda di antara fitur.

Website cuaca v25 juga sudah live dan diperiksa langsung pada simulasi tablet. Publikasi cuaca dicatat pada `PROGRES_CUACA_V25.md`. Berkas master video tetap berada di folder media lokal agar bisa diunggah pengguna ke LinkedIn.
