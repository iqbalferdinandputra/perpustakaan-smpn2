import Link from "next/link";
import { Mail, MapPin, Phone, ShieldCheck } from "lucide-react";

interface PublicFooterProps {
  address?: string | null;
  phone?: string | null;
  email?: string | null;
}

export function PublicFooter({ address, phone, email }: PublicFooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-auto bg-brand-blue text-white">
      <div className="h-1 w-full bg-brand-yellow" aria-hidden="true" />

      <div className="container-school py-10">
        <div className="grid gap-8 md:grid-cols-12">
          {/* Identitas Sekolah */}
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-white p-1.5 shrink-0">
                <img
                  src="/brand/logo-smpn2-pagar-alam.webp"
                  alt="Lambang SMP Negeri 2 Pagar Alam"
                  className="h-10 w-auto object-contain"
                />
              </div>
              <div>
                <p className="text-base font-bold leading-snug text-white">
                  Perpustakaan Digital SMP Negeri 2 Pagar Alam
                </p>
                <p className="text-xs text-blue-100">
                  Layanan Katalog &amp; Informasi Koleksi Sekolah
                </p>
              </div>
            </div>

            {(address || phone || email) && (
              <ul className="space-y-1.5 pt-2 text-sm text-blue-100">
                {address && (
                  <li className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-yellow" aria-hidden="true" />
                    <span>{address}</span>
                  </li>
                )}
                {phone && (
                  <li className="flex items-center gap-2">
                    <Phone className="h-4 w-4 shrink-0 text-brand-yellow" aria-hidden="true" />
                    <span>{phone}</span>
                  </li>
                )}
                {email && (
                  <li className="flex items-center gap-2">
                    <Mail className="h-4 w-4 shrink-0 text-brand-yellow" aria-hidden="true" />
                    <span>{email}</span>
                  </li>
                )}
              </ul>
            )}
          </div>

          {/* Tautan Pengunjung */}
          <div className="md:col-span-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-brand-yellow">
              Layanan Pengunjung
            </h2>
            <ul className="mt-3 grid grid-cols-2 gap-2 text-sm text-blue-100">
              <li>
                <Link href="/" className="hover:text-white hover:underline">
                  Beranda
                </Link>
              </li>
              <li>
                <Link href="/katalog" className="hover:text-white hover:underline">
                  Katalog Buku
                </Link>
              </li>
              <li>
                <Link href="/profil" className="hover:text-white hover:underline">
                  Profil Perpustakaan
                </Link>
              </li>
              <li>
                <Link href="/tata-tertib" className="hover:text-white hover:underline">
                  Tata Tertib
                </Link>
              </li>
            </ul>
          </div>

          {/* Akses Pustakawan (Hanya di footer sesuai PRD) */}
          <div className="md:col-span-3">
            <h2 className="text-sm font-bold uppercase tracking-wider text-brand-yellow">
              Petugas Perpustakaan
            </h2>
            <p className="mt-3 text-xs leading-relaxed text-blue-100">
              Pencatatan peminjaman, pengembalian, dan pengelolaan koleksi dilakukan oleh pustakawan di meja layanan.
            </p>
            <Link
              href="/admin/login"
              className="mt-4 inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-brand-blue"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Portal Pustakawan
            </Link>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-white/15 pt-5 text-xs text-blue-100 sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {currentYear} SMP Negeri 2 Pagar Alam. Seluruh hak cipta dilindungi.
          </p>
          <p className="text-blue-200">
            GovTech untuk Perpustakaan SMP Negeri 2 Pagar Alam
          </p>
        </div>
      </div>
    </footer>
  );
}
