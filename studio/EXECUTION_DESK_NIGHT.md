# Implementasi map BodyPerformance dan waktu kantor

12 Desember 2026. Spesifikasi mengikuti RENCANA_MEJA_DAN_SUASANA.md, dengan cakupan satu map BodyPerformance dan cahaya otomatis pada preview localhost.

Tim animasi memiliki office-scene.js, pose meja dan kamera. Tim cahaya memiliki builder, bake, office-lighting.js, office-clock.js dan aset malam. Tim QA memiliki harness serta hasil pengujian. Integrator memiliki studio.js, template, CSS, build dan integrasi.

- [x] Integrasikan tindakan Taruh di meja dan kontrol baca/kembalikan, sumber navigasi dan sesi.
- [x] Hubungkan parkFile, returnParkedFile, focusDesk dan proyeksi map fisik.
- [x] Pasang jam lokal dengan fajar 05.30–06.00 dan senja 17.30–18.00, poster dan cahaya 3D.
- [x] Panggang serta tinjau aset malam dengan kamera dan UV final.
- [x] Verifikasi Body pergi–baca–kembali, ketiga studi lain, keyboard, poster ponsel, pemulihan sesi serta kondisi waktu.
- [x] Publikasikan build lokal dan catat bukti serta batas yang masih ada.

Gerbang review meliputi map ganda, pembatalan di tengah transfer, Back dari iframe, mode gambar/3D saat map diparkir dan perubahan waktu saat animasi. API cahaya menerima bobot 0–1. Pengendali navigasi menunda pembaruan saat transfer berlangsung. Satu set aset malam dimuat saat dibutuhkan.
