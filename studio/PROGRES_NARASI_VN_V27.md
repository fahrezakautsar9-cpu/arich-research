# Narasi dengan referensi VN pengguna — v27

## Hasil yang disiapkan

Video mempertahankan durasi 72 detik dan alur kamera kontinu monitor → buku → telepon dari v26. Pembuka memakai rekaman VN asli pengguna. Penjelasan sesudah pembuka memakai suara sintetis yang dibentuk dari referensi VN tersebut. Label penutup menjelaskan kombinasi VN asli dan narasi sintetis.

VN berformat Opus mono berdurasi sekitar 11,97 detik. Pemrosesan dilakukan lokal. Salinan PCM 24 kHz memakai high-pass 65 Hz dan low-pass 10 kHz. Rekaman pribadi, representasi suara, bobot model dan berkas master video tidak dimasukkan ke repository publik.

## Pembentukan suara

Model Bahasa Indonesia `dev-rexpro/masbro-f5-tts` dijalankan dengan konfigurasi F5TTS_v1_Base pada GPU laptop. Pipeline memakai F5-TTS 1.2.0, Torch/Torchaudio 2.6.0 CUDA 12.4, x-transformers 1.44.8, Vocos serta 32 langkah inferensi. Setiap kalimat dibuat terpisah, lalu ditempatkan pada timeline tanpa mempercepat ujaran.

Pemeriksaan ASR lokal dipakai untuk menemukan ucapan yang tidak mengikuti naskah. Kalimat pembuka, metode dan penutup dibuat ulang agar lebih jelas. Beberapa perbedaan hasil ASR berupa ejaan atau pemenggalan kata tetap dicatat; ASR tidak menggantikan penilaian pendengar terhadap intonasi.

Pembanding speaker embedding terhadap lima klip lanjutan menghasilkan rata-rata cosine similarity sekitar 0,87 dengan VN referensi. Skor ini merupakan pembanding teknis, bukan persentase kemiripan atau jaminan identitas. Penilaian kemiripan akhir tetap memerlukan pendengaran pengguna.

## Atribusi model

- [Masbro F5-TTS](https://huggingface.co/dev-rexpro/masbro-f5-tts): bobot model berlisensi **CC BY-NC 4.0**, dengan batas penggunaan nonkomersial.
- [F5-TTS](https://github.com/SWivid/F5-TTS): kode berlisensi MIT.
- [Vocos](https://huggingface.co/charactr/vocos-mel-24khz): vocoder yang dipakai model.

Lisensi bobot suara perlu diperhatikan untuk rencana pemakaian video secara komersial. Paket lokal menyertakan atribusi dan draf caption dengan penanda narasi sintetis.

## Berkas lokal

Folder `antigravity/review-video-linkedin-v27`:

- `The-Arich-LinkedIn-Suara-Pribadi-72s-4K.mp4`: video dengan VN asli dan lanjutan sintetis.
- `narration-72s.wav`: audio yang dipasang ke video.
- `narration-cloned-72s.wav`: pembanding narasi yang seluruhnya disintesis.
- `subtitles.srt`: caption sesuai susunan audio.
- `CREDITS_SUARA.md`: sumber dan lisensi.

Rekaman asli dipakai pada sekitar 12 detik pertama. Narasi sintetis mulai pada 14,2 detik, dengan jeda untuk melihat laci dan berkas bergerak. Akhir narasi berada sebelum detik ke-72.

Pemeriksaan ekspor menyeluruh dicatat setelah master selesai.

## Verifikasi akhir

Master selesai pada 3840 × 2160, 30 fps, durasi tepat 72 detik, ukuran 113.133.650 byte. Seluruh 2.160 frame berhasil didekode, tanpa segmen hitam. Audio AAC stereo 48 kHz dengan puncak terukur −1,2 dB. Bukti teknis ada pada `studio/video_review_4k/master-voice-v27-verification.json`.

Kontak frame diperiksa untuk keterbacaan caption, metode, telepon dan penutup. VN asli serta lanjutan sintetis ditempatkan tanpa tumpang tindih. Rekaman dan profil suara tetap lokal; yang dipush hanya pipeline serta catatan progres.
