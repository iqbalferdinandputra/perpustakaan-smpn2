import type { Metadata } from "next";
import Link from "next/link";
import { BookCheck, Clock, FileCheck2, Info, ShieldAlert } from "lucide-react";
import { getPublicLibraryInfo } from "@/lib/catalog";
import { formatRupiah } from "@/lib/policy";

export const metadata: Metadata = {
  title: "Tata Tertib & Cara Meminjam",
  description:
    "Syarat keanggotaan, alur peminjaman dan pengembalian buku, kuota, durasi, serta tata tertib Perpustakaan SMP Negeri 2 Pagar Alam.",
};

export const dynamic = "force-dynamic";

export default async function TataTertibPage() {
  const { settings } = await getPublicLibraryInfo();

  return (
    <div className="bg-brand-blue-tint/50 py-10 sm:py-14">
      <div className="container-school space-y-8">
        {/* Header */}
        <section className="rounded-2xl border border-brand-blue/15 bg-white p-6 shadow-card sm:p-8">
          <p className="text-xs font-bold uppercase tracking-wider text-brand-blue">
            Panduan Layanan Sekolah
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            Tata Tertib &amp; Ketentuan Peminjaman
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base">
            Ketentuan di bawah ini berlaku di Perpustakaan SMP Negeri 2 Pagar Alam dan terhubung langsung dengan aturan pencatatan transaksi pustakawan.
          </p>
        </section>

        {/* Kuota & Durasi Aktif dari Database */}
        {settings ? (
          <section className="grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-brand-blue/15 bg-white p-6 shadow-card">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-brand-blue">
                  Ketentuan Peminjaman Siswa
                </h2>
                <span className="rounded-full bg-brand-blue-soft px-3 py-1 text-xs font-bold text-brand-blue">
                  Anggota Siswa
                </span>
              </div>
              <dl className="mt-4 grid grid-cols-2 gap-4">
                <div className="rounded-xl bg-brand-blue-tint p-4">
                  <dt className="text-xs font-semibold text-slate-600">
                    Maksimal Pinjaman Aktif
                  </dt>
                  <dd className="mt-1 text-2xl font-extrabold text-brand-blue">
                    {settings.studentMaxBooks} buku
                  </dd>
                </div>
                <div className="rounded-xl bg-brand-blue-tint p-4">
                  <dt className="text-xs font-semibold text-slate-600">
                    Durasi Peminjaman
                  </dt>
                  <dd className="mt-1 text-2xl font-extrabold text-brand-blue">
                    {settings.studentLoanDays} hari
                  </dd>
                </div>
              </dl>
            </div>

            <div className="rounded-2xl border border-brand-blue/15 bg-white p-6 shadow-card">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-brand-blue">
                  Ketentuan Peminjaman Guru
                </h2>
                <span className="rounded-full bg-brand-yellow-soft px-3 py-1 text-xs font-bold text-slate-900">
                  Anggota Guru
                </span>
              </div>
              <dl className="mt-4 grid grid-cols-2 gap-4">
                <div className="rounded-xl bg-brand-blue-tint p-4">
                  <dt className="text-xs font-semibold text-slate-600">
                    Maksimal Pinjaman Aktif
                  </dt>
                  <dd className="mt-1 text-2xl font-extrabold text-brand-blue">
                    {settings.teacherMaxBooks} buku
                  </dd>
                </div>
                <div className="rounded-xl bg-brand-blue-tint p-4">
                  <dt className="text-xs font-semibold text-slate-600">
                    Durasi Peminjaman
                  </dt>
                  <dd className="mt-1 text-2xl font-extrabold text-brand-blue">
                    {settings.teacherLoanDays} hari
                  </dd>
                </div>
              </dl>
            </div>
          </section>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600 shadow-card">
            Silakan hubungi pustakawan untuk informasi kuota dan durasi peminjaman.
          </div>
        )}

        {/* Alur Cara Meminjam & Mengembalikan */}
        <section
          id="peminjaman"
          className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-card sm:p-8"
        >
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-blue text-white">
              <BookCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="text-xl font-extrabold text-slate-900">
              Cara Meminjam &amp; Mengembalikan Buku
            </h2>
          </div>

          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-brand-blue-tint/60 p-5">
              <h3 className="text-base font-bold text-brand-blue">
                Alur Peminjaman di Meja Layanan
              </h3>
              <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-slate-700">
                <li>
                  Cari judul buku di <Link href="/katalog" className="font-bold text-brand-blue underline">Katalog Buku</Link> untuk memastikan ketersediaan dan lokasi rak.
                </li>
                <li>
                  Ambil buku fisik dari rak yang tertera dan bawa ke meja layanan pustakawan.
                </li>
                <li>
                  Tunjukkan kartu anggota atau sebutkan NIS (siswa) / NIP (guru) kepada pustakawan.
                </li>
                <li>
                  Pustakawan mencatat kode eksemplar fisik dan menginformasikan tanggal jatuh tempo pengembalian.
                </li>
              </ol>
            </div>

            <div className="rounded-xl border border-slate-200 bg-brand-green-soft/40 p-5">
              <h3 className="text-base font-bold text-brand-green">
                Alur Pengembalian Buku
              </h3>
              <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-slate-700">
                <li>
                  Serahkan buku yang dipinjam langsung kepada pustakawan sebelum atau pada tanggal jatuh tempo.
                </li>
                <li>
                  Jika meminjam lebih dari satu buku, pengembalian dapat dilakukan sebagian sesuai buku yang dibawa.
                </li>
                <li>
                  Pustakawan memeriksa kondisi fisik buku (baik atau terdapat kerusakan) sebelum menutup pinjaman.
                </li>
                <li>
                  Apabila buku hilang, segera laporkan ke pustakawan untuk penyelesaian administrasi sekolah.
                </li>
              </ol>
            </div>
          </div>

          {settings && (
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-brand-blue" aria-hidden="true" />
                <div>
                  <p className="font-bold text-slate-900">Perpanjangan Pinjaman</p>
                  <p className="mt-0.5 text-slate-600">
                    {settings.renewalEnabled
                      ? `Aktif: maksimal ${settings.renewalMaxCount} kali perpanjangan (+${settings.renewalExtraDays} hari) melalui pustakawan.`
                      : "Saat ini perpanjangan pinjaman belum diaktifkan. Silakan kembalikan buku tepat waktu atau hubungi pustakawan."}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
                <Info className="mt-0.5 h-5 w-5 shrink-0 text-brand-blue" aria-hidden="true" />
                <div>
                  <p className="font-bold text-slate-900">Ketentuan Keterlambatan / Denda</p>
                  <p className="mt-0.5 text-slate-600">
                    {settings.fineEnabled
                      ? `Denda administratif berlaku sebesar ${formatRupiah(settings.fineDailyAmount)} per buku per hari keterlambatan.`
                      : "Denda harian saat ini tidak diaktifkan. Anggota tetap wajib menjaga ketepatan waktu pengembalian."}
                  </p>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Tata Tertib Sekolah */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card sm:p-8">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-blue-soft text-brand-blue">
              <FileCheck2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="text-xl font-extrabold text-slate-900">
              Peraturan Ruang Baca &amp; Koleksi
            </h2>
          </div>

          {settings?.rulesMarkdown ? (
            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-5 text-sm leading-relaxed text-slate-700 whitespace-pre-line sm:text-base">
              {settings.rulesMarkdown}
            </div>
          ) : (
            <div className="mt-4 flex items-center gap-2 rounded-xl bg-slate-50 p-5 text-sm text-slate-600">
              <ShieldAlert className="h-4 w-4 text-brand-blue" aria-hidden="true" />
              Silakan hubungi pustakawan untuk tata tertib lengkap.
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
