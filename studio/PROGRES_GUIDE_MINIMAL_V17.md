# Guide gagang yang lebih minimalis

Preview [localhost v17](http://127.0.0.1:8771/?v=17).

Guide gagang memakai satu baris teks kecil di bawah gagang. Desktop menampilkan **Klik dua kali** saat diarahkan, ponsel menampilkan **Tap dua kali**, dan keadaan memegang menampilkan **Geser ke dalam**. Ketika seretan dimulai, petunjuk memudar selama 180 ms.

Teks berwarna cream dengan bayangan tipis untuk keterbacaan di atas kayu. Guide memakai latar transparan. Sasaran sentuh tetap 64 × 44 piksel CSS. Fokus keyboard memiliki garis satu piksel. Kursor grab dan grabbing memberi respons pada keadaan pegangan.

Perubahan sumber ada pada stylesheet kantor, teks integrasi dan versi template. Dua klik untuk memegang serta progres laci memakai modul gestur v16.

Pemeriksaan desktop 3D dan ponsel 3D emulasi membuktikan guide transparan, tanpa panah atau outline pada aktivasi pointer. Petunjuk menghilang selama seretan dan laci berhasil ditutup. Kedua varian selesai tanpa kesalahan halaman. Bukti tersimpan pada `qa-guide-v17.json` dan tangkapan layar `qa-guide-v17-*.png`. Peninjauan gambar menyesuaikan posisi serta warna teks agar terpisah dari permukaan gagang gelap.
