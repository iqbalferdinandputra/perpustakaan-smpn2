# Perpustakaan Digital SMP Negeri 2 Pagar Alam

## Mencoba versi baru di Windows

Versi ini meneruskan kode Next.js dan skema MySQL dari ZIP lama. Simpan folder lama. Pakai Node.js 22 atau 24 dan npm. Internet diperlukan selama instalasi awal. Tidak perlu kuota Antigravity.

1. Di terminal server versi lama tekan Ctrl+C. Pastikan MySQL Laragon aktif. Simpan cadangan database perpustakaan_smpn2 melalui menu ekspor SQL pengelola database. Cadangkan juga storage/covers. Menjalankan versi baru pada database yang sama membuat perubahan admin terlihat di versi lama juga.
2. Ekstrak ZIP ke folder baru di luar web root Apache, misalnya C:\Proyek\perpustakaan-smpn2-v2. Jangan gabungkan dengan node_modules atau .next versi lama.
3. Di File Explorer pilih View → Show → File name extensions. Salin hanya .env dari folder lama ke folder baru di samping package.json. Jangan mengirim, memotret atau memasukkan .env ke Git. Pastikan DATABASE_URL menunjuk database lokal perpustakaan_smpn2. Paket tidak membawa sandi. Bila kredensial lama juga dipakai untuk layanan lain atau sistem aktif, ganti kredensial tersebut dan perbarui konfigurasi lokal.
4. Jika sudah pernah mengunggah sampul, salin isi storage/covers dari komputer lama ke folder yang sama pada versi baru. Foto gedung tersedia. Foto siswa tidak dikemas ulang. Untuk pratinjau lokal dengan izin, simpan foto asli ruang-baca.webp di revisi-tahap-3/foto. Rute foto dinonaktifkan dalam build produksi.
5. Klik dua kali MULAI.cmd. Skrip memasang dependensi jika belum ada, membuat Prisma Client dan memeriksa status migrasi. Skrip tidak mereset atau mengisi ulang database. Jika status migrasi bermasalah, periksa dahulu koneksi dan cadangan. Jangan jalankan migrate reset atau db:seed terhadap database lama.
6. Pilih Y untuk akun baru. Masukkan username unik seperti petugas2, email, nama dan sandi unik 12–128 karakter. Ketika mengetik sandi, layar tidak menampilkan karakter. Ketik ulang dan tekan Enter. Akun uji lama dengan sandi bawaan ditolak. Pada pembukaan berikutnya pilih N. Jika perlu membuat akun tambahan jalankan node scripts/akun.mjs di folder proyek.
7. Biarkan terminal tetap terbuka. Gunakan alamat Local pada terminal, biasanya http://127.0.0.1:3000. Gulir beranda sampai footer → Portal Pustakawan. Gunakan host yang sama selama bekerja. Klik Keluar setelah selesai. Server lokal dihentikan dengan Ctrl+C.

Jika npm gagal karena jaringan, perbaiki koneksi lalu jalankan npm ci melalui Command Prompt di folder versi baru dan buka MULAI.cmd kembali. Jika ingin kembali ke versi lama, hentikan server baru dan jalankan versi lama. Perubahan database tidak otomatis dibatalkan.

## Alur kerja uji

- Kategori & Rak → buat kategori dan rak jika belum ada. Data Buku → tambah judul, unggah sampul jika tersedia, isi jumlah eksemplar dan pilih rak. Klik judul tersimpan untuk melihat kode fisik. Sampul otomatis digambar menurut kategori jika gambar kosong atau gagal dimuat.
- Data Anggota → tambah siswa fiktif. Untuk impor gunakan template dari halaman, isi semua sel sebagai teks, khususnya NIS/NIP. Jenis SISWA atau GURU, status AKTIF atau NONAKTIF. Kelas wajib bagi siswa. Periksa pratinjau sebelum menyimpan. Gunakan hanya berkas yang dipercaya.
- Pengaturan → periksa kuota, jadwal, pengecualian hari tutup, perpanjangan dan denda. Ubah informasi contoh melalui Profil & Informasi. Jangan tampilkan data uji sebagai kebijakan sekolah.
- Peminjaman → pilih anggota, masukkan kode unit atau pilih Tambah. Periksa daftar dan jatuh tempo. Tekan Simpan Peminjaman. Periksa transaksi terbaru di Dashboard. Kode yang sama tidak boleh dipinjam dua kali.
- Pengembalian → buka unit yang diterima. Pilih Baik, Rusak atau Hilang. Rusak dan Hilang memerlukan keterangan. Kehilangan perlu konfirmasi tambahan. Unit yang rusak dapat dipulihkan di Kondisi Buku setelah pemeriksaan. Untuk pengembalian sebagian, proses hanya unit yang diterima.
- Laporan → pilih jenis dan tanggal → Tampilkan. Untuk PDF gunakan Cetak / Simpan PDF lalu pilih Simpan sebagai PDF di browser. Unduh Excel untuk berkas XLSX.
- Pengaturan → ganti sandi jika perlu. Untuk menonaktifkan akun lama jalankan npm run admin:manage -- deactivate --username pustakawan setelah berhasil masuk dengan akun pengganti.

## Catatan teknis

PRD.md dan revisi-tahap-3/REVISI.md merupakan dokumen rancangan awal. Implementasi memakai MySQL dan Prisma, bukan PostgreSQL. Tidak ada migrasi baru. Kode ini ditujukan untuk uji lokal. Untuk instalasi benar-benar kosong, buat database MySQL terpisah, salin .env.example menjadi .env dan sesuaikan koneksi, jalankan npm ci, npm run db:generate dan npm run db:deploy. Buat akun dan simpan pengaturan sebelum meminjam. Seed opsional hanya untuk database uji kosong.

Verifikasi lokal dapat dilakukan dengan npm run typecheck, npm run build dan node --import tsx --test tests/*.ts. Uji transaksi terpisah memerlukan database sementara bernama school_test yang sudah dimigrasi dan diisi data uji serta RUN_DISPOSABLE_TEST=yes. Uji itu menambah data ke database sementara.

Sebelum peluncuran sekolah, uji ulang di MySQL Laragon, pisahkan akun database dari root, aktifkan HTTPS, tinjau izin foto, ganti kredensial demo, hapus data simulasi dengan prosedur terkontrol, serta siapkan dan uji pemulihan cadangan. Jangan mengekspos server development ke internet.
