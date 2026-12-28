# Jelajah Padurenan V10.11 · 28 Desember 2026

[Mainkan peta 5 km](https://tddgnwn99.github.io/jelajah-padurenan/docs/?fusion=1) · [Buka dunia V10.7](https://tddgnwn99.github.io/jelajah-padurenan/docs/)

Pemain baru di peta 5 km mulai dengan berjalan kaki di depan Rumah Hijau. Gunakan **Lokasi** untuk kembali ke halaman, gerbang sekolah, masjid, atau akses jalan. Simpanan valid tetap didahulukan. Pilih **Eco** bila gerakan tersendat. Di browser yang pernah membuka versi lama, sambungkan internet dan muat ulang untuk mengisi cache baru.

## Cakupan dan sumber

Titik nol di −6.3252614, 106.9882698. Satuan meter dengan rotasi lokal 15°. Radius 5.000 m. Pack V10.10 r8 tetap utuh. Audit numerik memeriksa isi model dan konsistensi transformasi, bukan jarak kesalahan terhadap pengukuran lapangan.

| Unsur | Bukti dan tanggal | Status dan batas |
| --- | --- | --- |
| 76.590 sisi jaringan | [OSM](https://www.openstreetmap.org/copyright), 26 Des 2026, ODbL | Verified terhadap pack. Ada 76.161 lebar bertanda Estimated. Akses fisik dan kondisi hari ini belum diperiksa seluruhnya. |
| 114.778 poligon | OSM dan [Overture 16 Des 2026](data108/FULL1011-SOURCE.md), termasuk perkiraan ML | 20 konflik sumber dikecualikan. 114.758 poligon lolos, dirender dan diindeks. Uji ini tidak menghitung properti baru sebagai tapak sumber. |
| Tinggi tanah | [Copernicus WorldDEM-30](data108/README.md) | Estimated. DSM memuat permukaan dan objek. Profil uji dari x −480 ke −360 pada z −122 turun 5,86 m di model. Angka ini bukan survei jalan. |
| Petunjuk visual regional | [70 observasi dengan tanggal per titik](docs/streetprofile109-data.js) dari [audit sebelumnya](data108/STREETVIEW-5KM-REFINE109.md) | Verified untuk ciri yang tercatat, hanya pada ruas terkait dalam radius maksimum 60 m. Referensi tahun lain bisa berbeda. |
| K Teknik | [Pin pengguna](https://maps.app.goo.gl/UPwUv32LN9ryZMmx6), [catatan lokal](ENVIRONMENT.md) Januari 2019, Februari 2022 dan [rute](https://maps.app.goo.gl/HdcQPkiEe3Q16nZ89) | Bentuk rumah, tanah dan material mengacu pada pengamatan. Ukuran, perabot, lintasan tanah, letak tumpukan dan tanaman adalah Estimated. Bagian interior ilustratif. |
| Al-Muhtadin | Titik pagar [OSM 9992936435](https://www.openstreetmap.org/node/9992936435) di −624,7 / 325, masukan pemain, V10.7 dan catatan Narogong Mei 2025 | Titik pagar bersumber dari OSM. Hubungan ke sekolah, susunan sayap, serambi masjid di seberang, menara dan kubah Estimated. Truk menghalangi pandangan. Identitas persis tapak ML belum terkonfirmasi. |
| Vida | KartaView 1357206309, 20 Maret 2019, © Grab dan kontributor KartaView, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), pengamatan Mei 2025 | Palem, tepi jalan dan perkerasan tampak di foto. Bentuk, posisi pos dan kanopi Estimated. Tidak ada foto atau panorama dijadikan tekstur. |
| Kios, jemuran, selokan, kabel | [Titik acuan V10.7](docs/extras9.js), arsip observasi, tahun beragam | Procedural approximation dibatasi pada koridor terkait. Posisi dan ukuran diestimasi. Tanah atau dinding polos tanpa data menjadi Unverified placeholder. |

Seluruh posisi dekorasi tidak memiliki ketelitian yang sama dengan data sumber. Model tidak mewakili seluruh Padurenan secara satu banding satu. Sebagian bangunan dan gang belum memiliki data. Akses 5 km memakai navigasi manual. Mabar publik mempertahankan protokol lama. Gunakan versi sama untuk komposisi lokal yang konsisten. Tidak ada perubahan server.

## Perubahan teknis

- Mode sumber sebelumnya hanya membawa rumah, pohon dan beberapa tumpukan kayu dari dunia detail. Kini model rumah memiliki bukaan, interior, teras, stok kayu, tanah, vegetasi dan Stylo yang bisa dinaiki. Bentuk gerbang, sayap sekolah, masjid serta sebagian titik Vida dibuat terpisah dari graph jalan. Sampel clearance membatalkan penempatan objek yang mengganggu jalan.
- Sekarang petak tetangga dalam jangkauan 50 m ikut mengisi detail dekat. Anggaran geometri dibagi antarpetak. Detail lama bertahan sampai kelompok pengganti siap untuk pergerakan pendek. Prapemuatan dievaluasi setiap 64 m. Petak yang seluruhnya jauh di balik kabut tidak dikirim untuk digambar.
- Indeks jalan 48 m mempercepat kueri jarak pendek. Uji awal menemukan dua ruas dengan jarak sama dapat tertukar di simpang. Kasus seri sekarang kembali ke urutan lama. Ada 13.518 pembandingan jarak dan ID ruas yang identik.
- Tambahan fasad mencakup kisi, lubang angin, ambang, tutup atap dan variasi cat. Tepi jalan, drainase visual, jembatan kecil dan kabel mengikuti koridor. Batas muat, air, kendaraan, bangunan dan jalan diperiksa sesuai jenis objek. Bagian kecil tetap dekoratif.
- NPC melambat sebelum tikungan tajam. Kendaraan memakai transisi arah visual sementara posisi simulasi tetap di jalur. Gerak pandangan pejalan kaki mengikuti langkah. Area padat properti baru dikecualikan dari penempatan warga.
- Mode Seimbang pada layar sentuh dapat menurunkan resolusi internal dan jangkauan setelah perlambatan bertahan. Bayangan kontak tambahan tetap untuk kualitas tinggi. Profil Eco tetap tersedia. Buffer warna dan normal perantara dilepas setelah konversi ke atribut pigment untuk geometri statis sumber.
- Menu lokasi memprioritaskan tiga titik lokal dan meringkas informasi data. Cache v1011r1 memigrasikan pack lama yang cocok. Simpanan lama yang mengenai properti baru mendapat upaya pemindahan lokal, dengan pengecualian posisi terbang atau di atas atap.

## Pengujian

Jalankan dari root repo dengan Node.js. Pengujian browser memerlukan Playwright Core dan Chromium lewat CHROME_PATH. Untuk migrasi, sediakan arsip V10.10 r8 di baseline/docs. Server hanya diperlukan saat pengujian integrasi.

```sh
node tools/verify-1011.cjs geospatial.json
node tools/audit-v1010-full-map.cjs footprint-audit
node tools/check.cjs
node tools/test-map109.cjs
node tools/test-landmarks109.cjs
node tools/test-source-life108.cjs
node tools/test-handling109.cjs
node tools/test-mabar109.cjs
node tools/test-mabar109-engine.cjs
node tools/test-v1011-migration.cjs
```

Garis dasar perangkat lunak memakai Chromium 143, ANGLE SwiftShader, DPR 1 dan kamera berputar di Vida. Setelah 37 frame pemanasan, 50 frame direkam. Eco 844 × 390 dengan buffer 673 × 311 menghasilkan 30,0 FPS rata-rata. Seimbang adaptif menghasilkan 19,2 FPS dibanding 25,0 pada V10.10 r8 dalam seri yang sama. Beban geometri dan jumlah panggilan gambar turun pada akhir adaptasi, tetapi waktu frame masih berfluktuasi. Ini pengukuran singkat pada mesin uji dengan GPU perangkat lunak. Target HP 30/60 FPS dan ketahanan termal belum terbukti.
