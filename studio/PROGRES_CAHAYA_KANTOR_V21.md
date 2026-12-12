# Cahaya hangat dan pemandangan pepohonan

Ruang 3D sekarang memperlihatkan pepohonan di balik jendela dan cahaya hangat yang masuk melalui bukaan jendela sebenarnya. Arah proyeksi menghasilkan bidang cahaya diagonal pada dinding, lantai dan kabinet, disertai bayangan dedaunan yang lembut.

Pemandangan memakai aset garden-view.webp yang disiapkan integrator. Bidang gambar berada di belakang bingkai jendela sehingga perpindahan kamera tetap memperlihatkan perspektif jendela. Material pemandangan memudar bersama bobot siang hingga kembali ke panel jendela malam.

Pola dedaunan dan bidang cahaya dihitung pada koordinat dunia dalam shader material baked. Pola mengikuti permukaan kabinet ketika laci bergerak. Geometri kantor, UV atlas dan posisi area klik tetap memakai sumber yang sama. Material mendapat sedikit pantulan warna hangat untuk menjaga hubungan warna di luar sinar langsung.

Modul office-daylight.js menyediakan createOfficeDaylight(scene,renderer) dan setWeight(dayAmount). Scene mengekspor setDaylightWeight(value). Integrator menghubungkan bobot tersebut dengan 1 - nightMix serta mempertahankan callback shader ketika atlas malam dipasang.

Efek memakai tekstur kanopi prosedural dan satu material pemandangan. Perubahan bobot meminta render seperti interaksi kantor lainnya. Tidak ada loop animasi tambahan saat kantor diam.

## Pemeriksaan

qa_sunlit_office_v21.py memuat sumber dan aset taman yang sebenarnya melalui route lokal. Pemandangan berhasil dimuat, posisi target ketiga kategori tetap sama, dan setiap kategori dapat dibuka serta ditutup melalui keyboard. Perpindahan ke malam dan kembali ke siang selesai tanpa kesalahan halaman, kesalahan shader atau permintaan jaringan gagal.

Dua puluh putaran tambahan siang–malam–siang juga lulus. Jumlah program shader tetap sama sesudah seluruh putaran. Bukti ada pada qa-daylight-v21.json.

Gambar qa-daylight-polished-v21.png memperlihatkan versi akhir dengan warna lebih hangat serta dedaunan di sekitar bingkai kiri dan kabinet. Pemeriksaan gambar memastikan cahaya tetap mengikuti bidang dinding dan furnitur. Gambar malam serta kembali ke siang tersimpan sebagai pasangan pembanding.

Pemandangan luar memakai gambar sebagai latar 3D dan kanopi memakai proyeksi shader. Pepohonan di luar belum berupa geometri pohon yang dapat dijelajahi. Perbedaan ini dicatat agar visual dapat dievaluasi sesuai cakupan.
