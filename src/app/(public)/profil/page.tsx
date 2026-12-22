import type { Metadata } from "next";
import Link from "next/link";
import { existsSync } from "node:fs";
import path from "node:path";
import {
  ArrowRight,
  Building,
  CalendarClock,
  Mail,
  MapPin,
  Megaphone,
  Phone,
} from "lucide-react";
import { getPublicLibraryInfo } from "@/lib/catalog";
import { formatTanggalWIB, parseOpeningHours } from "@/lib/policy";

export const metadata: Metadata = {
  title: "Profil Perpustakaan",
  description:
    "Profil resmi, gedung perpustakaan, lokasi, kontak layanan, jam operasional, dan pengumuman aktif Perpustakaan Digital SMP Negeri 2 Pagar Alam.",
};

export const dynamic = "force-dynamic";

export default async function ProfilPage() {
  const { settings, announcements } = await getPublicLibraryInfo();
  const openingHours = parseOpeningHours(settings?.openingHoursJson);

  const isDevPreview = process.env.NODE_ENV === "development";
  const hasReadingRoomPreview =
    isDevPreview &&
    existsSync(
      path.resolve(process.cwd(), "revisi-tahap-3", "foto", "ruang-baca.webp")
    );

  return (
    <div className="bg-brand-blue-tint/50 py-10 sm:py-14">
      <div className="container-school space-y-8">
        {/* Pengantar Profil + Foto Gedung 4:3 */}
        <section className="rounded-2xl border border-brand-blue/15 bg-white p-6 shadow-card sm:p-8">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-brand-blue-tint p-2.5 border border-brand-blue/10">
                  <img
                    src="/brand/logo-smpn2-pagar-alam.webp"
                    alt="Lambang SMP Negeri 2 Pagar Alam"
                    className="h-full w-auto object-contain"
                  />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-brand-blue">
                    Profil Resmi
                  </p>
                  <h1 className="mt-0.5 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                    Perpustakaan Digital SMP Negeri 2 Pagar Alam
                  </h1>
                </div>
              </div>

              <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
                {settings?.profileDescription ||
                  "Silakan hubungi pustakawan untuk informasi profil lengkap."}
              </p>

              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  href="/katalog"
                  className="inline-flex items-center gap-2 rounded-xl bg-brand-blue px-4 py-2.5 text-sm font-bold text-white hover:bg-brand-blue-dark"
                >
                  Lihat Katalog Buku
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/tata-tertib#peminjaman"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-brand-blue hover:bg-brand-blue-soft"
                >
                  Panduan Peminjaman
                </Link>
              </div>
            </div>

            <figure className="lg:col-span-5">
              <div className="aspect-[4/3] w-full overflow-hidden rounded-2xl border border-slate-200 bg-brand-blue-tint shadow-sm">
                <img
                  src="/images/perpustakaan/gedung.webp"
                  alt="Gedung perpustakaan berwarna biru putih dengan mural di dinding samping"
                  className="h-full w-full object-cover"
                />
              </div>
              <figcaption className="mt-2.5 text-center text-xs font-semibold text-slate-600">
                Gedung Perpustakaan SMP Negeri 2 Pagar Alam
              </figcaption>
            </figure>
          </div>
        </section>

        {/* Suasana Ruang Baca (khusus pratinjau lokal development, tidak dikirim di produksi) */}
        {hasReadingRoomPreview && (
          <section className="rounded-2xl border border-brand-blue/15 bg-white p-6 shadow-card sm:p-8">
            <div className="grid items-center gap-8 lg:grid-cols-12">
              <figure className="lg:col-span-5">
                <div className="aspect-[4/3] w-full overflow-hidden rounded-2xl border border-slate-200 bg-brand-blue-tint shadow-sm">
                  <img
                    src="/api/dev-preview/ruang-baca"
                    alt="Siswa belajar bersama di meja ruang baca perpustakaan"
                    className="h-full w-full object-cover"
                  />
                </div>
              </figure>

              <div className="lg:col-span-7 space-y-4">
                <div className="inline-flex items-center gap-2 rounded-full bg-brand-yellow-soft px-3 py-1 text-xs font-bold text-slate-900 border border-brand-yellow/50">
                  Pratinjau Lokal Development
                </div>
                <h2 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
                  Suasana Ruang Baca
                </h2>
                <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
                  Di ruang baca, siswa dapat membaca buku dan belajar bersama. Untuk meminjam buku, datanglah ke meja pustakawan.
                </p>
                <div className="pt-1">
                  <Link
                    href="/tata-tertib#peminjaman"
                    className="inline-flex items-center gap-2 rounded-xl bg-brand-blue px-4 py-2.5 text-sm font-bold text-white hover:bg-brand-blue-dark"
                  >
                    Lihat Panduan Peminjaman
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </section>
        )}

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Kontak & Alamat */}
          <section className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-card sm:p-7">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-blue-soft text-brand-blue">
                  <Building className="h-5 w-5" aria-hidden="true" />
                </div>
                <h2 className="text-xl font-extrabold text-slate-900">
                  Lokasi &amp; Kontak Layanan
                </h2>
              </div>
              <span className="rounded-md bg-brand-yellow-soft px-2.5 py-0.5 text-[11px] font-bold text-slate-800 border border-brand-yellow/50">
                Data Uji
              </span>
            </div>

            <dl className="mt-5 space-y-4 text-sm">
              <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-4">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-brand-blue" aria-hidden="true" />
                <div>
                  <dt className="text-xs font-bold uppercase text-slate-500">Alamat</dt>
                  <dd className="mt-0.5 font-semibold text-slate-900">
                    {settings?.address || "Silakan hubungi pustakawan"}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-4">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-brand-blue" aria-hidden="true" />
                <div>
                  <dt className="text-xs font-bold uppercase text-slate-500">Telepon</dt>
                  <dd className="mt-0.5 font-semibold text-slate-900">
                    {settings?.phone || "Silakan hubungi pustakawan"}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-4">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-brand-blue" aria-hidden="true" />
                <div>
                  <dt className="text-xs font-bold uppercase text-slate-500">Email</dt>
                  <dd className="mt-0.5 font-semibold text-slate-900">
                    {settings?.email || "Silakan hubungi pustakawan"}
                  </dd>
                </div>
              </div>
            </dl>
          </section>

          {/* Jam Operasional */}
          <section className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-card sm:p-7">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-blue-soft text-brand-blue">
                <CalendarClock className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="text-xl font-extrabold text-slate-900">
                Jam Operasional Perpustakaan
              </h2>
            </div>

            {openingHours.length > 0 ? (
              <div className="mt-5 overflow-hidden rounded-xl border border-slate-200">
                <table className="w-full text-left text-sm">
                  <thead className="bg-brand-blue-soft/70 text-xs font-bold uppercase text-brand-blue">
                    <tr>
                      <th className="px-4 py-3">Hari Layanan</th>
                      <th className="px-4 py-3 text-right">Jam Buka</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {openingHours.map((row) => (
                      <tr key={row.day}>
                        <td className="px-4 py-3 font-semibold text-slate-800">
                          {row.day}
                        </td>
                        <td
                          className={`px-4 py-3 text-right font-bold ${
                            row.isOpen ? "text-brand-blue" : "text-brand-red"
                          }`}
                        >
                          {row.hours}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="mt-5 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
                Silakan hubungi pustakawan untuk jadwal jam operasional terbaru.
              </p>
            )}
          </section>
        </div>

        {/* Pengumuman Aktif */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card sm:p-8">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-yellow-soft text-brand-blue">
              <Megaphone className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">
                Pengumuman Aktif
              </h2>
              <p className="text-xs text-slate-500">
                Menampilkan pengumuman yang telah terbit dan masih berlaku.
              </p>
            </div>
          </div>

          {announcements.length > 0 ? (
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {announcements.map((item) => (
                <article
                  key={item.id}
                  className="rounded-xl border border-slate-200 bg-brand-blue-tint/50 p-5"
                >
                  <p className="text-xs font-bold text-brand-blue">
                    Diterbitkan {formatTanggalWIB(item.publishedAt ?? item.createdAt)}
                  </p>
                  <h3 className="mt-1 text-base font-bold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-700 whitespace-pre-line">
                    {item.content}
                  </p>
                </article>
              ))}
            </div>
          ) : (
            <p className="mt-5 rounded-xl bg-slate-50 p-5 text-sm text-slate-600">
              Belum ada pengumuman aktif saat ini.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
