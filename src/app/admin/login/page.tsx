import { login } from "../auth";
import { staff } from "@/lib/staff";
import { redirect } from "next/navigation";
import Link from "next/link";
export default async function Login({
  searchParams,
}: {
  searchParams: Promise<{ e?: string }>;
}) {
  if (await staff()) redirect("/admin/dashboard");
  const { e } = await searchParams;
  return (
    <div className="entry">
      <main>
        <div className="welcome">
          <img
            src="/brand/logo-smpn2-pagar-alam.webp"
            width="68"
            alt="Lambang sekolah"
          />
          <h1>Perpustakaan Digital</h1>
          <strong>SMP Negeri 2 Pagar Alam</strong>
        </div>
        <section>
          <h2>Portal Pustakawan</h2>
          <p>Masuk untuk mengelola koleksi dan layanan peminjaman.</p>
          <form action={login}>
            <label>
              Username atau email
              <input name="identity" autoComplete="username" required />
            </label>
            <label>
              Kata sandi
              <input
                type="password"
                name="password"
                autoComplete="current-password"
                required
              />
            </label>
            {e && (
              <p role="alert" className="bad">
                {e === "wait"
                  ? "Coba lagi dalam 5 menit."
                  : "Akun atau kata sandi tidak sesuai."}
              </p>
            )}
            <button>Masuk</button>
          </form>
          <Link href="/">← Kembali ke Beranda</Link>
        </section>
      </main>
    </div>
  );
}
