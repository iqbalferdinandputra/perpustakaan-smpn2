import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ChevronRight, RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import { BookCard } from "@/components/public/BookCard";
import { getPublicCatalog } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Katalog Buku",
  description:
    "Cari koleksi buku perpustakaan SMP Negeri 2 Pagar Alam berdasarkan judul, penulis, kategori, tahun terbit, dan ketersediaan.",
};

export const dynamic = "force-dynamic";

interface KatalogPageProps {
  searchParams: Promise<{
    q?: string;
    kategori?: string;
    tahun?: string;
    status?: string;
    urut?: string;
    halaman?: string;
  }>;
}

function buildCatalogUrl(
  base: Record<string, string | undefined>,
  overrides: Record<string, string | number | undefined>
) {
  const merged = { ...base, ...overrides };
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(merged)) {
    if (v !== undefined && String(v).trim() !== "") {
      sp.set(k, String(v).trim());
    }
  }
  const qs = sp.toString();
  return qs ? `/katalog?${qs}` : "/katalog";
}

export default async function KatalogPage({ searchParams }: KatalogPageProps) {
  const raw = await searchParams;
  const currentPage = Math.max(Number.parseInt(raw.halaman ?? "1", 10) || 1, 1);

  const catalog = await getPublicCatalog({
    q: raw.q,
    kategori: raw.kategori,
    tahun: raw.tahun,
    status: raw.status,
    urut: raw.urut,
    halaman: currentPage,
    perHalaman: 12,
  });

  const currentParamsRecord: Record<string, string | undefined> = {
    q: raw.q,
    kategori: raw.kategori,
    tahun: raw.tahun,
    status: raw.status,
    urut: raw.urut,
    halaman: currentPage > 1 ? String(currentPage) : undefined,
  };

  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(currentParamsRecord)) {
    if (v) sp.set(k, v);
  }
  const returnQueryString = sp.toString();

  const activeCategory = catalog.categories.find(
    (c) => c.slug === raw.kategori
  );

  const hasActiveFilter = Boolean(
    raw.q || raw.kategori || raw.tahun || raw.status || (raw.urut && raw.urut !== "a-z")
  );

  return (
    <div className="bg-brand-blue-tint/50 py-8 sm:py-12 min-h-[70vh]">
      <div className="container-school">
        {/* Header Katalog */}
        <div className="rounded-2xl border border-brand-blue/15 bg-white p-6 shadow-card sm:p-8">
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-brand-blue">
                Katalog Terbuka Perpustakaan
              </p>
              <h1 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                Katalog Buku SMP Negeri 2 Pagar Alam
              </h1>
              <p className="mt-1.5 text-sm text-slate-600">
                Temukan judul bacaan, periksa jumlah eksemplar tersedia, dan lihat lokasi rak sebelum meminjam di meja pustakawan.
              </p>
            </div>
            <div className="shrink-0 self-start md:self-auto rounded-xl bg-brand-blue-soft px-4 py-2 text-sm font-bold text-brand-blue">
              {catalog.totalItems} judul ditemukan
            </div>
          </div>

          {/* Chip Kategori Aktif & Pintasan Kategori */}
          {catalog.categories.length > 0 && (
            <div className="mt-5 border-t border-slate-100 pt-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-slate-500 mr-1">
                  Kategori:
                </span>
                <Link
                  href={buildCatalogUrl(currentParamsRecord, {
                    kategori: undefined,
                    halaman: undefined,
                  })}
                  className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                    !raw.kategori
                      ? "bg-brand-blue text-white"
                      : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-brand-blue-soft hover:text-brand-blue"
                  }`}
                >
                  Semua
                </Link>
                {catalog.categories.map((cat) => {
                  const selected = raw.kategori === cat.slug;
                  return (
                    <Link
                      key={cat.id}
                      href={buildCatalogUrl(currentParamsRecord, {
                        kategori: selected ? undefined : cat.slug,
                        halaman: undefined,
                      })}
                      aria-current={selected ? "true" : undefined}
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                        selected
                          ? "bg-brand-blue text-white shadow-sm"
                          : "border border-slate-200 bg-white text-slate-700 hover:border-brand-blue/30 hover:bg-brand-blue-soft hover:text-brand-blue"
                      }`}
                    >
                      {cat.name}
                      {selected && <X className="h-3 w-3" aria-hidden="true" />}
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          {/* Formulir Pencarian & Filter URL-Persisten */}
          <form
            action="/katalog"
            method="GET"
            className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-12"
            role="search"
            aria-label="Filter katalog buku"
          >
            <div className="sm:col-span-2 lg:col-span-4">
              <label htmlFor="q" className="mb-1 block text-xs font-bold text-slate-700">
                Kata Kunci (Judul, Penulis, Kategori)
              </label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id="q"
                  name="q"
                  type="search"
                  defaultValue={raw.q ?? ""}
                  placeholder="Contoh: Laskar, Andrea, Sains..."
                  className="h-11 w-full rounded-xl border border-slate-300 bg-white pl-10 pr-3 text-sm text-slate-800 focus:border-brand-blue"
                />
              </div>
            </div>

            <div className="lg:col-span-3">
              <label htmlFor="kategori" className="mb-1 block text-xs font-bold text-slate-700">
                Kategori
              </label>
              <select
                id="kategori"
                name="kategori"
                defaultValue={raw.kategori ?? ""}
                className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-800 focus:border-brand-blue"
              >
                <option value="">Semua Kategori</option>
                {catalog.categories.map((cat) => (
                  <option key={cat.id} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <label htmlFor="tahun" className="mb-1 block text-xs font-bold text-slate-700">
                Tahun Terbit
              </label>
              <select
                id="tahun"
                name="tahun"
                defaultValue={raw.tahun ?? ""}
                className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-800 focus:border-brand-blue"
              >
                <option value="">Semua Tahun</option>
                {catalog.years.map((year) => (
                  <option key={year} value={String(year)}>
                    {year}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-3">
              <label htmlFor="status" className="mb-1 block text-xs font-bold text-slate-700">
                Ketersediaan
              </label>
              <select
                id="status"
                name="status"
                defaultValue={raw.status ?? ""}
                className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-800 focus:border-brand-blue"
              >
                <option value="">Semua Status</option>
                <option value="tersedia">Tersedia di Rak</option>
                <option value="dipinjam">Sedang Dipinjam Semua</option>
              </select>
            </div>

            <div className="sm:col-span-2 lg:col-span-4">
              <label htmlFor="urut" className="mb-1 block text-xs font-bold text-slate-700">
                Urutkan
              </label>
              <select
                id="urut"
                name="urut"
                defaultValue={raw.urut ?? "a-z"}
                className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-800 focus:border-brand-blue"
              >
                <option value="a-z">Judul (A – Z)</option>
                <option value="z-a">Judul (Z – A)</option>
                <option value="terbaru">Koleksi Terbaru</option>
              </select>
            </div>

            <div className="sm:col-span-2 lg:col-span-8 flex flex-wrap items-end gap-3 pt-1">
              <button
                type="submit"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand-blue px-6 text-sm font-bold text-white shadow-sm hover:bg-brand-blue-dark"
              >
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                Terapkan Filter
              </button>

              {hasActiveFilter && (
                <Link
                  href="/katalog"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-bold text-slate-700 hover:bg-slate-50"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  Reset Pencarian
                </Link>
              )}
            </div>
          </form>

          {activeCategory && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-brand-blue/20 bg-brand-blue-tint px-4 py-2.5 text-xs text-slate-700">
              <span>
                Menampilkan kategori aktif:{" "}
                <strong className="text-brand-blue">{activeCategory.name}</strong>
              </span>
              <Link
                href={buildCatalogUrl(currentParamsRecord, {
                  kategori: undefined,
                  halaman: undefined,
                })}
                className="font-bold text-brand-blue hover:underline"
              >
                Hapus filter kategori
              </Link>
            </div>
          )}
        </div>

        {/* Hasil Katalog (4 kartu/baris desktop lebar, 2–3 tablet, 1–2 HP) */}
        {catalog.items.length > 0 ? (
          <>
            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {catalog.items.map((book) => (
                <BookCard
                  key={book.id}
                  book={book}
                  returnQuery={returnQueryString || undefined}
                />
              ))}
            </div>

            {/* Paginasi */}
            {catalog.totalPages > 1 && (
              <nav
                aria-label="Navigasi halaman katalog"
                className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 shadow-card"
              >
                <p className="text-sm text-slate-600">
                  Halaman <span className="font-bold text-slate-900">{catalog.currentPage}</span>{" "}
                  dari <span className="font-bold text-slate-900">{catalog.totalPages}</span>
                </p>

                <div className="flex items-center gap-2">
                  {catalog.currentPage > 1 ? (
                    <Link
                      href={buildCatalogUrl(currentParamsRecord, {
                        halaman:
                          catalog.currentPage - 1 > 1
                            ? catalog.currentPage - 1
                            : undefined,
                      })}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-brand-blue-soft hover:text-brand-blue"
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                      Sebelumnya
                    </Link>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-semibold text-slate-400">
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                      Sebelumnya
                    </span>
                  )}

                  {catalog.currentPage < catalog.totalPages ? (
                    <Link
                      href={buildCatalogUrl(currentParamsRecord, {
                        halaman: catalog.currentPage + 1,
                      })}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-brand-blue-soft hover:text-brand-blue"
                    >
                      Berikutnya
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-semibold text-slate-400">
                      Berikutnya
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  )}
                </div>
              </nav>
            )}
          </>
        ) : (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-card">
            <h2 className="text-lg font-bold text-slate-900">
              Buku tidak ditemukan
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
              Tidak ada koleksi yang cocok dengan kata kunci atau filter yang dipilih. Silakan ubah kata kunci atau reset filter pencarian.
            </p>
            <Link
              href="/katalog"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand-blue px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-blue-dark"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Tampilkan Semua Buku
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
