import Link from "next/link";
import {
  ArrowRight,
  BookCheck,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Layers,
  MapPin,
  Megaphone,
  Search,
} from "lucide-react";
import { AvailabilityBadge } from "@/components/public/AvailabilityBadge";
import { BookCard } from "@/components/public/BookCard";
import { BookCover } from "@/components/public/BookCover";
import { CategoryIcon } from "@/components/public/CategoryIcon";
import { resolveCategoryVisual } from "@/lib/category-ui";
import { getHomeCatalogPreview, getPublicLibraryInfo } from "@/lib/catalog";
import {
  DEFAULT_OPENING_HOURS,
  formatTanggalWIB,
  parseOpeningHours,
} from "@/lib/policy";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [
    { totalTitles, totalAvailableCopies, heroBooks, featuredBooks, categories },
    libraryInfo,
  ] = await Promise.all([getHomeCatalogPreview(), getPublicLibraryInfo()]);

  const openingHours = parseOpeningHours(libraryInfo.settings?.openingHoursJson);
  const effectiveHours =
    openingHours.length > 0 ? openingHours : DEFAULT_OPENING_HOURS;
  const announcements = libraryInfo.announcements;

  return (
    <div>
      {/* Hero Section (mengikuti komposisi dua kolom referensi pengunjung.webp) */}
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-blue-tint via-white to-white py-12 sm:py-16 lg:py-20">
        {/* Bentuk lingkaran dekoratif lembut biru muda */}
        <div
          className="pointer-events-none absolute -left-24 bottom-0 h-80 w-80 rounded-full bg-brand-blue-soft/65 blur-[2px]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -right-24 -top-16 h-[460px] w-[460px] rounded-full bg-brand-blue-soft/75"
          aria-hidden="true"
        />

        {/* Ilustrasi garis buku terbuka minimalis di area kosong latar hero (opasitas 7%, statis) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 180 120"
          fill="none"
          className="pointer-events-none absolute bottom-6 left-[42%] hidden h-28 w-44 text-brand-blue opacity-[0.07] lg:block"
        >
          <path
            d="M90 28C72 18 46 18 22 24V96C46 90 72 90 90 100M90 28C108 18 134 18 158 24V96C134 90 108 90 90 100M90 28V100"
            stroke="currentColor"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M36 42C52 38 66 39 76 44M36 58C52 54 66 55 76 60M36 74C52 70 66 71 76 76M144 42C128 38 114 39 104 44M144 58C128 54 114 55 104 60M144 74C128 70 114 71 104 76"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>

        <div className="container-school relative z-10">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Kolom Kiri (~55% / 7 cols dari 12) */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-brand-blue/15 bg-brand-blue-soft/90 px-4 py-1.5 text-xs font-bold uppercase tracking-wide text-brand-blue">
                <span className="h-2 w-2 rounded-full bg-brand-blue" aria-hidden="true" />
                Perpustakaan sekolah
              </div>

              <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl lg:text-[46px] lg:leading-[1.14]">
                Temukan buku untuk{" "}
                <span className="text-brand-blue">bacaan berikutnya</span>
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                Cari judul, cek ketersediaan, lalu temukan bukunya di rak perpustakaan SMP Negeri 2 Pagar Alam.
              </p>

              {/* Form Pencarian Cepat menuju Katalog */}
              <form
                action="/katalog"
                method="GET"
                className="flex max-w-xl flex-col gap-2.5 sm:flex-row"
                role="search"
                aria-label="Cari buku di katalog"
              >
                <div className="relative flex-1">
                  <Search
                    className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    name="q"
                    placeholder="Ketik judul buku, penulis, atau kategori..."
                    aria-label="Kata kunci pencarian buku"
                    className="h-12 w-full rounded-full border border-slate-200 bg-white pl-11 pr-4 text-sm text-slate-800 shadow-sm placeholder:text-slate-400 focus:border-brand-blue"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-brand-blue px-6 text-sm font-bold text-white shadow-sm transition-colors hover:bg-brand-blue-dark"
                >
                  Cari Buku
                </button>
              </form>

              {/* Tombol Aksi Pil (sesuai PRD PUB-01) */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/katalog"
                  className="inline-flex items-center gap-2 rounded-full bg-brand-blue px-6 py-3 text-sm font-bold text-white shadow-sm transition-all hover:bg-brand-blue-dark"
                >
                  Jelajahi Katalog
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/tata-tertib#peminjaman"
                  className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-bold text-brand-blue shadow-sm transition-colors hover:border-brand-blue hover:bg-brand-blue-tint"
                >
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                  Cara Meminjam
                </Link>
              </div>
            </div>

            {/* Kolom Kanan: Panel Pratinjau Berlapis dengan Data Katalog Aktual */}
            <div className="lg:col-span-5">
              <div className="relative mx-auto max-w-md lg:max-w-none">
                {/* Lapisan kartu belakang untuk efek bertumpuk */}
                <div
                  className="absolute inset-x-3 -bottom-3 top-3 rounded-2xl bg-brand-blue-soft/90 border border-brand-blue/10"
                  aria-hidden="true"
                />

                {/* Badge melayang atas kanan */}
                <div className="relative z-20 mb-3 flex justify-end sm:mb-0 sm:absolute sm:-right-3 sm:-top-4">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-yellow/60 bg-white px-3.5 py-1.5 text-xs font-bold text-brand-blue shadow-floating">
                    <CheckCircle2 className="h-3.5 w-3.5 text-brand-green" aria-hidden="true" />
                    Stok &amp; Rak Aktual
                  </span>
                </div>

                {/* Panel Putih Utama */}
                <div className="relative z-10 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-floating sm:p-6">
                  <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-brand-blue">
                        Ringkasan Katalog
                      </p>
                      <h2 className="mt-0.5 text-lg font-extrabold text-slate-900">
                        SMP Negeri 2 Pagar Alam
                      </h2>
                    </div>
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-blue-soft text-brand-blue">
                      <Layers className="h-5 w-5" aria-hidden="true" />
                    </div>
                  </div>

                  {/* Angka Katalog Aktual (tanpa statistik pengguna fiktif) */}
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-slate-100 bg-brand-blue-tint p-3.5">
                      <p className="text-xs font-semibold text-slate-600">
                        Judul Koleksi
                      </p>
                      <p className="mt-1 text-2xl font-extrabold text-brand-blue">
                        {totalTitles}
                      </p>
                    </div>
                    <div className="rounded-xl border border-brand-green/15 bg-brand-green-soft/60 p-3.5">
                      <p className="text-xs font-semibold text-slate-700">
                        Eksemplar Tersedia
                      </p>
                      <p className="mt-1 text-2xl font-extrabold text-brand-green">
                        {totalAvailableCopies}
                      </p>
                    </div>
                  </div>

                  {/* Tiga Buku Aktual dengan Sampul Mini & Ruang Judul Dua Baris */}
                  <div className="mt-4 space-y-2.5">
                    {heroBooks.length > 0 ? (
                      heroBooks.map((book) => (
                        <Link
                          key={book.id}
                          href={`/katalog/${book.slug}`}
                          className="group flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-white p-3 transition-colors hover:border-brand-blue/30 hover:bg-brand-blue-tint/70"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <BookCover
                              title={book.title}
                              author={book.author}
                              category={book.category.name}
                              categorySlug={book.category.slug}
                              coverKey={book.coverKey}
                              size="mini"
                            />
                            <div className="min-w-0">
                              <p className="line-clamp-2 text-sm font-bold leading-snug text-slate-900 group-hover:text-brand-blue">
                                {book.title}
                              </p>
                              <p className="mt-0.5 truncate text-xs text-slate-500">
                                {book.author}
                                {book.shelves[0] ? ` · ${book.shelves[0].shelfCode}` : ""}
                              </p>
                            </div>
                          </div>
                          <div className="shrink-0">
                            <AvailabilityBadge status={book.availabilityStatus} compact />
                          </div>
                        </Link>
                      ))
                    ) : (
                      <p className="rounded-xl bg-slate-50 p-4 text-center text-sm text-slate-600">
                        Belum ada koleksi buku yang ditampilkan.
                      </p>
                    )}
                  </div>

                  {/* Footer kartu melayang */}
                  <div className="mt-4 flex items-center justify-between rounded-xl bg-brand-blue-soft/75 px-3.5 py-2.5 text-xs text-brand-blue">
                    <span className="font-semibold">
                      Pinjam langsung di meja pustakawan
                    </span>
                    <Link
                      href="/katalog"
                      className="font-bold underline-offset-2 hover:underline"
                    >
                      Semua buku &rarr;
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Jelajahi Berdasarkan Kategori (dari database, sembunyikan bila kosong) */}
      {categories.length > 0 && (
        <section className="border-t border-slate-100 bg-white py-10 sm:py-12">
          <div className="container-school">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-brand-blue">
                  Navigasi Topik
                </p>
                <h2 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                  Jelajahi Berdasarkan Kategori
                </h2>
              </div>
              <Link
                href="/katalog"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-blue hover:underline"
              >
                Semua kategori
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3.5 sm:gap-4 lg:grid-cols-4">
              {categories.map((cat) => {
                const theme = resolveCategoryVisual(cat.slug);
                return (
                  <Link
                    key={cat.id}
                    href={`/katalog?kategori=${encodeURIComponent(cat.slug)}`}
                    className="group flex items-center gap-3.5 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-card transition-all hover:-translate-y-0.5 hover:border-brand-blue/35 hover:shadow-floating focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
                  >
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl transition-transform group-hover:scale-105 ${theme.tileBgClass} ${theme.tileIconClass}`}
                    >
                      <CategoryIcon iconKey={theme.iconKey} className="h-6 w-6" />
                    </div>
                    <div className="min-w-0">
                      <p className="line-clamp-2 text-sm font-bold leading-snug text-slate-900 group-hover:text-brand-blue">
                        {cat.name}
                      </p>
                      <p className="mt-0.5 text-xs font-medium text-slate-500">
                        {cat.bookCount} judul
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Koleksi Pilihan / Terbaru (4 kolom di desktop lebar) */}
      {featuredBooks.length > 0 && (
        <section className="py-12 sm:py-14 bg-white border-t border-slate-100">
          <div className="container-school">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-brand-blue">
                  Katalog Sekolah
                </p>
                <h2 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                  Koleksi Pilihan Perpustakaan
                </h2>
              </div>
              <Link
                href="/katalog"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-blue hover:underline"
              >
                Lihat seluruh katalog
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {featuredBooks.map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Langkah Meminjam di Meja Layanan */}
      <section className="bg-brand-blue-tint py-12 sm:py-16 border-y border-brand-blue-soft">
        <div className="container-school">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-wider text-brand-blue">
              Alur Layanan Tatap Muka
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Cara Meminjam Buku di Perpustakaan
            </h2>
            <p className="mt-2 text-sm text-slate-600 sm:text-base">
              Tidak perlu akun siswa atau pemesanan daring. Ikuti tiga langkah berikut saat berkunjung ke perpustakaan.
            </p>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-blue text-white">
                <Search className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="mt-4 text-xs font-bold uppercase tracking-wider text-brand-blue">
                Langkah 1
              </p>
              <h3 className="mt-1 text-lg font-bold text-slate-900">
                Cari Judul &amp; Lokasi Rak
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Periksa ketersediaan eksemplar serta kode rak melalui halaman Katalog Buku sebelum menuju ruang baca.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-yellow text-slate-900">
                <MapPin className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="mt-4 text-xs font-bold uppercase tracking-wider text-brand-blue">
                Langkah 2
              </p>
              <h3 className="mt-1 text-lg font-bold text-slate-900">
                Ambil Buku Fisik di Rak
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Menuju rak yang tertera pada detail buku, pilih eksemplar dalam kondisi baik, dan bawa ke meja layanan pustakawan.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-green text-white">
                <BookCheck className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="mt-4 text-xs font-bold uppercase tracking-wider text-brand-blue">
                Langkah 3
              </p>
              <h3 className="mt-1 text-lg font-bold text-slate-900">
                Catat di Meja Pustakawan
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Tunjukkan kartu anggota atau sebutkan NIS/NIP. Pustakawan mencatat pinjaman dan memberi tahu tanggal jatuh tempo.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pengumuman Aktif & Jam Layanan */}
      <section className="py-12 sm:py-16 bg-white">
        <div className="container-school">
          <div className="grid gap-8 lg:grid-cols-12">
            {announcements.length > 0 && (
              <div className="lg:col-span-7 space-y-5">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-blue-soft text-brand-blue">
                      <Megaphone className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-brand-blue">
                        Informasi Terkini
                      </p>
                      <h2 className="text-xl font-extrabold text-slate-900">
                        Pengumuman Perpustakaan
                      </h2>
                    </div>
                  </div>
                  <Link
                    href="/profil"
                    className="text-sm font-bold text-brand-blue hover:underline"
                  >
                    Detail profil &rarr;
                  </Link>
                </div>

                <div className="space-y-4">
                  {announcements.slice(0, 3).map((item) => (
                    <article
                      key={item.id}
                      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-base font-bold text-slate-900">
                          {item.title}
                        </h3>
                        <span className="text-xs font-medium text-slate-500">
                          {formatTanggalWIB(item.publishedAt ?? item.createdAt)}
                        </span>
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600 whitespace-pre-line">
                        {item.content}
                      </p>
                    </article>
                  ))}
                </div>
              </div>
            )}

            <div className={announcements.length > 0 ? "lg:col-span-5" : "lg:col-span-12"}>
              <div className="rounded-2xl border border-brand-blue/15 bg-brand-blue-tint p-6 shadow-card">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-blue text-white">
                    <CalendarClock className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-brand-blue">
                      Jadwal Layanan
                    </p>
                    <h2 className="text-xl font-extrabold text-slate-900">
                      Jam Buka Perpustakaan
                    </h2>
                  </div>
                </div>

                <dl className="mt-5 divide-y divide-brand-blue-soft rounded-xl bg-white p-4 border border-slate-200/70">
                  {effectiveHours.map((row) => (
                    <div
                      key={row.day}
                      className="flex items-center justify-between gap-4 py-3 first:pt-1 last:pb-1 text-sm"
                    >
                      <dt className="font-semibold text-slate-800">{row.day}</dt>
                      <dd
                        className={`font-bold ${
                          row.isOpen ? "text-brand-blue" : "text-brand-red"
                        }`}
                      >
                        {row.hours}
                      </dd>
                    </div>
                  ))}
                </dl>

                <div className="mt-5 flex flex-wrap gap-3">
                  <Link
                    href="/tata-tertib"
                    className="inline-flex items-center gap-2 rounded-xl bg-brand-blue px-4 py-2.5 text-sm font-bold text-white hover:bg-brand-blue-dark"
                  >
                    <ClipboardList className="h-4 w-4" aria-hidden="true" />
                    Baca Tata Tertib
                  </Link>
                  <Link
                    href="/profil"
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-brand-blue hover:bg-brand-blue-soft"
                  >
                    Profil &amp; Kontak
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
