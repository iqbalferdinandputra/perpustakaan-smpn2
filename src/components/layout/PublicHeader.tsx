"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useState } from "react";

const NAV_ITEMS = [
  { href: "/", label: "Beranda" },
  { href: "/katalog", label: "Katalog Buku" },
  { href: "/profil", label: "Profil" },
  { href: "/tata-tertib", label: "Tata Tertib" },
];

export function PublicHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="sticky top-0 z-40 bg-white shadow-sm">
      {/* Garis kuning tipis identitas di atas */}
      <div className="h-1 w-full bg-brand-yellow" aria-hidden="true" />

      <div className="container-school">
        <div className="flex min-h-[76px] items-center justify-between gap-4 py-2.5 md:min-h-[88px]">
          {/* Blok Identitas Sekolah (mengikuti referensi header.webp tanpa logo kedua) */}
          <Link
            href="/"
            className="group flex items-center gap-3 sm:gap-4 rounded-lg py-1 pr-2 transition-opacity hover:opacity-95"
          >
            <div className="flex flex-col items-center shrink-0">
              <img
                src="/brand/logo-smpn2-pagar-alam.webp"
                alt="Lambang SMP Negeri 2 Pagar Alam"
                className="h-11 w-auto md:h-14 object-contain"
              />
              <span className="mt-1 hidden text-[10px] font-bold tracking-tight text-brand-blue md:block">
                SMP Negeri 2 Pagar Alam
              </span>
            </div>

            <div
              className="h-10 w-px bg-slate-200 md:h-12 shrink-0"
              aria-hidden="true"
            />

            <div className="flex flex-col leading-tight">
              <span className="text-sm font-extrabold tracking-tight text-brand-blue sm:text-base md:text-lg">
                Perpustakaan Digital
              </span>
              <span className="text-xs font-semibold text-slate-700 sm:text-sm">
                SMP Negeri 2 Pagar Alam
              </span>
            </div>
          </Link>

          {/* Navigasi Desktop (tanpa tombol login) */}
          <nav aria-label="Navigasi utama" className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${
                    active
                      ? "bg-brand-blue-soft text-brand-blue"
                      : "text-slate-700 hover:bg-slate-100 hover:text-brand-blue"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Tombol Menu HP */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="navigasi-mobile"
            aria-label={mobileOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-brand-blue hover:bg-brand-blue-soft md:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Panel Navigasi HP */}
        {mobileOpen && (
          <nav
            id="navigasi-mobile"
            aria-label="Navigasi seluler"
            className="border-t border-slate-100 py-3 md:hidden"
          >
            <ul className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => {
                const active = isActive(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={`block rounded-lg px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                        active
                          ? "bg-brand-blue text-white"
                          : "text-slate-700 hover:bg-brand-blue-soft hover:text-brand-blue"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        )}
      </div>

      {/* Garis biru identitas di bawah */}
      <div className="h-1 w-full bg-brand-blue" aria-hidden="true" />
    </header>
  );
}
