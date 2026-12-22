# Perpustakaan Digital SMP Negeri 2 Pagar Alam

**Dokumen kebutuhan produk • Versi 1.0 • 16 Desember 2026**  
GovTech untuk Perpustakaan SMP Negeri 2 Pagar Alam · Web responsif · Bahasa Indonesia · Asia/Jakarta (WIB)

Dokumen ini menjadi acuan pembangunan dan uji penerimaan versi pertama. Keputusan produk di bawah berlaku jika contoh gambar, data demonstrasi, atau rancangan sebelumnya berbeda. Kebijakan operasional yang masih berupa usulan ditandai di bagian 6.

## 1. Hasil yang diinginkan

Seorang siswa bisa menemukan judul, mengetahui ketersediaannya, lalu langsung menuju rak yang tepat. Di meja layanan, pustakawan dapat mengidentifikasi peminjam, mencatat buku fisik yang dibawa, dan memberi tahu tanggal kembali. Pada akhir bulan, petugas dapat mencetak laporan tanpa menyalin transaksi satu per satu.

Kendala pencarian dalam catatan manual berasal dari skenario konsultasi awal. Cocokkan dengan pekerjaan nyata pustakawan saat uji lapangan. Jangan menyajikan dialog simulasi sebagai hasil wawancara terverifikasi.

### Dua jenis akses

| Kegiatan | Pengunjung | Admin |
|---|---|---|
| Membuka beranda, katalog, detail, profil, aturan, jam dan pengumuman | Tanpa login | Ya |
| Melihat ketersediaan dan lokasi rak | Ya | Ya |
| Melihat anggota, peminjam, riwayat dan keterlambatan | Tidak | Ya, setelah login |
| Mengelola koleksi, transaksi, laporan, konten dan ketentuan | Tidak | Ya, setelah login |

Siswa dan guru adalah jenis anggota dalam pencatatan admin. Keduanya menggunakan akses pengunjung yang sama. Tidak ada akun siswa/guru, login NIS, pendaftaran publik, peminjaman mandiri, booking, antrean reservasi, atau penguncian stok dari katalog. Siswa tidak memerlukan HP. Serah terima berlangsung tatap muka. Aplikasi memerlukan koneksi ke server saat menyimpan transaksi.

**Batas versi pertama.** Isi buku mencakup sinopsis dan daftar isi bila tersedia serta diizinkan. Pembaca e-book berizin, buku tamu digital, pembuatan QR kartu, pencetakan barcode, pemindaian kamera dan notifikasi WhatsApp ditunda. Input kode harus bisa dipakai dengan keyboard biasa atau pemindai yang mengirim teks seperti keyboard.

## 2. Identitas dan desain

### Aset yang harus dibaca sebelum membuat UI

| Berkas relatif terhadap akar proyek | Penggunaan |
|---|---|
| public/brand/logo-smpn2-pagar-alam.webp | Logo asli terakhir yang diberikan sekolah melalui pengguna, ukuran 105 × 125 px. Gunakan berkas ini apa adanya. |
| docs/referensi/header.webp | Kelompok identitas di kiri, garis pemisah, nama layanan di kanan |
| docs/referensi/pengunjung.webp | Komposisi beranda dua kolom dengan panel pratinjau bertumpuk |
| docs/referensi/admin.webp | Sidebar, bilah atas, delapan statistik, grafik, tabel dan daftar ringkas |

Ketiga tangkapan layar hanya panduan desain internal. Jangan memasukkannya sebagai gambar halaman, menyalin merek lain, data, bahasa, fitur AI, atau menu pemasaran. Jika hanya menerima PRD, minta berkas aset yang belum ada sebelum finalisasi visual. Jangan membuat logo pengganti.

### Header dan nama

Gunakan nama lengkap **Perpustakaan Digital SMP Negeri 2 Pagar Alam** untuk judul situs, metadata, halaman login dan kop laporan. Jangan gunakan SIPUS atau GovTech sebagai judul utama.

- Pada desktop, letakkan logo asli di kiri dengan keterangan kecil **SMP Negeri 2 Pagar Alam** di bawah lambang. Tambahkan garis vertikal tipis lalu judul dua baris di kanan. Baris pertama **Perpustakaan Digital** dengan bobot tebal dan baris kedua **SMP Negeri 2 Pagar Alam**. Seluruh blok mengarah ke beranda. Ikuti susunan referensi header tanpa menambah logo kedua.
- Pakai latar putih, garis kuning tipis di atas dan biru di bawah. Tinggi logo sekitar 56–64 px, lebar otomatis, tanpa potongan, distorsi, penggantian warna atau efek. Teks alternatif “Lambang SMP Negeri 2 Pagar Alam”.
- Di HP, gunakan logo 40–44 px, dua baris judul yang boleh membungkus, dan tombol menu. Hilangkan keterangan berulang di bawah lambang bila sempit. Di admin, gunakan versi ringkas logo dan judul pada bagian atas sidebar. Sediakan ruang agar nama sekolah tetap terbaca.

### Sistem visual

| Warna | Nilai | Pemakaian |
|---|---|---|
| Biru utama | #173B78 | Judul, navigasi aktif, tombol utama, garis grafik pinjam, footer |
| Hijau | #25834C | Tersedia, pengembalian berhasil, garis grafik kembali |
| Merah | #C9363E | Terlambat, rusak, hilang, kesalahan dan tindakan destruktif |
| Kuning | #E6B83F | Garis identitas, sorotan, jatuh tempo hari ini dengan teks gelap |
| Putih | #FFFFFF | Header, kartu, tabel, formulir |
| Abu kebiruan | #E8EDF5 | Latar sekunder, bidang dekoratif dan pemisah |

Palet ini mengikuti kesepakatan desain. Biru harus menjadi warna identitas paling menonjol. Usulan tipografi Plus Jakarta Sans dengan fallback sistem, teks isi 16 px, tabel minimal 14 px. Pakai spasi kelipatan 8 px, sudut kartu 12–16 px, bayangan tipis dan ikon konsisten. Pastikan teks biasa berkontras minimal 4,5:1. Sertakan label teks pada setiap status, fokus keyboard terlihat, label formulir, dan penjelasan kesalahan dekat kolom. Uji lebar 360, 768, 1366 dan 1440 px. Tabel lebar boleh bergulir di dalam wadahnya.

## 3. Pengalaman pengunjung

### PUB-01 · Beranda · /

1. Navigasi atas berisi Beranda, Katalog Buku, Profil dan Tata Tertib. Tidak ada tombol masuk di header atau area utama.
2. Ikuti gambar pengunjung. Gunakan latar biru sangat muda dengan bentuk lingkaran lembut, ruang putih luas dan konten maksimum sekitar 1200 px. Kolom kiri sekitar 55%. Tampilkan label kecil “Perpustakaan sekolah”, judul besar **Temukan buku untuk bacaan berikutnya** dan teks “Cari judul, cek ketersediaan, lalu temukan bukunya di rak perpustakaan SMP Negeri 2 Pagar Alam.”
3. Tombol biru berbentuk pil **Jelajahi Katalog** menuju /katalog dan tombol sekunder **Cara Meminjam** menuju panduan di /tata-tertib#peminjaman.
4. Kolom kanan meniru kartu melayang pada referensi. Gunakan panel putih berlapis berisi jumlah judul, eksemplar tersedia dan tiga buku dengan label ketersediaan. Setiap judul dapat dibuka. Gunakan data katalog aktual, tanpa nama anggota atau statistik pengguna rekaan. Di HP susun panel di bawah teks.
5. Lanjutkan dengan koleksi pilihan, langkah meminjam di meja layanan, pengumuman aktif dan jam buka. Jika belum ada kurasi, tampilkan judul terbaru. Sembunyikan bagian kosong yang tidak penting.
6. Footer biru memuat nama sekolah, kontak resmi bila diisi, tahun dinamis, kredit kecil GovTech dan tautan **Portal Pustakawan** menuju /admin/login. Tautan ini hanya ditampilkan di footer seluruh halaman publik, termasuk versi HP.

### PUB-02 · Katalog · /katalog

Pencarian berdasarkan sebagian judul, penulis atau kategori tanpa membedakan kapital. Sediakan filter kategori, tahun, ketersediaan, urutan judul A–Z/Z–A, jumlah hasil, reset dan paginasi. Simpan pilihan di parameter URL agar tombol kembali mempertahankan hasil. Kartu berisi sampul, judul, penulis, kategori, jumlah tersedia dan lokasi rak. Gunakan sampul pengganti bertipografi bila gambar kosong.

### PUB-03 · Detail · /katalog/[slug]

Tampilkan metadata publik, bahasa, ISBN bila ada, sinopsis, daftar isi opsional, jumlah tersedia per rak dan petunjuk “Bawa buku dan kartu anggota atau sebutkan NIS/NIP kepada pustakawan.” Tampilkan **Tersedia** bila ada unit siap, **Sedang dipinjam** bila semua unit aktif dipinjam, dan **Tidak tersedia** untuk kondisi lain tanpa unit siap. Judul diarsipkan tidak tampil dan URL lamanya memberikan halaman tidak ditemukan. Jangan kirim identitas peminjam, kode internal unit, catatan kerusakan atau riwayat ke klien publik.

### PUB-04 · Informasi

/profil memuat deskripsi, alamat, kontak, jam operasional dan pengumuman yang sudah terbit serta belum kedaluwarsa. /tata-tertib memuat syarat, cara meminjam dan mengembalikan, durasi serta ketentuan sekolah yang telah disahkan. Ambil aturan dari konfigurasi yang sama dengan transaksi. Saat belum tersedia tampilkan “Silakan hubungi pustakawan”. Jangan mengarang alamat, jam atau tarif.

## 4. Ruang kerja pustakawan

### ADM-01 · Masuk dan keluar

Dari footer, buka /admin/login dengan logo, judul, username atau email, kata sandi, tombol tampilkan sandi, **Masuk** dan **Kembali ke Beranda**. Akun valid dan aktif menuju /admin/dashboard. Kesalahan menampilkan “Akun atau kata sandi tidak sesuai”. Sediakan ganti sandi dan keluar. Akun pertama dibuat melalui perintah pengelolaan privat. Setiap petugas memiliki akun sendiri dengan peran yang sama. Sediakan prosedur privat membuat, menonaktifkan dan memulihkan akun. Tidak ada registrasi umum.

### ADM-02 · Dashboard

Ikuti proporsi gambar admin. Sidebar kiri putih sekitar 220 px, ikon dan label, menu aktif berlatar biru dengan teks putih, keluar di bawah. Bilah atas memuat pencarian internal buku/anggota, periode, notifikasi jatuh tempo dan profil petugas. Pada layar sempit, sidebar menjadi panel buka-tutup.

- Baris pertama mencakup total judul, total eksemplar, tersedia, dipinjam. Baris kedua mencakup anggota aktif, pinjaman hari ini, unit terlambat, unit rusak/hilang. Gunakan susunan 4 × 2 pada desktop. Klik kartu membuka daftar terkait dengan filter yang tepat.
- Bagian tengah menampilkan grafik dua garis jumlah unit dipinjam dan dikembalikan per hari, serta tabel keterlambatan berisi anggota, judul, jatuh tempo dan hari terlambat. Sediakan ringkasan teks grafik.
- Bagian bawah menampilkan tabel transaksi terbaru dengan tautan “Lihat semua” dan daftar buku terpopuler. Periode memengaruhi grafik dan popularitas. Labeli angka kondisi saat ini secara terpisah.
- Tampilkan pintasan **Catat Peminjaman** dan **Proses Pengembalian**. Hindari angka statis dan persentase perubahan tanpa data pembanding.

### ADM-03 hingga ADM-08 · Menu dan tindakan

Semua rute tabel berada di bawah /admin. Sediakan pencarian, filter relevan, paginasi, validasi, konfirmasi tindakan berisiko dan pesan hasil.

| ID dan rute | Kebutuhan |
|---|---|
| ADM-03 /buku | Tambah, lihat, ubah, hapus atau arsipkan judul. Kode unik, judul, penulis, penerbit, tahun, kategori, bahasa, ISBN opsional, sinopsis, daftar isi opsional, sampul dan penanda pilihan. Tambah sejumlah unit sekaligus dengan rak dan kode unik otomatis atau manual. |
| ADM-04 /buku/kategori dan /buku/rak | Kelola kategori dan lokasi rak. Tolak penghapusan yang masih dipakai sampai data dipindahkan. |
| ADM-05 /anggota | Cari nama atau identitas, filter kelas, jenis dan status. Siswa wajib NIS, nama, kelas. Guru wajib NIP atau nomor anggota unik dan nama, jabatan opsional. Aktif/nonaktif, riwayat privat, tambah, edit dan arsip. |
| ADM-06 /anggota/impor | Unduh template .xlsx, unggah, pratinjau, validasi dan konfirmasi. Lihat aturan impor di bawah. |
| ADM-07 /kondisi | Cari kode eksemplar, periksa riwayat, catat rusak, hilang, perbaikan, ditemukan atau layak kembali dengan waktu, petugas dan alasan. |
| ADM-08 /pengaturan dan /profil | Atur kebijakan, kalender layanan, identitas, jam, kontak, tata tertib dan pengumuman. Sediakan pratinjau sebelum terbit dan waktu mulai/akhir pengumuman. |

**Impor anggota.** Kolom template berurutan: jenis, nomor_identitas, nama, kelas, jabatan, status. Nomor harus bertipe teks agar nol di depan dan NIP panjang tetap utuh. Tolak identitas numerik yang berisiko sudah dibulatkan, rumus, nilai wajib kosong, jenis/status di luar pilihan dan duplikat di berkas atau database. Tampilkan nomor baris, kolom, alasan dan jumlah valid/gagal. Batalkan tanpa menyimpan bila ada kesalahan. Setelah semua valid, minta konfirmasi dan simpan sekaligus dalam satu transaksi. Jangan menimpa data lama. Hapus unggahan sementara setelah proses.

**Penghapusan.** Hanya hapus permanen data tanpa referensi maupun riwayat setelah konfirmasi. Tolak pengarsipan koleksi yang masih dipinjam. Anggota nonaktif tetap dapat mengembalikan. Jumlah stok berubah melalui catatan unit fisik, tanpa kolom stok bebas edit.

## 5. Transaksi di meja layanan

### TRX-01 · /admin/peminjaman

1. Siswa atau guru memilih buku dari rak dan menyerahkannya bersama kartu anggota atau menyebutkan NIS/NIP/nomor anggota.
2. Petugas mencari anggota. Tampilkan nama, kelas atau jabatan, status, jumlah unit aktif dan sisa kuota. Petugas mencocokkan identitas. Jika tidak terdaftar, arahkan ke data anggota. Jika nonaktif, tolak pinjaman baru.
3. Petugas mengetik atau memindai kode eksemplar. Alternatifnya cari judul lalu pilih kode yang cocok dengan buku di tangan. Jangan memilih sembarang unit dari judul yang sama. ISBN saja tidak mengidentifikasi unit.
4. Tampilkan daftar unit, tanggal pinjam otomatis dan jatuh tempo. Cegah kode ganda, unit tidak layak, dan total pinjaman melebihi kuota. Petugas dapat membuang baris sebelum konfirmasi.
5. Saat **Simpan Peminjaman** ditekan, server memeriksa ulang anggota, kuota dan unit dalam satu transaksi database. Jika satu unit gagal, batalkan seluruh penyimpanan dan jelaskan baris yang perlu diperbaiki.
6. Setelah berhasil tampilkan nomor transaksi, daftar buku dan tanggal kembali dengan jelas. Status setiap unit menjadi DIPINJAM dan stok tersedia berkurang. Petugas menyampaikan tanggal kembali lalu menyerahkan buku. Sediakan cetak bukti singkat opsional.

### TRX-02 · /admin/pengembalian

1. Petugas menerima buku lalu mencari pinjaman terbuka melalui kode eksemplar, nomor transaksi atau identitas anggota.
2. Pilih hanya unit yang diterima. Tampilkan tanggal pinjam, jatuh tempo dan jumlah hari terlambat per unit. Anggota dengan beberapa buku dapat mengembalikan sebagian.
3. Petugas memeriksa kondisi. Pilih **Baik** atau **Rusak**. Untuk kerusakan, wajib isi keterangan. Untuk buku yang tidak diserahkan gunakan tindakan terpisah **Laporkan Hilang**, dengan alasan dan konfirmasi.
4. Simpan waktu aktual, petugas dan hasil per unit. Baik menutup pinjaman unit dan menambah stok tersedia satu. Rusak menutup pinjaman unit dan memasukkannya ke daftar rusak tanpa menambah stok. Hilang menutup pinjaman unit sebagai kehilangan tanpa membuat pengembalian fisik palsu.
5. Tampilkan ringkasan hasil serta unit yang masih dipinjam. Transaksi induk menjadi sebagian selesai bila masih ada unit terbuka dan selesai jika semuanya tertutup. Tolak penyelesaian ganda. Unit yang diperbaiki atau ditemukan hanya tersedia setelah diperiksa petugas.

### TRX-03 · /admin/keterlambatan

Tampilkan semua unit belum kembali dengan filter **Semua**, **Jatuh tempo hari ini** dan **Terlambat**. Kolom meliputi nama, NIS/NIP, kelas/jabatan, judul, kode unit, tanggal pinjam, jatuh tempo, hari terlambat dan denda bila aktif. Sediakan pencarian dan jalan pintas ke pengembalian. Setelah selesai, keterlambatan tetap ada di riwayat dan keluar dari daftar aktif.

## 6. Kebijakan yang dapat diubah

Berikut nilai awal untuk demonstrasi. Minta pustakawan menetapkan nilai produksi sebelum peluncuran. Simpan versi kebijakan pada setiap pinjaman agar perubahan tidak menghitung ulang transaksi lama.

| Pengaturan | Usulan awal |
|---|---|
| Siswa | Maksimal 2 unit aktif selama 7 hari |
| Guru | Maksimal 3 unit aktif selama 14 hari |
| Kalender | Hitung hari kalender mulai esok hari. Bila jatuh pada hari tutup, geser ke hari buka berikutnya sesuai kalender sekolah. |
| Perpanjangan | Nonaktif sampai disetujui. Jika aktif, hanya petugas yang memperpanjang unit terbuka sesuai batas dan tambahan hari yang diatur. Catat tanggal lama dan baru. |
| Denda | Nonaktif. Jika diaktifkan, sekolah menetapkan tarif rupiah per unit per hari. Tidak ada pembayaran daring. |

Gunakan tanggal lokal WIB. Hari terlambat = maksimum dari nol dan selisih tanggal penyelesaian atau hari ini dengan tanggal jatuh tempo. Hari jatuh tempo sendiri bernilai nol. Contoh dengan kalender uji yang buka setiap hari, pinjam 3 Agustus selama 7 hari jatuh tempo 10 Agustus. Pengembalian 12 Agustus terlambat 2 hari. Jika denda aktif, kalikan jumlah hari dengan tarif saat transaksi dibuat. Tampilkan sebagai perhitungan administratif. Jangan menetapkan biaya kerusakan atau kehilangan otomatis.

## 7. Laporan · /admin/laporan

Sediakan rekap bulanan, rincian peminjaman, pengembalian, keterlambatan, buku terpopuler, buku rusak, buku hilang, koleksi dan anggota. Periode awal bulan berjalan. Sediakan filter tanggal awal–akhir inklusif, kelas, kategori, jenis anggota dan status sesuai laporan. Tampilkan filter, waktu pembuatan, kop, petugas, total dan nomor halaman pada hasil cetak. **Cetak**, **Unduh PDF** dan **Ekspor Excel** harus menghasilkan seluruh hasil terfilter, termasuk baris di luar halaman yang terlihat.

- Pisahkan jumlah transaksi dari jumlah unit. Satu peminjaman tiga buku dihitung satu transaksi dan tiga unit.
- Hitung popularitas per judul dari jumlah unit yang dipinjam pada periode, urutkan terbanyak lalu judul A–Z. Perpanjangan tidak dihitung sebagai pinjaman baru.
- Gunakan waktu serah terima aktual untuk pengembalian, waktu peristiwa untuk rusak/hilang dan tanggal pinjam untuk peminjaman. Pisahkan kehilangan dari pengembalian fisik. Hindari menghitung satu peristiwa dua kali.
- Bedakan laporan riwayat dari kondisi stok saat ini. Laporan tunggakan akhir bulan memuat unit yang belum selesai pada akhir tanggal tersebut meskipun dikembalikan bulan berikutnya. Tandai waktu acuan pada laporan.
- Ekspor hanya untuk admin. Jangan membuat tautan publik permanen. Pertahankan nomor identitas sebagai teks dan cegah isi data diproses sebagai rumus spreadsheet.

## 8. Rancangan implementasi untuk Antigravity

**Usulan teknis untuk proyek baru.** Next.js App Router, TypeScript, Tailwind CSS, PostgreSQL, Prisma, autentikasi sesi sisi server, Recharts, pustaka XLSX terpelihara dan generator PDF yang mendukung teks Indonesia. Gunakan penyimpanan persisten untuk sampul. Jika sudah ada repositori, pertahankan teknologi yang sesuai dan catat penyesuaian. Gunakan migrasi, lockfile dan contoh konfigurasi tanpa rahasia. Jangan menjadikan localStorage atau data contoh sebagai sumber data operasional.

### Model data minimum

Semua entitas memiliki kunci primer. Tambahkan waktu pembuatan/perubahan dan referensi petugas pada perubahan administratif. Simpan waktu peristiwa sebagai timestamp berzona, tanggal jatuh tempo sebagai tanggal lokal.

| Entitas | Kolom dan relasi penting |
|---|---|
| admins, sessions | username dan email unik, password_hash, aktif, waktu kedaluwarsa dan pencabutan sesi |
| members | nomor_identitas teks unik, jenis, nama, kelas, jabatan, aktif, archived_at |
| categories, shelves | nama kategori, kode dan label rak unik |
| books | kode dan slug unik, metadata PUB-03, category_id, cover_key, featured, archived_at |
| book_copies | book_id, kode_unit unik, shelf_id, status, archived_at |
| loans | nomor unik, member_id, admin_id, borrowed_at, snapshot kebijakan dan kelas saat pinjam |
| loan_items | loan_id, copy_id, due_on, closed_at, hasil akhir, ringkasan judul/kategori saat pinjam |
| returns | loan_item_id unik, returned_at, kondisi, catatan, admin_id. Hanya untuk penerimaan fisik. |
| condition_events | copy_id, loan_item_id opsional, status lama/baru, alasan, waktu, admin_id |
| renewals, fines | histori perpanjangan, perhitungan denda per item jika berlaku |
| library_settings, calendar, announcements | versi aturan, profil, hari buka/tutup, konten publik, jadwal terbit |
| activity_logs | admin_id, aksi, objek, ID rujukan, waktu, ringkasan tanpa rahasia |

**Konsistensi.** Satu judul memiliki banyak unit. Status unit aktif hanya salah satu dari TERSEDIA, DIPINJAM, RUSAK, HILANG, PERBAIKAN. Hitung stok dari unit TERSEDIA yang tidak diarsipkan. Kombinasi jumlah kelima status harus sama dengan total unit tercatat nonarsip. Gunakan indeks unik parsial pada loan_items(copy_id) saat closed_at IS NULL. Kunci baris anggota dan unit secara konsisten saat transaksi. Status DIPINJAM hanya dapat berubah melalui penyelesaian pinjaman. Terapkan kunci idempotensi agar pengiriman ulang tidak menggandakan data. Perbarui katalog dan dashboard setelah commit. Jika koneksi putus setelah konfirmasi, periksa hasil berdasarkan kunci permintaan sebelum mencoba lagi.

### Batas layanan

- Pembacaan publik hanya mengambil kolom katalog dan informasi yang diterbitkan. Pisahkan pencarian publik dari pencarian anggota di admin.
- Semua operasi admin, termasuk unduhan, wajib memeriksa sesi dan akun aktif di server. Halaman privat mengarah ke login jika sesi berakhir. API privat mengembalikan 401 atau 403 tanpa data. Gunakan 409 untuk konflik stok dan 422 untuk kesalahan isian.
- Formulir memiliki keadaan memuat, kosong, berhasil, gagal dan coba lagi. Saat penyimpanan berlangsung nonaktifkan tombol kirim. Jangan tampilkan sukses sebelum database mengonfirmasi.
- Indeks pencarian pada kode unit, nomor anggota, status, tanggal jatuh tempo, judul dan penulis. Target usulan pada lingkungan uji dengan 5.000 judul dan 20.000 unit: 95% pencarian selesai dalam 2 detik dan penyimpanan dalam 3 detik. Catat hasil ukur serta lingkungan.

## 9. Privasi dan kesiapan operasional

- Gunakan HTTPS, hash kata sandi Argon2id, cookie sesi HttpOnly, Secure pada produksi dan SameSite, perlindungan CSRF, pembatasan percobaan login serta kedaluwarsa sesi. Cabut sesi ketika logout, akun dinonaktifkan atau sandi direset. Hindari cache halaman privat pada komputer bersama.
- Validasi masukan di server, gunakan kueri berparameter dan sanitasi konten publik. Batasi tipe serta ukuran unggahan, periksa isi berkas dan tolak makro. Jangan mencatat sandi, token, isi berkas impor atau NIS lengkap dalam log teknis.
- Catat perubahan koleksi, impor, pinjaman, penyelesaian, ekspor dan pengaturan beserta petugas dan waktunya. Batasi data anggota pada kebutuhan layanan. Gunakan data fiktif di pengembangan, video tugas, tangkapan layar dan demonstrasi.
- Usulan backup database dan sampul setiap hari secara terenkripsi ke lokasi terpisah. Tentukan retensi bersama sekolah. Dokumentasikan dan uji pemulihan di lingkungan terisolasi sebelum produksi. Siapkan formulir sementara saat koneksi terputus dan rekonsiliasi oleh petugas agar transaksi tidak tercatat dua kali.

## 10. Uji penerimaan

Gunakan data uji terpisah. Catat hasil aktual, bukti, status lulus/gagal dan masalah yang tersisa untuk setiap baris.

| ID | Skenario | Hasil wajib |
|---|---|---|
| U01 | Buka publik dari HP dan desktop | Logo asli proporsional, judul utuh, biru dominan, portal hanya di footer, tidak ada booking |
| U02 | Cari berdasarkan penulis, judul dan kategori lalu kembali dari detail | Hasil, filter dan halaman terjaga. Pencarian kosong bisa direset |
| U03 | Buka detail buku dari sesi anonim | Sinopsis, jumlah dan rak sesuai. Respons jaringan bebas identitas anggota |
| U04 | Coba halaman, API, ekspor admin tanpa sesi, lalu login dan logout | Akses privat ditolak sebelum login dan setelah logout. Akun nonaktif ditolak |
| U05 | Tambah satu judul dengan tiga unit di dua rak | Tiga kode unik dan jumlah per rak benar. Duplikasi ditolak |
| U06 | Impor NIS 00123, NIP panjang bertipe teks, duplikat dan kelas kosong | Tunjukkan baris salah tanpa simpan parsial. Setelah koreksi identitas utuh |
| U07 | Pinjam dua unit dari tiga untuk satu siswa | Satu transaksi, dua item, satu tersedia. Jatuh tempo sesuai aturan |
| U08 | Coba pinjaman ketiga, anggota nonaktif dan unit rusak | Ditolak tanpa mengubah stok |
| U09 | Dua petugas memilih unit terakhir secara bersamaan | Tepat satu berhasil. Klik ganda atau pengiriman ulang tidak menambah transaksi |
| U10 | Kembalikan satu unit baik dari U07 | Dua tersedia, unit kedua masih dipinjam. Pengembalian ulang ditolak |
| U11 | Kembalikan unit kedua dalam keadaan rusak | Tersedia tetap dua. Setelah perbaikan dan pemeriksaan menjadi tiga |
| U12 | Laporkan hilang lalu ditemukan | Tanpa pengembalian fiktif. Stok naik hanya setelah pemeriksaan |
| U13 | Uji tepat tempo, dua hari terlambat, hari tutup dan perubahan aturan | Hitungan sesuai bagian 6, denda awal mati, riwayat lama tetap |
| U14 | Arsipkan anggota dan judul bersejarah | Riwayat laporan tetap utuh, judul hilang dari publik |
| U15 | Bandingkan laporan layar, cetak, PDF dan Excel lintas bulan | Filter dan total identik, termasuk data di halaman berikutnya |
| U16 | Ubah jam buka dan jadwalkan pengumuman | Publik hanya melihat informasi berlaku |
| U17 | Pulihkan cadangan di lingkungan uji | Jumlah unit, pinjaman aktif dan sampul cocok |
| U18 | Telusuri semua halaman dengan keyboard dan uji koneksi gagal | Fokus terlihat, pesan dapat dipahami, tidak ada sukses palsu |

## 11. Urutan pengerjaan dan serah terima

1. Periksa proyek dan aset. Buat rencana, migrasi, konfigurasi, akun privat, data uji dan komponen visual bersama.
2. Bangun beranda, katalog, detail, footer, login dan kerangka dashboard. Bandingkan tangkapan layar desktop dan HP dengan referensi.
3. Hubungkan pengelolaan judul, unit, anggota, impor, konten dan kebijakan ke PostgreSQL.
4. Selesaikan peminjaman, pengembalian parsial, kondisi, keterlambatan, statistik dan laporan. Uji konflik serentak.
5. Jalankan pemeriksaan tipe, lint, build, uji unit, integrasi database dan uji alur pengguna. Serahkan hasil U01–U18 dan catatan pengukuran. Tandai yang belum dijalankan.
6. Siapkan README instalasi, .env.example, migrasi, seed fiktif terpisah, template Excel, panduan pustakawan, prosedur pemulihan dan panduan deployment. Jangan menyertakan rahasia.
7. Sebelum digunakan sekolah, pustakawan menguji transaksi nyata dengan data simulasi, menyetujui aturan, kalender, jam, kontak, tarif bila ada dan penanggung jawab backup. Cocokkan inventaris fisik serta pinjaman lama sebelum perpindahan. Staging dan produksi harus terpisah.

**Definisi selesai.** Fungsi utama bekerja dengan data persisten setelah server dimulai ulang, seluruh kontrol yang ditampilkan berfungsi, tidak ada kebocoran data anggota ke publik, stok cocok dengan riwayat, hasil uji terdokumentasi dan petugas dapat menjalankan transaksi serta laporan tanpa bantuan pengembang. Peluncuran produksi memerlukan persetujuan sekolah.
