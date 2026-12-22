import type { Metadata } from "next";
import "@fontsource/plus-jakarta-sans/400.css";
import "@fontsource/plus-jakarta-sans/500.css";
import "@fontsource/plus-jakarta-sans/600.css";
import "@fontsource/plus-jakarta-sans/700.css";
import "@fontsource/plus-jakarta-sans/800.css";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Perpustakaan Digital SMP Negeri 2 Pagar Alam",
    template: "%s | Perpustakaan Digital SMP Negeri 2 Pagar Alam",
  },
  description:
    "Katalog buku, informasi ketersediaan eksemplar, lokasi rak, profil, dan tata tertib layanan Perpustakaan Digital SMP Negeri 2 Pagar Alam.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="min-h-screen font-sans text-base text-slate-800 bg-white flex flex-col">
        {children}
      </body>
    </html>
  );
}
