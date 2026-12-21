# Jelajah Padurenan

**[Mainkan Jelajah Padurenan](https://tddgnwn99.github.io/jelajah-padurenan/)**

Walkthrough 3D Padurenan, Bekasi yang bisa dimainkan lewat browser di HP dan desktop. V7 mencakup lima kendaraan, Garasi 360°, tur, kamera orang pertama dan ketiga, terbang, dan pilihan suasana. Rute dan bangunan merupakan rekonstruksi ilustratif. Gunakan peta resmi untuk navigasi.

## Yang baru di V7

- Langit berawan, dedaunan yang bergerak, genteng, pot bunga, teras, cahaya sore dan pantulan di danau. Pilih **16.30 Sore** untuk suasana yang mendekati ilustrasi Home.
- Dari **Pilih Lokasi → Teras rumah hijau**, dekati Bu Rini saat sore. Hadap ke arahnya lalu pilih **Sapa** atau tekan **T**. Aktivitas warga berubah sesuai waktu. Nama dan dialog warga fiktif.
- Motor dan mobil melintas dua arah. Angkot berhenti di dekat sekolah. Ketuk ikon suara untuk mengaktifkan audio lingkungan dan kendaraan. Ketuk klakson atau tekan **H** saat berkendara.
- Pilihan **Otomatis** menyesuaikan resolusi saat bergerak. Untuk HP yang kesulitan, pilih **Hemat** dan kurangi aktivitas dengan mematikan kendaraan lewat atau warga.

## Menu utama

Pilih **Mulai Jelajah** untuk masuk di K Teknik atau **Pilih Lokasi** untuk berangkat dari titik lain. Tombol roda gigi mengatur waktu, kualitas grafis, sensitivitas dan warga yang berjalan. Ilustrasi Home terpisah dari tampilan 3D.

Saat bermain, tekan **Esc** atau ketuk **ikon rumah** di kiri atas. Pilih **Lanjutkan** untuk kembali ke posisi sebelumnya. Jeda ini berlaku selama halaman tetap terbuka. Memuat ulang halaman akan mengulang sesi.

## Menjalankan game

Jalankan `python -m http.server 8000 --directory docs` dari root repo dan buka http://localhost:8000/. Seluruh aset dan [Three.js r160](docs/vendor/LICENSE-THREE.txt) disertakan secara lokal. Renderer Three.js memakai WebGL dengan geometri yang dikelompokkan per area dan tingkat detail. Jika WebGL tidak tersedia, game memakai Canvas dengan efek yang lebih sederhana.

## Merilis pembaruan

GitHub Pages menerbitkan branch `main`. Jika sumbernya `/(root)`, halaman utama mengarahkan pemain ke `docs/`. Jika sumbernya `/docs`, game terbuka langsung. Kedua pengaturan memakai file game yang sama. Periksa hasil publikasi pada tab Actions.

- Sunting isi `docs/` di clone terbaru. Gunakan path relatif dan perbarui parameter versi file yang berubah.
- Jalankan `node tools/check.cjs` untuk memeriksa referensi file, memvalidasi geometri Three.js, titik awal, simulasi lalu lintas dan dua rute. Gunakan Node.js 20 atau lebih baru.
- Periksa tampilan desktop, portrait dan landscape.
- Dari clone dengan Git yang sudah terautentikasi, `node tools/release.cjs "V7 - Perbarui lingkungan"` menjalankan uji lalu melakukan commit dan push untuk perubahan game di `docs/`. Perintah ini menolak tujuan lain, konflik versi dan file di luar pola rilis.
- Untuk perubahan selain file game, tinjau dan commit secara terpisah. Jangan simpan kredensial dalam repo.

Pengaturan pemain dan catatan koreksi berada di penyimpanan lokal browser masing-masing. Data lokal tidak berpindah antar-domain.
