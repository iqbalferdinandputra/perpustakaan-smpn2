import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  Building2,
  Calendar,
  Globe,
  Hash,
  Info,
  MapPin,
} from "lucide-react";
import { AvailabilityBadge } from "@/components/public/AvailabilityBadge";
import { BookCover } from "@/components/public/BookCover";
import { getPublicBookBySlug } from "@/lib/catalog";

export const dynamic = "force-dynamic";

interface BookDetailPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ kembali?: string }>;
}

export async function generateMetadata({
  params,
}: BookDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const book = await getPublicBookBySlug(slug);
  if (!book) {
    return { title: "Buku Tidak Ditemukan" };
  }
  return {
    title: book.title,
    description: `${book.title} oleh ${book.author} — Ketersediaan dan lokasi rak di Perpustakaan SMP Negeri 2 Pagar Alam.`,
  };
}

export default async function BookDetailPage({
  params,
  searchParams,
}: BookDetailPageProps) {
  const { slug } = await params;
  const { kembali } = await searchParams;
  const book = await getPublicBookBySlug(slug);

  if (!book) {
    notFound();
  }

  const backHref = kembali ? `/katalog?${kembali}` : "/katalog";

  return (
    <div className="bg-brand-blue-tint/50 py-8 sm:py-12">
      <div className="container-school">
        <div className="mb-6">
          <Link
            href={backHref}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-brand-blue shadow-sm hover:bg-brand-blue-soft"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Kembali ke Katalog
          </Link>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-card sm:p-8 lg:p-10">
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Sampul Buku */}
            <div className="lg:col-span-4 flex flex-col items-center lg:items-start">
              <BookCover
                title={book.title}
                author={book.author}
                category={book.category.name}
                categorySlug={book.category.slug}
                coverKey={book.coverKey}
                size="detail"
              />
            </div>

            {/* Metadata & Lokasi Rak */}
            <div className="lg:col-span-8 space-y-6">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <Link
                    href={`/katalog?kategori=${encodeURIComponent(book.category.slug)}`}
                    className="rounded-lg bg-brand-blue-soft px-3 py-1 text-xs font-bold text-brand-blue hover:bg-brand-blue hover:text-white transition-colors"
                  >
                    {book.category.name}
                  </Link>
                  <AvailabilityBadge
                    status={book.availabilityStatus}
                    availableCount={book.availableCount}
                  />
                </div>

                <h1 className="mt-3 text-2xl font-extrabold leading-tight text-slate-900 sm:text-3xl">
                  {book.title}
                </h1>
                <p className="mt-1.5 text-base font-semibold text-slate-600">
                  Penulis: <span className="text-slate-900">{book.author}</span>
                </p>
              </div>

              {/* Petunjuk Layanan Meja Pustakawan (Wajib sesuai PRD PUB-03) */}
              <div className="flex items-start gap-3 rounded-xl border border-brand-blue/20 bg-brand-blue-tint p-4">
                <Info
                  className="mt-0.5 h-5 w-5 shrink-0 text-brand-blue"
                  aria-hidden="true"
                />
                <div className="text-sm text-slate-800">
                  <p className="font-bold text-brand-blue">
                    Ingin meminjam buku ini?
                  </p>
                  <p className="mt-0.5">
                    Bawa buku dan kartu anggota atau sebutkan NIS/NIP kepada pustakawan.
                  </p>
                </div>
              </div>

              {/* Ringkasan Metadata */}
              <dl className="grid gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 sm:grid-cols-2 text-sm">
                <div className="flex items-center gap-2.5">
                  <Hash className="h-4 w-4 text-brand-blue shrink-0" aria-hidden="true" />
                  <div>
                    <dt className="text-xs text-slate-500">Kode Katalog</dt>
                    <dd className="font-bold text-slate-900">{book.code}</dd>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <Building2 className="h-4 w-4 text-brand-blue shrink-0" aria-hidden="true" />
                  <div>
                    <dt className="text-xs text-slate-500">Penerbit</dt>
                    <dd className="font-bold text-slate-900">
                      {book.publisher || "Tidak tercantum"}
                    </dd>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <Calendar className="h-4 w-4 text-brand-blue shrink-0" aria-hidden="true" />
                  <div>
                    <dt className="text-xs text-slate-500">Tahun Terbit</dt>
                    <dd className="font-bold text-slate-900">
                      {book.publishYear ?? "Tidak tercantum"}
                    </dd>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <Globe className="h-4 w-4 text-brand-blue shrink-0" aria-hidden="true" />
                  <div>
                    <dt className="text-xs text-slate-500">Bahasa</dt>
                    <dd className="font-bold text-slate-900">{book.language}</dd>
                  </div>
                </div>
                {book.isbn && (
                  <div className="flex items-center gap-2.5 sm:col-span-2">
                    <BookOpen className="h-4 w-4 text-brand-blue shrink-0" aria-hidden="true" />
                    <div>
                      <dt className="text-xs text-slate-500">ISBN</dt>
                      <dd className="font-bold text-slate-900">{book.isbn}</dd>
                    </div>
                  </div>
                )}
              </dl>

              {/* Ketersediaan Per Rak (tanpa kode unit internal & tanpa identitas peminjam) */}
              <div>
                <h2 className="text-base font-extrabold text-slate-900">
                  Ketersediaan &amp; Lokasi Rak
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Total tercatat {book.totalActiveCount} eksemplar aktif,{" "}
                  <span className="font-bold text-brand-green">
                    {book.availableCount} eksemplar tersedia
                  </span>{" "}
                  untuk dipinjam.
                </p>

                {book.shelves.length > 0 ? (
                  <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200">
                    <table className="w-full min-w-[420px] text-left text-sm">
                      <thead className="bg-brand-blue-soft/70 text-xs font-bold uppercase text-brand-blue">
                        <tr>
                          <th className="px-4 py-3">Kode &amp; Nama Rak</th>
                          <th className="px-4 py-3">Lokasi</th>
                          <th className="px-4 py-3 text-right">Tersedia</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 bg-white">
                        {book.shelves.map((shelf) => (
                          <tr key={shelf.shelfId}>
                            <td className="px-4 py-3 font-bold text-slate-900">
                              <span className="inline-flex items-center gap-1.5">
                                <MapPin
                                  className="h-4 w-4 text-brand-blue shrink-0"
                                  aria-hidden="true"
                                />
                                {shelf.shelfLabel}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-slate-600">
                              {shelf.locationNote || "-"}
                            </td>
                            <td className="px-4 py-3 text-right font-bold">
                              <span
                                className={
                                  shelf.availableCount > 0
                                    ? "text-brand-green"
                                    : "text-slate-500"
                                }
                              >
                                {shelf.availableCount} dari {shelf.totalActiveCount}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="mt-3 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
                    Lokasi rak belum tersedia. Silakan hubungi pustakawan.
                  </p>
                )}
              </div>

              {/* Sinopsis */}
              {book.synopsis && (
                <div>
                  <h2 className="text-base font-extrabold text-slate-900">
                    Sinopsis
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-700 whitespace-pre-line sm:text-base">
                    {book.synopsis}
                  </p>
                </div>
              )}

              {/* Daftar Isi Opsional */}
              {book.tableOfContents && (
                <div>
                  <h2 className="text-base font-extrabold text-slate-900">
                    Daftar Isi
                  </h2>
                  <div className="mt-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-700 whitespace-pre-line">
                    {book.tableOfContents}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
