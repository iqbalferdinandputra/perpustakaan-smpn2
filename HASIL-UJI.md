# Pemeriksaan versi lokal • 17 Desember 2026

Lingkungan uji Linux, Node 24, Next.js 15, Prisma 6, MariaDB 11.8 dengan provider mysql. Basis data simulasi terpisah, tanpa membaca .env pengguna. Pengujian ini tidak mengubah data laptop sekolah.

| Pemeriksaan | Hasil |
|---|---|
| Migrasi asli pada database kosong, seed dan pembuatan akun uji | Berhasil |
| TypeScript, lint dalam next build dan build produksi | Berhasil |
| Empat pengujian kategori dan sampul | Lulus |
| Tanggal jatuh tempo, transaksi dua buku, pengulangan permintaan, pengembalian ganda, pengembalian sebagian, kerusakan dan perebutan satu unit oleh dua peminjam | Dua pengujian lulus |
| Chromium, sampul mini | Warna gradasi kategori muncul pada hasil render |
| Rute privat tanpa sesi, login, navigasi seluruh menu, logout dan penolakan ekspor setelah logout | Lulus |
| Unduhan sembilan jenis laporan dan template | HTTP 200 dan berkas XLSX diterima. Isi seluruh laporan belum direkonsiliasi. |
| Impor XLSX lewat browser | Pratinjau identitas berawalan nol dan penyimpanan satu anggota berhasil |
| Siklus layanan via browser | Anggota uji memilih satu unit, pinjaman tercatat, pengembalian baik membuat unit tersedia dan sisa transaksi nol |
| Halaman publik | Beranda, profil, tata tertib dan katalog merespons. Rute pratinjau siswa menghasilkan 404 pada build produksi. |

## Sebelum digunakan sungguhan

- Belum diuji langsung pada Windows, MULAI.cmd, MySQL 8.0.30, pemindai fisik, printer sekolah atau perangkat HP asli. Periksa di Laragon dengan salinan data lokal.
- Cek kembali pengaturan, data lama, unggahan sampul, pengumuman, perpanjangan, denda, pergantian bulan, laporan kehilangan, pencetakan dan pemulihan cadangan. Belum seluruh U01–U18 selesai.
- PDF lewat dialog cetak browser. Buku dan anggota memakai arsip untuk menjaga riwayat. Pencarian di header admin khusus buku. Pengaturan profil belum memiliki pratinjau publikasi terpisah. Perubahan form yang ditolak dapat perlu diisi ulang.
- Pembatasan login berjalan per proses. Sebelum akses internet perlu pemeriksaan keamanan, pembatasan terpusat jika memakai beberapa server, dan pengujian performa skala sekolah. Belum ada penjadwalan pencadangan otomatis.
