# Revisi Tahap 3 • Perpustakaan Digital SMP Negeri 2 Pagar Alam

Kerjakan perubahan berikut pada proyek yang sedang berjalan. Baca PRD.md dan periksa implementasi yang ada terlebih dahulu. Keputusan terbaru di sini berlaku untuk revisi halaman pengunjung. Pertahankan MySQL Laragon, Prisma, Next.js, data dan perubahan lokal. Jangan mengulang setup, mereset database, menjalankan seed ulang atau memulai Tahap 4. Gunakan komponen bersama dan pustaka ikon yang sudah terpasang.

## Profil /profil

Dua sumber asli 1600 × 1200 tersedia di folder foto di samping dokumen ini. Periksa keberadaannya. Gunakan kedua foto pada pratinjau lokal tanpa mengganti atau mengedit gambar.

- foto/gedung.webp — Letakkan di samping paragraf pembuka profil. Keterangan “Gedung Perpustakaan SMP Negeri 2 Pagar Alam”. Alt “Gedung perpustakaan berwarna biru putih dengan mural di dinding samping”.
- foto/ruang-baca.webp — Letakkan setelah pengantar, dalam bagian “Suasana Ruang Baca”. Alt “Siswa belajar bersama di meja ruang baca perpustakaan”. Teks pendamping “Di ruang baca, siswa dapat membaca buku dan belajar bersama. Untuk meminjam buku, datanglah ke meja pustakawan.” Tambahkan tautan ke panduan peminjaman yang sudah ada.
- Gunakan bingkai 4:3, sudut membulat, ukuran adaptif, tanpa tulisan menutupi foto. Hindari dua foto berukuran penuh berturut-turut. Di HP susun satu kolom. Pertahankan kontak, jam dan pengumuman yang ada. Tandai data uji dengan jelas dan jangan mengarang informasi sekolah.
- Foto ruang baca memperlihatkan wajah siswa. Gunakan hanya untuk pratinjau lokal sampai izin publikasi dikonfirmasi. Jangan simpan foto ruang baca di public atau repositori bersama. Kecualikan folder revisi-tahap-3/foto/ dari Git dan paket deployment. Sajikan foto siswa melalui rute lokal khusus development dengan cache no-store. Di produksi rute harus mengembalikan 404 dan tampilan tetap rapi dengan foto gedung saja. Salin hanya foto gedung ke lokasi publik aplikasi. Jangan mengunggah foto ke layanan eksternal.

## Beranda

Pertahankan headline, susunan dua kolom, kartu ringkasan, pencarian, tombol, header, logo dan warna utama #173B78. Tambahkan satu ilustrasi garis buku terbuka kecil di area kosong latar hero, opasitas 5–8%, dekoratif, tanpa animasi, aria-hidden, pointer-events none. Sembunyikan di layar sempit jika mengganggu. Jangan mengganti hero dengan foto. Gunakan hijau untuk ketersediaan, kuning untuk aksen dan merah untuk peringatan.

Di bawah hero, sebelum koleksi pilihan, tambahkan “Jelajahi Berdasarkan Kategori”. Gunakan tautan dengan ikon garis konsisten 24 px, latar lembut dan nama kategori dari database. Contoh ikon Lucide jika tersedia: BookOpen untuk Fiksi & Sastra, Landmark untuk Ilmu Sosial & Sejarah, Atom untuk IPA, Monitor untuk Teknologi & Informatika, Calculator untuk Matematika, Palette untuk Seni, Library untuk kategori lain. Jangan menambah kategori fiktif. Tampilkan 4 kolom desktop dan 2 di HP, dengan fokus keyboard terlihat. Jika kosong, sembunyikan bagian. Klik kategori harus membuka /katalog memakai parameter filter yang benar-benar didukung aplikasi. Pastikan kategori aktif terlihat dan dapat direset.

## Sampul di semua halaman

Gunakan satu komponen untuk koleksi pilihan, katalog, ringkasan dan detail. Prioritaskan gambar asli yang sudah tercatat pada buku. Jika sumber kosong atau gagal dimuat, tampilkan sampul otomatis dengan judul, penulis, ikon dan aksen warna konsisten per kategori. Hindari warna acak saat halaman dimuat ulang. Jangan mengambil sampul acak dari internet. Gunakan rasio 2:3, pertahankan proporsi sampul asli tanpa memotong judul. Ganti ikon buku di ringkasan dengan versi mini dan beri ruang dua baris untuk judul. Tampilkan judul utuh pada detail. Pertahankan status, stok, dan lokasi rak.

Targetkan 4 kartu per baris di desktop lebar, 2–3 di tablet, 1–2 di HP sesuai ruang. Pastikan label stok dan kategori panjang tidak bertabrakan. Gunakan bidang gambar yang sudah ada. Unggah sampul oleh pustakawan masuk Tahap 5. Jangan menambah formulir unggah publik.

## Batas dan pengujian

Tidak ada pembaca PDF, e-book, tombol baca digital, booking atau akun pengunjung. Pertahankan sinopsis serta peminjaman di meja layanan. Portal Pustakawan tetap hanya di footer. Jangan mengubah halaman lain di luar kebutuhan ini.

Uji tampilan pada 360, 768 dan 1366 px. Periksa kedua foto di localhost, akses foto ruang baca yang ditolak pada build produksi, filter kategori dan reset, pencarian, tombol kembali, serta tampilan sampul asli, kosong dan gagal muat. Gunakan fixture lokal untuk pengujian bila diperlukan tanpa mengubah koleksi. Jalankan lint dan build sesuai skrip proyek. Laporkan file berubah, hasil uji, hal yang belum terverifikasi dan URL lokal untuk review. Berhenti setelah revisi Tahap 3. Jangan deploy.
