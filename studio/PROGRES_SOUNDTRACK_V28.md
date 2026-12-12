# Narasi sintetis penuh dan backsound — v28

## Revisi pengguna

Seluruh narasi memakai hasil sintesis dari referensi VN pengguna. Rekaman VN asli tidak dimasukkan ke soundtrack. Sumber narasi adalah `narration-cloned-72s.wav` dari v27; hash sumber dicatat pada bukti pencampuran. Pipeline pencampuran tidak membuka berkas rekaman referensi.

Video mempertahankan alur kamera monitor → buku → telepon yang kontinu serta durasi 72 detik. Subtitle diperbarui mengikuti seluruh kalimat sintetis, termasuk bagian pembuka dan petunjuk pinch zoom.

## Musik dan sound design

Backsound memakai **Reverie — Scott Buckley**, musik instrumental piano, synth dan strings dari [halaman resmi](https://www.scottbuckley.com.au/library/reverie/). Musik diunduh dari tautan MP3 yang disediakan pencipta dan dipakai sebagai cuplikan yang disinkronkan dengan video.

Musik berlisensi CC BY 4.0 dan memerlukan atribusi. Kredit sudah disiapkan pada caption LinkedIn serta bagian penutup video. Ketentuan sumber ada pada [Using This Music](https://www.scottbuckley.com.au/library/using-this-music/).

Musik diberi EQ ringan serta fade in/out. Saat narasi berlangsung, musik turun sekitar 8 dB dengan attack pendek dan release lembut. Jendela ducking mengikuti kalimat agar jeda napas tidak membuat volumenya naik-turun cepat. RMS musik ketika ada suara sekitar 15 dB di bawah RMS narasi pada campuran sebelum encoding.

Foley laci, gesekan kertas, penutupan buku dan gagang telepon dibuat prosedural pada waktu gerak objek yang sesuai. Ambience hujan stereo naik saat adegan hujan dan mereda menuju blue hour. Foley ini merupakan sound design untuk video.

## Pemeriksaan

- Campuran berdurasi 72 detik, stereo 48 kHz.
- Narasi hanya bersumber dari klip hasil sintesis; tidak ada campuran VN asli.
- Puncak campuran sebelum encoding sekitar 0,648, sehingga tidak terjadi hard clipping pada WAV.
- Dua cuplikan ucapan yang diperiksa kembali melalui ASR setelah pencampuran tetap terbaca sesuai naskah: “pilih berkas untuk membuka studi” dan “cerah perlahan menjadi mendung”.
- Bukti sumber serta level audio: `sound-design-v28-verification.json`.

Keseimbangan dan selera musik tetap dapat dinilai pengguna dengan mendengarkan master.

## Output lokal

Folder `antigravity/review-video-linkedin-v28`:

- `The-Arich-LinkedIn-72s-4K-Musik.mp4`
- `mix-72s.wav`
- `narration-only.wav`, `music-ducked.wav`, `foley-ambience.wav`
- `CAPTION_LINKEDIN.md`, `CREDITS_AUDIO.md`

Lisensi bobot model narasi tetap CC BY-NC 4.0 sebagaimana dicatat pada v27. Lisensi musik yang berbeda tidak mengubah ketentuan model suara. Rekaman pribadi, profil suara, sumber MP3 dan master media tetap lokal; repository hanya menyimpan pipeline dan dokumentasi.

## Master akhir

Master selesai pada 3840 × 2160, 30 fps, durasi tepat 72 detik, ukuran 113.336.077 byte. Seluruh 2.160 frame berhasil didekode tanpa segmen hitam. Audio AAC stereo 48 kHz memiliki puncak terukur −1,1 dB. Bukti ekspor: `master-soundtrack-v28-verification.json`.
