# Jelajah Padurenan

**[Mainkan Jelajah Padurenan](https://tddgnwn99.github.io/jelajah-padurenan/docs/)**

Walkthrough 3D Padurenan, Bekasi yang bisa dimainkan lewat browser di HP dan desktop. V10.7 mencakup sembilan kendaraan, Garasi 360°, tur, kamera orang pertama dan ketiga, terbang, dan pilihan suasana. Rute dan bangunan merupakan rekonstruksi ilustratif. Gunakan peta resmi untuk navigasi.

## V10.16 · Living Bekasi

Reborn mempertahankan kawasan inti V10.7 dan perluasan 5 km. Detail baru mencakup garis lapangan Gempol, pos ronda, kios, bengkel, akses sekolah dan masjid. Di luar kawasan inti, bentuk fasad mengikuti jenis bangunan dan variasi lokal. Detail tambahan bersifat ilustratif.

- Aktifkan suara untuk mendengar aktivitas di sekitar lokasi. Efek ini dibuat dengan Web Audio dan mengikuti jarak serta penghalang.
- Mode Hemat dan Seimbang melewati pascaproses baru. Mode Tinggi dan Ultra menambahkan penyesuaian warna dan penghalusan tepi. Kecepatan di HP bergantung pada perangkat.
- Paket peta besar dapat didekompresi di worker. Cache geometri terbatas membantu saat kembali melewati ruas yang sama.
- Boncengan memeriksa beda ketinggian, kecepatan dan pembaruan posisi. Jika posisi pengemudi berhenti diperbarui selama sekitar 4,5 detik, penumpang dilepas.

[Mulai Reborn](https://tddgnwn99.github.io/jelajah-padurenan/docs/?release=1016r1) · [Klasik V10.7](https://tddgnwn99.github.io/jelajah-padurenan/docs/?classic=1) · [Geografis V10.11 dan Mabar](https://tddgnwn99.github.io/jelajah-padurenan/docs/?fusion=1)

**Main bersama** membuka Mabar dari halaman awal. Gunakan nama panggilan hingga 8 karakter dan pilih warna. Ketuk **Buat ruang** lalu bagikan kode R-XXXXXX hanya ke teman di versi yang sama. Teman memilih **Gabung**. **Tutup** menyembunyikan panel dan **Keluar** memutus koneksi. Jika koneksi internet hilang sebentar, klien mencoba menyambung kembali ketika sesi masih berlaku.

- Untuk ikut kendaraan, berdiri dalam jarak 6 m dari pengemudi yang berhenti. Buka panel Mabar, pilih **Bonceng** atau **Naik mobil**, lalu pengemudi menekan **Terima**. Geser layar untuk melihat sekeliling. Tekan **Turun** saat kendaraan berhenti. Brio, Avanza dan angkot mendukung hingga tiga penumpang. Kendaraan lain menyediakan satu kursi.
- Host dapat memilih jam dan cuaca. Pemain dapat mengirim sapaan, meminta izin teleport, memilih GPS teman dan membagikan pin. **Balap ke pin** menjalankan tantangan waktu dari posisi masing-masing, dengan pengukur waktu lokal. Belum ada papan peringkat bersama. Lalu lintas, NPC, pekerjaan dan simpanan masih lokal.
- R- menandai Reborn di UI. Relay V10.9 tetap menerapkan batas ruang, kecepatan kirim dan validasi posisi yang sama. Klien Reborn V10.15 mengemas status tambahan dalam pecahan koordinat, arah dan kecepatan menggunakan format fixed point dengan unit 1/2048. Posisi berubah kurang dari 1 mm. Hanya nama panggilan alfanumerik, spasi dan tanda hubung yang didukung. Hindari data pribadi. Persetujuan dan kursi diatur oleh klien, tanpa otoritas server atau jaminan anti-cheat. Gunakan bersama teman yang dikenal. Klien lama tidak menampilkan fitur V10.15.
- Di peta, cari **Ruang kelas**, **Mini Mart**, **Garasi**, **Kedai** atau **Pom Mini** untuk menemukan pintu masuk. Interior dan penempatan toko adalah ilustrasi. Lokasi ini juga tersedia di aplikasi Peta pada ponsel dalam game. Gunakan dua jari untuk zoom dan pilih **Pekerjaan → Uji waktu ke pin** untuk tantangan solo.

**Tampilan** mempertahankan warna V10.7 dengan noise prosedural, variasi kekasaran, bayangan searah dan oklusi kontak, simulasi cahaya menembus daun, kilau Fresnel, kabut jarak dan kurva filmik ACES parsial. Mode ringan menyederhanakan relief jalan. High dan Ultra menambahkan bloom saat malam. Ultra juga memantulkan pemandangan di genangan dekat pemain dengan proyeksi bidang lokal. Pada lereng, pantulan memudar di luar bidang tersebut.

Papan bengkel K Teknik, gerbang Al-Muhtadin, ornamen masjid di seberang dan kolom Vida merupakan interpretasi artistik. Kios, teras, lampu jalan dan pedagang di area luar mengikuti lingkungan sekitar. Buka peta, pilih titik dan tekan **Teleport** untuk berpindah.

Pilih **Mulai Reborn** untuk menjelajah kampung dengan susunan V10.7. Mode ini menggunakan seluruh rangkaian pembangun V10.7. Kontur mengikuti data Copernicus V10.11 pada kisi lokal 16 m dengan perataan di teras, lapangan dan halaman sekolah. Resolusi data asli sekitar 30 m. Detail dan tinggi tanah merupakan perkiraan.

Sepuluh jalan penghubung ilustratif menyambungkan kampung ke jaringan luar sampai radius 5 km dari titik awal. Gunakan kemudi manual di perbatasan dan di luar kampung. GPS lokal dan rute luar terpisah. Buka peta lalu pilih **5 km** atau gunakan menu Lokasi untuk menuju Pangkalan 2, Mirah 4 dan Pangkalan 4.

Di luar kampung, jaringan jalan dan bangunan sumber dilengkapi 69.744 rumah dan kios ilustratif di 1.181 petak. Data tambahan disusun secara deterministik dengan `node tools/plan1013.cjs`. Proses ini mempertimbangkan jarak ke jalan, bangunan, aliran air, penggunaan lahan, kemiringan, dan profil lokal yang sudah tersedia. Bentuk fasad, tanaman, papan kios dan posisi tambahan merupakan interpretasi artistik. Lahan terbuka tetap lebih renggang. Sebagian jalan samping berakhir di halaman dekat batas kampung.

Bentuk dasar dimuat per petak 256 m. Detail teras, kanopi, etalase, pot, jemuran, drainase, pohon, tiang dan kabel memakai material V10.7 dalam petak 32 m di dekat kamera. Bayangan sekitar mengikuti proyeksi matahari kampung. Eco mengurangi detail jauh. Manifest petak sudah disertakan. Pemain tidak perlu memasang alat pengembang.

Reborn membutuhkan WebGL dan memiliki slot simpanan sendiri. Pilih **Eco** jika HP terasa berat. Unduhan data peta pertama memerlukan koneksi. Untuk mengakses simpanan versi lain, gunakan tautan mode masing-masing di atas. [Sumber dan atribusi data](REFERENCES-1011.md).

Uji dari direktori utama dengan `node tools/check.cjs` untuk regresi klasik dan `node tools/test-reborn1012.cjs` untuk Reborn. Uji dua pemain lokal dengan `node tools/test-reborn1015.cjs`. Kedua uji browser menggunakan playwright-core serta Chromium melalui CHROME_PATH. Pemeriksaan mencakup kecocokan koordinat V10.7, kontur Vida, sepuluh sambungan dua arah, pemeriksaan tabrakan dan atap pada setiap petak tambahan, kendaraan, mode terbang, dan pemuatan ulang petak luar. Pengujian browser emulasi layar sentuh tidak mengukur kemampuan GPU HP fisik.

## V10.11 · Peta 5 km

**[Buka V10.11 langsung](https://tddgnwn99.github.io/jelajah-padurenan/docs/?fusion=1)** · [Sumber, cara uji dan keterbatasan](REFERENCES-1011.md)

Pemain baru mulai di Rumah Hijau dengan Stylo krem. Pilih Lokasi untuk pergi ke Al-Muhtadin, masjid atau Vida. Untuk HP, coba preset Eco terlebih dahulu. Dunia klasik dan simpanannya tetap tersedia melalui tautan Klasik. Cakupan sumber dipertahankan, sedangkan detail lingkungan diperbarui bertahap sesuai bukti yang tersedia.

## Arsip V10.10 • Jelajah 5 km (opsional)

- **Mulai Jelajah** tetap membuka dunia detail V10.7 dan simpanan aslinya. **Jelajah 5 km · V10.10 (opsional)** membuka 76.590 ruas sumber OSM, elevasi perkiraan Copernicus DSM, 63.010 OSM footprint plus 51.768 screened ML roofprint dari Overture (20 footprint OSM konflik dikeluarkan dari opaque render/collision), simpanan terpisah, kontrol Modern/Classic, kendaraan, navigasi, cuaca, traffic/NPC. 114.758 model sumber yang memenuhi syarat diuji render dan collider.
- Bentuk tapak dari sumber; tinggi, fasad, warna, lebar jalan dan dekorasi yang tidak bertag merupakan estimasi, bukan survei atau rekonstruksi akurat semua bangunan. Material/fungsi bersumber dari tag yang tersedia, infrastruktur terpetakan dan koreksi lanskap Vida berdasarkan foto KartaView 2019 berlisensi CC BY-SA4.0 dengan atribusi. Sumber lengkap, QA dan batas akurasi: [matrik V10.10](data108/V1010-FULL-MASTER-SCOPE.md).
- **Mabar beta via internet** tetap memakai WSS Cloudflare V10.9 yang sudah teruji dan kompatibel pengguna lama; room publik mempertahankan 424 tapak ML collision lama. Peta penuh 51.768 ML tersedia di Solo. Room peta penuh versi sama hanya prototipe lokal, belum diaktifkan online. Tidak mengubah Worker produksi, penyimpanan progres tetap pada perangkat.
- Pengujian geometri, native multi-touch, save/cache/offline, seluruh 70 titik kamera dated profile dan Mabar lintas versi telah diperiksa. 30/60 FPS HP fisik belum diverifikasi. Gunakan panel performa **Uji HP 60 dtk · jalan bebas** saat mengemudi/berjalan terus pada preset yang sama untuk memeriksa FPS, 1% low, draw calls, segitiga, resolusi dan jarak bergerak.
- Preview lokal Windows: unduh ZIP, ekstrak seluruh isi, klik dua kali `Start-Padurenan-V1010.cmd` (Python 3.8+ atau Node.js 16+ terpasang; tidak menginstal atau mengunduh). Origin localhost berbeda dari GitHub Pages; save produksi tidak diubah. Mabar publik hanya origin GitHub Pages resmi.

## V10.7 • Rumah hijau dan aktivitas warga

- **Ponsel → Rumah** mengarahkan pemain ke teras. Di rumah, buka pintu kayu dan pagar, nyalakan lampu, duduk, berganti jaket, atau tidur sampai pukul 06.00. Parkir di dekat teras dan simpan kendaraan favorit. Garasi bisa memanggil kendaraan dengan model dan warna yang sama.
- **Ponsel → Swafoto** memosisikan kamera di depan karakter. Gunakan saat berjalan kaki di ruang terbuka. Kontak menyimpan warga yang disapa dan dapat memasang pin ke posisi terakhir. Kunci adalah layar jam dalam simulasi.
- **Pekerjaan** kini menyediakan 14 kegiatan termasuk antar makanan, jemput anak sekolah, belanja warung, dan jualan keliling. Mode bebas tetap tersedia. Simpanan lama dapat dimuat. Tugas ojek dan jemput sekolah memerlukan motor.
- **Cuaca** menyediakan empat suasana cepat. Aktivitas warga dan kepadatan kendaraan menyesuaikan delapan rentang waktu. Hujan deras bisa disertai kilat lembut dan guntur. Preferensi kurangi gerakan di perangkat menonaktifkan kilat.
- **Audio opsional** dapat dipilih melalui Pengaturan saat suara game aktif. Audio azan dari perangkat hanya dipakai selama sesi berjalan di dekat masjid. Jam dalam game adalah simulasi dan tidak mewakili jadwal salat.
- **Grafis** memiliki pilihan Super hemat, Hemat, Seimbang, Tinggi dan Ultra. Target WebGL masing-masing 30, 30, 45, 60 dan 60 FPS dengan jarak dasar 50, 75, 110, 160 dan 220 meter. Angka ini batas dan target. Kinerja bergantung perangkat, resolusi dan driver. Canvas menggunakan jarak lebih pendek dan geometri sederhana.
- **Lokasi** menandai 12 sudut Street View yang ditinjau ulang. Lihat [catatan lingkungan](ENVIRONMENT.md) untuk cakupan dan keterbatasannya.

## V10.6 • Detail jalan dan performa

- **Grafis** menyesuaikan jarak tampilan, resolusi, detail, warga dan kendaraan. Pilih Otomatis untuk memulai. Batas gambar di Ponsel tersimpan di browser. Mode paling ringan membatasi tampilan ke 30 fps. Setelah beberapa detik diam, gambar diperbarui lebih jarang untuk menghemat daya. Simulasi dan kontrol tetap berjalan.
- **Lokasi** menyediakan 105 sudut perbandingan. Label Dicek menandai 27 sudut Street View yang ditinjau untuk versi ini. Arsip merujuk ke versi sebelumnya dan Estimasi menandai titik perbandingan perkiraan. Panorama di Google Maps dapat berubah. Detail halaman, interior, kendaraan parkir, pohon dan ketinggian tanah bersifat ilustratif. Foto Google tidak dimasukkan ke dalam game.
- **Rumah hijau dan gang** mendapat perbaikan tirai bambu, kisi ventilasi, genteng, pepaya, jemuran dan tembok batako. Di Vida, pos median, tanaman pembatas dan kanopi tepi danau diperbarui. Ponsel → Cuaca → Jam & cuaca menyediakan pilihan waktu hingga dini hari.
- **Pengukuran** tersedia melalui Ponsel → Pengaturan → Uji performa 60 detik. Coba setelah semua aset termuat. Bandingkan perangkat, ukuran layar, grafis dan cuaca yang sama. Statistik memori mengukur buffer geometri statis, di luar tekstur, objek bergerak dan alokasi lain browser.

Untuk pengembang, `node tools/check.cjs` memeriksa urutan dan jumlah segitiga, batas cache Canvas, penjadwalan frame, jam, dan rute. Simulasi 105 kamera pada rasio 844 × 390 memakai geometri versi yang sama dengan dua aturan pemilihan detail. Rata-rata segitiga statis turun dari 48.018 menjadi 34.504 dengan preset seimbang. Hasil ini tidak mengukur FPS, biaya shader, warga atau kendaraan dinamis.

## V10.5 • Perjalanan di Padurenan

Tekan tombol kuning **Ponsel** di atas atau **P** pada keyboard. Panduan juga ada di dalam Ponsel.

- **Pekerjaan** awalnya menyediakan 10 kegiatan. Ikuti pin, berhenti dan tekan tombol tugas. Ojek perlu motor. Untuk misi foto, gunakan tombol tugas di Danau Vida dan jepret. Pekerjaan bisa dibatalkan atau dilacak lagi.
- **Peta** menampilkan GPS berbasis ruas jalan di dalam simulasi. Ketuk peta, simpan hingga delapan pin dan aktifkan panduan suara bila browser mendukungnya. Kemudi otomatis hanya mencoba akses jalan yang lolos pengecekan ruang. Jalan kaki untuk sisa jarak. Arah, jarak dan waktu bersifat perkiraan.
- **Dompet** mengaktifkan ekonomi simulasi dengan mematikan Mode bebas. Bensin, cuci dan cat tersedia di Garasi. Gunakan Ponsel saat sudah berhenti. **Karakter** berisi jaket dan warna helm yang terbuka dari pekerjaan.
- **Simpanan** menyimpan status tiap 25 detik waktu simulasi, saat pulang ke menu dan ketika halaman disembunyikan. Slot kosong menyalin progres. Ekspor JSON untuk backup. Simpanan dan delapan pratinjau Galeri hanya tersimpan di browser ini.
- **Cuaca** mengatur hari, angin dan intensitas hujan. **Pengaturan** menyediakan batas 30, 45 atau 60 FPS dan uji perjalanan kamera 60 detik. Hasil bergantung pada perangkat, refresh rate dan mode grafis. Bandingkan pada ukuran layar yang sama. Mode Canvas menyederhanakan detail saat bergerak di perangkat lambat.
- Buka **Lokasi → Bandingkan** untuk melihat status tiap sudut pandang. Lihat [catatan panorama](ENVIRONMENT.md) untuk tanggal dan batas rekonstruksi. Visual memakai aset lokal, tanpa permintaan ke Maps saat bermain.

## V10.4 • Suasana kampung

- **Pilih Lokasi → Mode foto** menghentikan simulasi. Geser layar untuk menoleh. Panah menggeser kamera dan +/− mengubah ketinggian. Di komputer gunakan WASD dan E/Q. Pilih **Atur** untuk rasio, jam, cuaca, pose dan filter. **Jepret** mengunduh JPG tanpa HUD, mengikuti resolusi render dan bingkai yang dipilih. Fokus tengah mengambil sampel kedalaman saat ekspor. **Selesai** mengembalikan kamera, jam dan cuaca.
- **Lokasi → Sekitar kamu** atau tombol di dekat tempat aktivitas membuka pilihan yang tersedia. Di K Teknik, dekati kendaraan lalu pilih warna, atau buka dan tutup pagar geser ruang servis. Di kios lapangan, coba membeli lalu minum es teh. Interaksi ini simulasi tanpa pembayaran. Dekati tengah lapangan saat hari terang dan kering untuk main bola. Ada pilihan duduk FPS dan TPS di teras, saung, kios, gerbang sekolah dan danau. Tombol I membuka aktivitas dan O membuka mode foto.
- **Suasana & grafis** menambah jam pilihan, cuaca otomatis dengan siklus enam menit dan pengatur guncangan kamera. Permukaan mengering perlahan. Aktifkan suara untuk mendengar efek prosedural sesuai posisi, permukaan dan penghalang. Mode Hemat membatasi frekuensi gambar WebGL dan menonaktifkan spion untuk menghemat satu render tambahan.
- Suspensi merespons kontur, bodi mobil miring saat membelok dan arah cahaya matahari berubah di WebGL. Kontak roda belakang mobil memakai satu poros bersama. Bayangan lingkungan memakai peta statis, pantulan air memakai tekstur langit. Perubahan visual lebih sederhana di Canvas. Kamera foto bebas dapat melewati dinding.
- Radius pengembangan lingkungan tetap 500 m. Detail baru berpusat di sekitar rumah hijau, saung dan kios. Pagar, perabot, bekas tambalan, cekungan, aktivitas, audio dan cuaca adalah interpretasi visual. Tidak ada pengukuran elevasi atau survei panorama baru untuk versi ini. Pemeriksaan bodi saat mengemudi manual menggunakan beberapa titik terhadap rintangan dan kendaraan parkir. Simulasi tetap dapat memperlihatkan persinggungan di jalan sempit, terutama dengan kendaraan bergerak.

## V10.3 • Kehidupan warga

Buka **Pilih Lokasi → Kehidupan warga** atau **Lokasi → Kehidupan warga** saat berjalan kaki. Pilih nama warga untuk mengikuti kegiatannya. Geser layar untuk memutar kamera, pilih **Berikutnya** untuk berganti warga dan **Selesai** untuk kembali. Ada empat pilihan tempat duduk dengan kamera orang pertama.

- Coba **09.00** di teras rumah hijau. Ikuti Bu Rini, Mas Bayu atau Pak Asep. Bandingkan gerbang Al-Muhtadin pada hari kerja dan akhir pekan. Saat hujan, beberapa pejalan kaki membawa payung dan sebagian aktivitas luar ruangan berhenti.
- Buka **Pengaturan** atau **Suasana & grafis** untuk menyesuaikan lalu lintas, pejalan kaki, kejadian sekitar, hari, hewan serta volume mesin. Gunakan **Hemat** atau **Otomatis** di HP.
- Warga dan kendaraan tetap disimulasikan saat kamera berpaling. Perhitungan jarak memakai petak 14 m. Perilaku di luar area dekat disederhanakan. Mode Hemat membatasi tampilan utama hingga 6 warga dan 5 kendaraan bergerak di luar kendaraan pemain dan kendaraan parkir.
- Ada 32 warga yang dapat diikuti sesuai jam dan cuaca. Sebanyak 14 memiliki beberapa tujuan terjadwal. Sisanya beraktivitas di sekitar tempat masing-masing. Nama, jadwal, dialog, kepadatan dan kegiatan di dalam game bersifat ilustratif.
- Pengemudi mobil memakai siluet pada kaca di WebGL. NPC mengikuti rute dan aturan lokal sehingga antrean atau persinggungan masih mungkin terjadi. Mode duduk memindahkan kamera dan mengembalikan pandangan ke pemain saat selesai.

Jalankan `node tools/check.cjs` dari direktori utama untuk menguji rute, kendaraan, simulasi gang selama dua menit, prioritas pejalan kaki, cuaca, kamera dan batas jumlah objek. Pengujian ini tidak mengukur FPS pada HP fisik.

## V10.2 • Lingkungan dalam radius 500 m

- Buka peta kecil lalu pilih **500 m** untuk memusatkan peta pada rumah hijau. Lingkaran menandai area pengembangan. Pemain tetap bisa melintasinya.
- Buka **Pilih Lokasi** untuk mencoba 12 titik baru. Mulai dari Warung timur, Gang Al-Akbar, Turunan Vida atau Jambon Margi. Ada 20 ruas dan penghubung tambahan dengan total panjang sekitar 4,22 km di dalam simulasi.
- Buka **Lokasi → Bandingkan** untuk berpindah di antara 105 sudut kamera. Ada 61 sudut dengan referensi panorama dan 44 arah tambahan yang ditandai *Perkiraan*. Ketuk **Street View** untuk membuka Google Maps atau **Ke sini** untuk berjalan dari posisi itu. Lihat [catatan dan tautan referensi](ENVIRONMENT.md).
- Perhatikan bentuk pagar, kanopi, kios, pepohonan dan bahu jalan. Beberapa warung dan masjid bisa dimasuki. Warga, pengendara yang mengurangi kecepatan di tikungan, kupu-kupu dan bunyi sekitar menambah aktivitas di jalan.
- Gunakan **Pengaturan → Kualitas grafis → Otomatis** atau **Hemat** di HP. Game memuat detail kecil per petak 24 m di dekat kamera dan melepasnya saat pemain menjauh. Pilihan lain tersedia untuk perangkat yang lebih kuat.

## V10.1 • Kendaraan, lampu dan bayangan

- Buka **Garasi → Lihat model 360°** untuk memutar sembilan kendaraan, membandingkan sisi depan dan belakang, menyalakan lampu atau mendengar suara mesin. Lihat [referensi dan catatan model](VEHICLES.md).
- Saat berkendara, ketuk tombol kamera untuk masuk ke kokpit. Di keyboard gunakan **C** untuk kamera, **L** untuk lampu utama, **Z / X** untuk sein, **B** untuk hazard dan **H** untuk klakson. Lampu rem tetap bekerja saat lampu utama mati.
- Saat motor berhenti, gunakan **Boncengan** atau **P** untuk menambah atau menurunkan penumpang. Pilih **Suasana → Spion belakang** untuk mengaktifkan kamera belakang. Spion mati secara bawaan untuk menghemat daya.
- Sorot mengikuti kendaraan saat menoleh. Bayangan mengikuti permukaan di bawah bodi dan ban. Model baru dimuat sesuai kebutuhan, jadi buka kendaraan yang ingin dipakai saat masih online agar dapat tersimpan di cache.

## V10.0 • Dari rumah hijau sampai radius 250 m

Pilih **Ruko Saraswati**, **Warung Saba**, **Padurenan Baru**, **Belokan Tirta**, **Jalan Gempol** atau **Simpang kampung** di halaman pembuka. Ketuk peta kecil untuk melihat lingkaran 250 m dari rumah hijau. Pemain tetap bisa menjelajah ke luar lingkaran.

Setelah masuk, pilih **Lokasi → Bandingkan**. Pilih satu dari 35 sudut, lalu buka **Street View** untuk melihat panorama terdekat di Google Maps. **Ke sini** memindahkan pemain ke sudut tersebut dengan berjalan kaki. Tombol × mengembalikan pandangan semula.

| Referensi | Patokan |
| --- | --- |
| [K Teknik](https://maps.app.goo.gl/UPwUv32LN9ryZMmx6) | Titik acuan gang depan rumah hijau |
| [Saba](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-6.326345,106.9882868&heading=111) | Selokan, akses teras, karung di tepi tembok dan gerbang merah |
| [Padurenan Baru](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-6.3249012,106.9891421&heading=337) | Jalur beton sempit, lapangan dan tembok panel |
| [Saraswati](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-6.3242892,106.9891432&heading=14) | Ruko dua lantai dengan jendela lebar dan deretan parkir |
| [Tirta](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-6.3245984,106.9873681&heading=183) | Jalan melengkung, ruang hijau dan pepohonan |
| [Gempol](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-6.326086,106.9901238&heading=153) | Tembok kampus dan vegetasi tepi jalan |

Sebanyak 33 sudut berada di dalam radius tersebut. Dua sudut tambahan di ujung kampung dan rumpun bambu berjarak sekitar 261–265 m. Sebagian sudut memakai titik yang sama dengan arah berbeda. Referensi mencakup 2019, 2022 dan 2025. Google dapat menampilkan tahun lain. Sambungan antar titik, elevasi, kontur danau, bangunan yang tertutup, warna serta posisi kendaraan merupakan perkiraan. Pemandangan disusun dengan geometri sendiri tanpa menyertakan foto panorama.

- **Suasana** menyediakan siklus pencahayaan 7 atau 21 menit. Waktu tetap menjadi pilihan awal. Pilih warna jaket lalu gunakan TPS. Hujan menambah suara air dan sedikit memperpanjang jarak pengereman pada kecepatan tinggi.
- Ada lima kendaraan tambahan yang bisa dinaiki di area baru. Mobil latar di parkiran hanya dekorasi. Gunakan titik kuning di peta untuk mencari kendaraan yang bisa dinaiki.
- Renderer WebGL memilah kelompok objek berdasarkan jarak. Pemeriksaan tabrakan memakai indeks area 16 m. Untuk HP dengan grafis terbatas, pilih **Hemat** di pengaturan kualitas.
- Uji lokal memeriksa 35 kamera, ruang bebas setiap 0,5 m di tengah enam ruas, dua perjalanan otomatis, pilihan warna, siklus hari dan hasil pemilahan objek. Pengukuran ini tidak mengukur FPS di HP fisik.

## V9.0 • Sekitar rumah hijau

Fokus pembaruan lingkungan berada dalam radius sekitar 100 m dari K Teknik. Di **Lokasi → Bandingkan**, gunakan panah untuk meninjau 12 arah kamera dari 10 titik, lalu ketuk **Lihat Street View**. Lokasi pemain dipertahankan. Google Maps bisa memilih panorama atau tahun berbeda.

| Area | Yang diperbarui |
| --- | --- |
| [Rumah hijau](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-6.3250784,106.988293&heading=157&pitch=-5) | Teras, kisi jendela, dinding samping, dan akses pintu depan |
| [Utara](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-6.3249888,106.9883174&heading=194&pitch=-5) | Tumpukan bambu, karung, dan percabangan gang |
| [Area kayu](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-6.3254541,106.9882079&heading=6&pitch=-5) | Pikap gelap, kayu potong, peneduh, dan jalur pandang |
| [Simpang](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-6.3256332,106.9881504&heading=359&pitch=-5) | Angkot biru, saung, jemuran, dan kabel |
| [Gang beton](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-6.3258178,106.9880991&heading=3&pitch=-5) | Pagar, gerbang gelap, dan tepi jalan |

Referensi area ini mencakup panorama 2019 dan 2022. Jarak, sudut, warna dan kontur adalah pendekatan. Interior ruang servis, kios, aktivitas warga dan kendaraan adalah ilustrasi. Sebagian besar bangunan lain masih berupa eksterior. Rekonstruksi memakai geometri buatan sendiri.

- **Garasi** menambahkan BeAT, NMAX, Avanza dan truk boks Canter dengan model ringan. Detail model berbeda tiap kendaraan. Stylo tetap memiliki model dengan tingkat detail tertinggi.
- **TPS** memakai karakter pemain 15 sendi saat berjalan. Tahan **Lari**, ketuk **Lompat** atau gunakan Shift dan Spasi. Double tap Lompat mengaktifkan mode terbang.
- Ketuk **peta kecil** untuk menggeser peta, memperbesar dan memasang pin. Angka menunjukkan jarak lurus. Tombol **Orbit** tetap tersedia.
- **Lokasi → Mode foto** menyembunyikan HUD dan menyediakan zoom serta unduhan JPEG. **Suasana** mengatur enam kondisi cuaca, respons setir, skala dan tinggi tombol, monitor performa serta pemulihan kendaraan.
- **Posisi terakhir** memulihkan koordinat dan arah pandang di browser yang sama. Status armada, lalu lintas dan perjalanan otomatis tidak disimpan. Cache lokal di GitHub Pages mendukung buka ulang setelah aset tersedia. Mode luring bergantung pada dukungan browser dan ruang penyimpanan.
- Model karakter dapat dibuat ulang dengan `python tools/walker9.py`. Renderer mengindeks ulang titik yang identik per kelompok geometri dan mempertahankan resolusi adaptif.

## V8.1 • Kontrol dan eksplorasi

- **Kemudi di kiri, gas dan rem di kanan.** Tahan rem sampai berhenti. Lepas dan tekan lagi untuk mundur. Di pengaturan suasana, pilih **Kontrol kendaraan** untuk beralih ke joystick. Pilihan tersimpan di browser.
- **WASD** atau tombol panah untuk menyetir, **Spasi** untuk rem tangan. Kemudi menyesuaikan kecepatan. Kendaraan manual dan pejalan kaki dapat menjelajahi lahan di luar rute. Kemudi otomatis tetap memakai jaringan jalan.
- **Terbang** dengan F atau dua kali Spasi. Tahan +, E atau Spasi untuk naik. Tahan −, Q atau Shift untuk turun. Ctrl mempercepat penerbangan. Pilih Mendarat atau tekan F untuk turun vertikal. Di darat, satu ketukan Spasi untuk melompat.
- **Lokasi → Masjid Al-Ikhlas** menghadap masjid di seberang Al-Muhtadin. **Gerbang Vida** menghadap turunan Jalan Tirta Utama. Bentuk dan kemiringannya diperkirakan dari [Street View masjid](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-6.32656,106.98201&heading=285&pitch=3) dan [pintu Vida](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-6.32298,106.98437&heading=105&pitch=-4).
- Area permainan mengikuti cakupan tanah yang dimodelkan. Bangunan padat belum dilengkapi interior. Pendaratan menggunakan permukaan geometri statis, termasuk tajuk, atap dan jembatan. Ranting tipis dan kendaraan bergerak tidak menjadi pijakan.

## V8.0 • Stylo 160

Mulai di K Teknik dan naik ke Stylo krem di depan rumah hijau. Gas lurus untuk keluar dari teras dengan bantuan kemudi. Belok manual untuk mengambil alih. Pilih **Garasi → Lihat model 360°** untuk melihat lima sudut, memutar motor, mencoba warna dan lampu, serta mendengar simulasi suara mesin. Warna garasi berlaku untuk motor panggilan. Stylo yang semula di depan rumah tetap krem.

- **C** atau tombol kamera mengganti tampilan antara TPS jauh, kokpit, TPS dekat dan sinematik. Geser layar untuk menoleh.
- **Z** dan **X** menyalakan sein kiri dan kanan pada Stylo. **B** untuk hazard. Tekan lagi untuk mematikan. Tombol juga tersedia di panel kecepatan.
- **H** membunyikan klakson jika suara aktif. Audio mesin, ban, rem dan sein disintesis secara lokal.
- **E** untuk naik atau turun. Dalam TPS, berhenti dahulu untuk melihat animasi turun. Speedometer kokpit mengikuti kecepatan di dalam game.

Model Stylo dibuat khusus berdasarkan [foto produk Honda](https://www.astra-honda.com/product/stylo-160), [brosur Honda](https://asset.astra-honda.com/uploads/download/fa-ahm-e-brochure-honda-stylo-2026-1080x1920-px-1-23092026-062229.pdf) dan [galeri OTO](https://www.oto.com/motor-baru/honda/stylo-160/gambar). Warna, detail, animasi dan suara adalah interpretasi artistik. Empat kendaraan lain masih menggunakan model generasi sebelumnya.

### Aset dan performa

- Jalankan `python tools/stylo.py` dengan NumPy untuk membuat ulang kedua berkas GLB terkompresi. Pemain cukup membuka situs. Model menyimpan warna dan bayangan kontak pada vertex. Atribut khusus `_STYLE` menyimpan jenis material serta kelompok komponen bergerak.
- Paket jalanan memuat 392, 1.932, 6.630 dan 13.892 segitiga per motor sesuai jarak, perangkat dan pengaturan grafis. Model studio 21.628 segitiga dimuat saat melihat Stylo di garasi. WebGL memakai geometri bersama dan instancing untuk motor parkir. Canvas memakai mesh yang lebih sederhana saat bermain.
- Gunakan HTTP untuk memuat file lokal. Jika browser gagal membuka aset terkompresi, game tetap dapat berjalan dengan model sebelumnya.
- `node tools/check.cjs` memeriksa integritas GLB, jarak sumbu roda, batas jumlah segitiga, kamera, jumlah instans, keluar dari teras dan kedua rute otomatis. FPS bergantung pada perangkat.

## Lingkungan V7

- Langit berawan, dedaunan yang bergerak, genteng, pot bunga, teras, cahaya sore dan pantulan di danau. Pilih **16.30 Sore** untuk suasana yang mendekati ilustrasi Home.
- Dari **Pilih Lokasi → Teras rumah hijau**, dekati Bu Rini saat sore. Hadap ke arahnya lalu pilih **Sapa** atau tekan **T**. Aktivitas warga berubah sesuai waktu. Nama dan dialog warga fiktif.
- Motor dan mobil melintas dua arah. Angkot berhenti di dekat sekolah. Ketuk ikon suara untuk mengaktifkan audio lingkungan dan kendaraan. Ketuk klakson atau tekan **H** saat berkendara.
- Pilihan **Otomatis** menyesuaikan resolusi saat bergerak. Untuk HP yang kesulitan, pilih **Hemat** dan kurangi aktivitas dengan mematikan kendaraan lewat atau warga.

## Menu utama

Pilih **Mulai Jelajah** untuk masuk di K Teknik atau **Pilih Lokasi** untuk berangkat dari titik lain. Tombol roda gigi mengatur waktu, kualitas grafis, sensitivitas dan warga yang berjalan. Ilustrasi Home terpisah dari tampilan 3D.

Saat bermain, tekan **Esc** atau ketuk **ikon rumah** di kiri atas. Pilih **Lanjutkan** untuk kembali ke posisi sebelumnya. Jeda ini berlaku selama halaman tetap terbuka. Setelah memuat ulang, gunakan **Pilih Lokasi → Posisi terakhir** untuk kembali ke titik yang tersimpan.

## Menjalankan game

Jalankan `python -m http.server 8000 --directory docs` dari root repo dan buka http://localhost:8000/. Seluruh aset dan [Three.js r160](docs/vendor/LICENSE-THREE.txt) disertakan secara lokal. Renderer Three.js memakai WebGL dengan geometri yang dikelompokkan per area dan tingkat detail. Jika WebGL tidak tersedia, game memakai Canvas dengan efek yang lebih sederhana.

## Merilis pembaruan

GitHub Pages menerbitkan branch `main`. Jika sumbernya `/(root)`, halaman utama mengarahkan pemain ke `docs/`. Jika sumbernya `/docs`, game terbuka langsung. Kedua pengaturan memakai file game yang sama. Periksa hasil publikasi pada tab Actions.

- Sunting isi `docs/` di clone terbaru. Gunakan path relatif dan perbarui parameter versi file yang berubah.
- Jalankan `node tools/check.cjs` untuk memeriksa referensi file, memvalidasi geometri Three.js, titik awal, simulasi lalu lintas dan dua rute. Gunakan Node.js 20 atau lebih baru.
- Periksa tampilan desktop, portrait dan landscape.
- Dari clone dengan Git yang sudah terautentikasi, `node tools/release.cjs "V10 - Perbarui kendaraan"` menjalankan uji lalu melakukan commit dan push untuk perubahan game di `docs/`. Perintah ini menolak tujuan lain, konflik versi dan file di luar pola rilis.
- Untuk perubahan selain file game, tinjau dan commit secara terpisah. Jangan simpan kredensial dalam repo.

Pengaturan pemain dan catatan koreksi berada di penyimpanan lokal browser masing-masing. Data lokal tidak berpindah antar-domain.
