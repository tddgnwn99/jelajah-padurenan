# Jelajah Padurenan

**[Mainkan Jelajah Padurenan](https://tddgnwn99.github.io/jelajah-padurenan/)**

Walkthrough 3D Padurenan, Bekasi yang bisa dimainkan lewat browser di HP dan desktop. V6.1 mencakup lima kendaraan, Garasi 360°, tur, kamera orang pertama dan ketiga, terbang, dan pilihan suasana. Rute dan bangunan merupakan rekonstruksi ilustratif. Gunakan peta resmi untuk navigasi.

## Menu utama

Pilih **Mulai Jelajah** untuk masuk di K Teknik atau **Pilih Lokasi** untuk berangkat dari titik lain. Tombol roda gigi mengatur waktu, kualitas grafis, sensitivitas dan warga yang berjalan. Ilustrasi Home terpisah dari tampilan 3D.

Saat bermain, tekan **Esc** atau ketuk **ikon rumah** di kiri atas. Pilih **Lanjutkan** untuk kembali ke posisi sebelumnya. Jeda ini berlaku selama halaman tetap terbuka. Memuat ulang halaman akan mengulang sesi.

## Menjalankan game

Buka `docs/index.html` atau jalankan `python -m http.server 8000 --directory docs` dari root repo dan buka http://localhost:8000/. Tidak ada dependensi yang perlu diunduh untuk memainkan game.

## Merilis pembaruan

GitHub Pages menerbitkan branch `main`. Jika sumbernya `/(root)`, halaman utama mengarahkan pemain ke `docs/`. Jika sumbernya `/docs`, game terbuka langsung. Kedua pengaturan memakai file game yang sama. Periksa hasil publikasi pada tab Actions.

- Sunting isi `docs/` di clone terbaru. Gunakan path relatif dan perbarui parameter versi file yang berubah.
- Jalankan `node tools/check.cjs` untuk memeriksa referensi file, membuat dunia 3D dan menguji dua rute. Gunakan Node.js 20 atau lebih baru.
- Periksa tampilan desktop, portrait dan landscape.
- Dari clone dengan Git yang sudah terautentikasi, `node tools/release.cjs "V7 - Perbarui lingkungan"` menjalankan uji lalu melakukan commit dan push untuk perubahan game di `docs/`. Perintah ini menolak tujuan lain, konflik versi dan file di luar pola rilis.
- Untuk perubahan selain file game, tinjau dan commit secara terpisah. Jangan simpan kredensial dalam repo.

Pengaturan pemain dan catatan koreksi berada di penyimpanan lokal browser masing-masing. Data lokal tidak berpindah antar-domain.
