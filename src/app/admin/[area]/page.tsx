import { CopyStatus } from "@prisma/client";
import { requireStaff } from "@/lib/staff";
import { logout, change } from "../auth";
import { save } from "../save";
import { prisma as db } from "@/lib/db";
import {
  dateKey,
  today,
  iso,
  late,
  day,
  dueDate,
  terms,
} from "@/lib/circulation";
import { parseOpeningHours } from "@/lib/policy";
import { Query, kinds, report } from "@/lib/reports";
import { Submit, Print } from "@/components/StaffControls";
import Import from "@/components/Import";
import { randomUUID } from "node:crypto";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  LayoutDashboard,
  BookOpen,
  Users,
  ArrowUpRight,
  ArrowDownLeft,
  Clock,
  Settings,
  Library,
  FileText,
  ClipboardCheck,
  LogOut,
  Landmark,
  Bell,
  ArrowRight,
} from "lucide-react";
import type { ReactNode } from "react";
export const dynamic = "force-dynamic";
const menu = [
  ["dashboard", "Dashboard", LayoutDashboard],
  ["buku", "Data Buku", BookOpen],
  ["rak", "Kategori & Rak", Library],
  ["anggota", "Data Anggota", Users],
  ["peminjaman", "Peminjaman", ArrowUpRight],
  ["pengembalian", "Pengembalian", ArrowDownLeft],
  ["keterlambatan", "Keterlambatan", Clock],
  ["kondisi", "Kondisi Buku", ClipboardCheck],
  ["laporan", "Laporan", FileText],
  ["profil", "Profil & Informasi", Landmark],
  ["pengaturan", "Pengaturan", Settings],
] as const;
function input(
  label: string,
  name: string,
  v: string | number | null = "",
  type = "text",
  required = true,
) {
  return (
    <label key={name}>
      {label}
      <input
        type={type}
        name={name}
        defaultValue={v ?? ""}
        required={required}
      />
    </label>
  );
}
function check(label: string, name: string, on = false) {
  return (
    <label>
      <input type="checkbox" name={name} defaultChecked={on} />
      {label}
    </label>
  );
}
function area(label: string, name: string, v: string | null = "") {
  return (
    <label>
      {label}
      <textarea name={name} defaultValue={v || ""} />
    </label>
  );
}
function select(
  label: string,
  name: string,
  options: (string | string[])[],
  v?: string,
) {
  return (
    <label>
      {label}
      <select name={name} defaultValue={v}>
        {options.map((x) =>
          typeof x === "string" ? (
            <option key={x}>{x}</option>
          ) : (
            <option key={x[0]} value={x[0]}>
              {x[1]}
            </option>
          ),
        )}
      </select>
    </label>
  );
}
function table(head: string[], rows: ReactNode[][]) {
  return (
    <div className="scroll">
      <table>
        <thead>
          <tr>
            {head.map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (
                <td key={j}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && <p>Belum ada data yang cocok.</p>}
    </div>
  );
}
function form(
  section: string,
  op: string,
  id: string,
  children: ReactNode,
  text = "Simpan",
  danger = false,
) {
  return (
    <form action={save}>
      <input type="hidden" name="section" value={section} />
      <input type="hidden" name="op" value={op} />
      <input type="hidden" name="id" value={id} />
      {children}
      <Submit text={text} danger={danger} />
    </form>
  );
}
const link = (url: string, label: string) => (
  <Link href={"/admin/" + url}>{label}</Link>
);
function search(hint: string, q: Query, extra?: ReactNode) {
  return (
    <form className="line noprint">
      <input aria-label={hint} name="q" placeholder={hint} defaultValue={q.q} />
      {extra}
      <button>Cari</button>
      <a href="?q=">Reset</a>
    </form>
  );
}
function pages(q: Query, total: number) {
  const page = pageNum(q);
  return total > 25 ? (
    <div className="line">
      <small>
        {total} hasil • Halaman {page}
      </small>
      {[page - 1, page + 1]
        .filter((n) => n > 0 && (n - 1) * 25 < total)
        .map((n) => (
          <Link
            key={n}
            href={"?" + new URLSearchParams({ ...q, page: String(n) })}
          >
            {n < page ? "← Sebelumnya" : "Berikutnya →"}
          </Link>
        ))}
    </div>
  ) : null;
}
const pageNum = (q: Query) => Math.max(1, parseInt(q.page) || 1);
const paging = (q: Query) => ({ skip: (pageNum(q) - 1) * 25, take: 25 });
const stock = ["TERSEDIA", "DIPINJAM", "RUSAK", "HILANG", "PERBAIKAN"];
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ area: string }>;
  searchParams: Promise<Query>;
}) {
  const a = await requireStaff(),
    s = (await params).area,
    q = await searchParams;
  const current = menu.find((m) => m[0] === s);
  if (!current) notFound();
  const overdue = await db.loanItem.count({
    where: { closedAt: null, dueOn: { lt: today() } },
  });
  return (
    <div className="shell">
      <aside>
        <Link href="/" className="logo">
          <img src="/brand/logo-smpn2-pagar-alam.webp" width="38" alt="" />
          Perpustakaan Digital
        </Link>
        <nav>
          {menu.map(([key, label, Icon]) => (
            <Link
              prefetch={false}
              className={key === s ? "selected" : ""}
              href={"/admin/" + key}
              key={key}
            >
              <Icon size={17} />
              {label}
            </Link>
          ))}
        </nav>
        <form action={logout}>
          <button className="soft">
            <LogOut size={15} />
            Keluar
          </button>
        </form>
      </aside>
      <main>
        <header className="line between">
          <form className="line" action="/admin/buku">
            <input
              name="q"
              placeholder="Cari buku di koleksi…"
              aria-label="Cari buku"
            />
          </form>
          <div className="line">
            <Link href="/admin/keterlambatan" className="line">
              <Bell size={18} />
              {overdue}
            </Link>
            <Link href="/admin/pengaturan">
              {a.fullName}
              <small>Pustakawan</small>
            </Link>
          </div>
        </header>
        <div className="body">
          <div className="line between">
            <div>
              <small>SMP NEGERI 2 PAGAR ALAM</small>
              <h1>{current[1]}</h1>
            </div>
            <div className="line noprint">
              {s === "dashboard" && (
                <>
                  <Link className="cta" href="/admin/peminjaman">
                    + Catat Peminjaman
                  </Link>
                  {link("pengembalian", "Proses Pengembalian")}
                </>
              )}
              <small>
                {new Date().toLocaleDateString("id-ID", {
                  dateStyle: "long",
                  timeZone: "Asia/Jakarta",
                })}
              </small>
            </div>
          </div>
          {q.error && (
            <p className="bad" role="alert">
              {q.error}
            </p>
          )}
          {q.ok && (
            <p className="good" role="status">
              {q.ok}
            </p>
          )}
          {s === "dashboard" ? (
            <Dashboard overdue={overdue} q={q} />
          ) : s === "anggota" ? (
            <Members q={q} />
          ) : ["rak", "buku", "kondisi"].includes(s) ? (
            <Books s={s} q={q} />
          ) : s === "laporan" ? (
            <Reports q={q} name={a.fullName} />
          ) : s === "pengaturan" || s === "profil" ? (
            <SettingsPanel s={s} />
          ) : (
            <Loans q={q} s={s} />
          )}
        </div>
      </main>
    </div>
  );
}
async function Dashboard({ overdue, q }: { overdue: number; q: Query }) {
  const days = q.days === "30" ? 30 : 7,
    from = new Date(+today() - (days - 1) * day - 7 * 3600000);
  const [books, members, units, loans, returns, lateItems, recent] =
    await Promise.all([
      db.book.count({ where: { archivedAt: null } }),
      db.member.count({ where: { archivedAt: null, isActive: true } }),
      db.bookCopy.groupBy({
        by: ["status"],
        where: { archivedAt: null },
        _count: true,
      }),
      db.loan.findMany({
        where: { borrowedAt: { gte: from } },
        select: {
          borrowedAt: true,
          items: { select: { titleSnapshot: true } },
        },
      }),
      db.returnRecord.findMany({
        where: { returnedAt: { gte: from } },
        select: { returnedAt: true },
      }),
      db.loanItem.findMany({
        where: { closedAt: null, dueOn: { lt: today() } },
        orderBy: { dueOn: "asc" },
        take: 5,
        include: { loan: { include: { member: true } } },
      }),
      db.loan.findMany({
        take: 7,
        orderBy: { borrowedAt: "desc" },
        include: { member: true, items: true },
      }),
    ]);
  const count = (s: string) => units.find((u) => u.status === s)?._count || 0;
  const titles = new Map<string, number>();
  for (const l of loans)
    for (const b of l.items)
      titles.set(b.titleSnapshot, (titles.get(b.titleSnapshot) || 0) + 1);
  const series = Array.from({ length: days }, (_, i) => {
    const d = dateKey(new Date(+from + i * day));
    return [
      loans.reduce(
        (a, l) => a + (dateKey(l.borrowedAt) === d ? l.items.length : 0),
        0,
      ),
      returns.filter((x) => dateKey(x.returnedAt) === d).length,
    ];
  });
  const max = Math.max(1, ...series.flat());
  const tiles: [string, number, string, string?][] = [
    ["Judul buku", books, "buku"],
    ["Eksemplar", units.reduce((a, u) => a + u._count, 0), "kondisi"],
    ["Tersedia", count("TERSEDIA"), "kondisi?status=TERSEDIA", "#21824f"],
    ["Sedang dipinjam", count("DIPINJAM"), "pengembalian"],
    ["Anggota aktif", members, "anggota?active=ya"],
    [
      "Transaksi hari ini",
      loans.filter((l) => dateKey(l.borrowedAt) === dateKey()).length,
      "laporan?type=Peminjaman&from=" + dateKey(),
    ],
    ["Terlambat", overdue, "keterlambatan", "#b9353e"],
    [
      "Rusak dan hilang",
      count("RUSAK") + count("HILANG"),
      "kondisi?status=masalah",
      "#a65b10",
    ],
  ];
  return (
    <>
      <div className="tiles">
        {tiles.map(([name, n, url, color]) => (
          <Link className="tile" key={name} href={"/admin/" + url}>
            <span className="line between">
              {name}
              <ArrowRight size={14} />
            </span>
            <b style={{ color }}>{n}</b>
          </Link>
        ))}
      </div>
      <div className="pair">
        <section>
          <div className="line between">
            <h2>Sirkulasi buku</h2>
            <Link href={days === 7 ? "?days=30" : "?days=7"}>
              Lihat {days === 7 ? 30 : 7} hari
            </Link>
          </div>
          <small>
            {days} hari terakhir · Unit per hari · Puncak {max}
          </small>
          <svg
            viewBox="0 0 420 168"
            width="100%"
            role="img"
            aria-label="Pergerakan unit dipinjam dan dikembalikan"
          >
            {[0, 1, 2, 3, 4].map((i) => (
              <path
                key={i}
                d={"M8 " + (10 + i * 32) + " h404"}
                stroke="#e3eaf3"
              />
            ))}
            {["#1c54ac", "#25834c"].map((color, j) => (
              <polyline
                key={j}
                points={series
                  .map(
                    (v, i) =>
                      8 +
                      (i * 404) / (days - 1) +
                      "," +
                      (138 - (v[j] * 128) / max),
                  )
                  .join(" ")}
                stroke={color}
                fill="none"
                strokeWidth="3"
                strokeLinejoin="round"
              />
            ))}
            <text x={8} y={159} fontSize={11}>
              {dateKey(from)}
            </text>
            <text x={358} y={159} fontSize={11}>
              Hari ini
            </text>
          </svg>
          <div className="line">
            <b style={{ color: "#1c54ac" }}>
              ● Dipinjam {series.reduce((a, v) => a + v[0], 0)}
            </b>
            <b style={{ color: "#25834c" }}>● Kembali {returns.length}</b>
          </div>
        </section>
        <section>
          <h2>Perlu dikembalikan</h2>
          {table(
            ["Anggota", "Unit", "Terlambat"],
            lateItems.map((i) => [
              i.loan.member.name,
              i.copyCodeSnapshot,
              link(
                "pengembalian?q=" + encodeURIComponent(i.copyCodeSnapshot),
                late(i.dueOn) + " hari",
              ),
            ]),
          )}
        </section>
      </div>
      <div className="pair">
        <section>
          <h2>Transaksi terbaru</h2>
          {table(
            ["Tanggal", "Anggota", "Unit"],
            recent.map((l) => [
              dateKey(l.borrowedAt),
              link(
                "pengembalian?q=" + encodeURIComponent(l.loanNumber),
                l.member.name,
              ),
              l.items.length,
            ]),
          )}
        </section>
        <section>
          <h2>Buku populer · {days} hari</h2>
          {table(
            ["Judul", "Unit"],
            [...titles].sort((a, b) => b[1] - a[1]).slice(0, 6),
          )}
        </section>
      </div>
    </>
  );
}
async function Members({ q }: { q: Query }) {
  const contains = q.q || "";
  const where = {
    archivedAt: null,
    OR: [{ name: { contains } }, { identityNumber: { contains } }],
    className: q.group || undefined,
    isActive: q.active ? q.active === "ya" : undefined,
    memberType:
      q.type === "GURU"
        ? ("GURU" as const)
        : q.type === "SISWA"
          ? ("SISWA" as const)
          : undefined,
  };
  const list = await db.member.findMany({
    where,
    ...paging(q),
    orderBy: { name: "asc" },
  });
  const x = q.edit
    ? await db.member.findUnique({
        where: { id: q.edit },
        include: {
          loans: { include: { items: true }, orderBy: { borrowedAt: "desc" } },
        },
      })
    : null;
  return (
    <>
      <section>
        <details open={!!x}>
          <summary>
            {x ? "Edit anggota • " + x.name : "+ Tambah anggota"}
          </summary>
          {form(
            "anggota",
            "member",
            x?.id || "",
            <div className="fields">
              {select("Jenis", "type", ["SISWA", "GURU"], x?.memberType)}
              {input("NIS / NIP / Nomor anggota", "number", x?.identityNumber)}
              {input("Nama lengkap", "name", x?.name)}
              {input("Kelas siswa", "class", x?.className, "text", false)}
              {input(
                "Jabatan guru",
                "position",
                x?.positionTitle,
                "text",
                false,
              )}
              {check("Aktif", "active", x?.isActive ?? true)}
            </div>,
          )}
          {x && (
            <>
              <h2>Riwayat peminjaman</h2>
              {table(
                ["Tanggal", "Judul", "Status"],
                x.loans.flatMap((l) =>
                  l.items.map((i) => [
                    dateKey(l.borrowedAt),
                    i.titleSnapshot,
                    i.closeOutcome || "Dipinjam",
                  ]),
                ),
              )}
              {form(
                "anggota",
                "archiveMember",
                x.id,
                null,
                "Arsipkan anggota",
                true,
              )}
            </>
          )}
        </details>
      </section>
      <section>
        {search(
          "Nama atau nomor",
          q,
          <>
            {input("Kelas", "group", q.group, "text", false)}
            {select("Jenis", "type", [["", "Semua"], "SISWA", "GURU"], q.type)}
            {select(
              "Keanggotaan",
              "active",
              [
                ["", "Semua"],
                ["ya", "Aktif"],
                ["tidak", "Nonaktif"],
              ],
              q.active,
            )}
          </>,
        )}
        {table(
          ["Nama", "Identitas", "Kelas / Jabatan", "Status", "Layanan"],
          list.map((m) => [
            link("anggota?edit=" + m.id, m.name),
            m.identityNumber,
            m.className || m.positionTitle,
            m.isActive ? "Aktif" : "Nonaktif",
            m.isActive ? link("peminjaman?member=" + m.id, "Pinjam") : "–",
          ]),
        )}
        {pages(q, await db.member.count({ where }))}
      </section>
      <Import />
    </>
  );
}
async function Books({ s, q }: { s: string; q: Query }) {
  const [cats, racks] = await Promise.all([
    db.category.findMany({ orderBy: { name: "asc" } }),
    db.shelf.findMany({ orderBy: { code: "asc" } }),
  ]);
  const options = racks.map((r) => [r.id, r.code + " • " + r.label]);
  if (s === "rak")
    return (
      <div className="pair">
        <section>
          <h2>Kategori</h2>
          {form(s, "category", "", input("Nama baru", "name"), "Tambah")}
          {cats.map((c) => (
            <details key={c.id}>
              <summary>{c.name}</summary>
              {form(s, "category", c.id, input("Nama", "name", c.name))}
              {form(s, "delCategory", c.id, null, "Hapus kategori", true)}
            </details>
          ))}
        </section>
        <section>
          <h2>Lokasi rak</h2>
          {form(
            s,
            "shelf",
            "",
            <>
              {input("Kode", "code")}
              {input("Nama", "name")}
            </>,
            "Tambah",
          )}
          {racks.map((r) => (
            <details key={r.id}>
              <summary>
                {r.code} · {r.label}
              </summary>
              {form(
                s,
                "shelf",
                r.id,
                <>
                  {input("Kode", "code", r.code)}
                  {input("Nama", "name", r.label)}
                </>,
              )}
              {form(s, "delShelf", r.id, null, "Hapus rak", true)}
            </details>
          ))}
        </section>
      </div>
    );
  const contains = q.q || "";
  if (s === "kondisi") {
    const where = {
      archivedAt: null,
      OR: [{ copyCode: { contains } }, { book: { title: { contains } } }],
      status:
        q.status === "masalah"
          ? { in: [CopyStatus.RUSAK, CopyStatus.HILANG] }
          : stock.includes(q.status)
            ? (q.status as CopyStatus)
            : undefined,
    };
    const list = await db.bookCopy.findMany({
      where,
      include: {
        book: true,
        shelf: true,
        conditionEvents: { orderBy: { occurredAt: "desc" } },
      },
      ...paging(q),
      orderBy: { copyCode: "asc" },
    });
    return (
      <section>
        {search(
          "Judul / kode unit",
          q,
          select(
            "Status",
            "status",
            [["", "Semua"], ["masalah", "Rusak dan hilang"], ...stock],
            q.status,
          ),
        )}
        {list.map((c) => (
          <details key={c.id}>
            <summary>
              {c.copyCode} · {c.book.title} · {c.shelf.code} · {c.status}
            </summary>
            {c.status === "DIPINJAM"
              ? link(
                  "pengembalian?q=" + encodeURIComponent(c.copyCode),
                  "Proses pengembalian",
                )
              : form(
                  s,
                  "condition",
                  c.id,
                  <>
                    <input type="hidden" name="prev" value={c.status} />
                    <div className="fields">
                      {select(
                        "Kondisi",
                        "status",
                        stock.filter((x) => x !== "DIPINJAM"),
                        c.status,
                      )}
                      {select("Rak", "shelf", options, c.shelfId)}
                      {input("Alasan perubahan", "reason")}
                      {check("Sudah diperiksa dan layak dipinjam", "inspected")}
                    </div>
                  </>,
                )}
            {table(
              ["Tanggal", "Dari", "Ke", "Catatan"],
              c.conditionEvents.map((e) => [
                dateKey(e.occurredAt),
                e.oldStatus,
                e.newStatus,
                e.reason,
              ]),
            )}
          </details>
        ))}
        {pages(q, await db.bookCopy.count({ where }))}
      </section>
    );
  }
  const b = q.edit
    ? await db.book.findUnique({
        where: { id: q.edit },
        include: {
          copies: { where: { archivedAt: null }, include: { shelf: true } },
        },
      })
    : null;
  const where = {
    archivedAt: null,
    categoryId: q.cat || undefined,
    OR: [
      { title: { contains } },
      { code: { contains } },
      { author: { contains } },
      { isbn: { contains } },
    ],
  };
  const books = await db.book.findMany({
    where,
    orderBy: { title: "asc" },
    ...paging(q),
    include: {
      category: true,
      copies: { where: { archivedAt: null }, select: { status: true } },
    },
  });
  const categories = cats.map((c) => [c.id, c.name]);
  return (
    <>
      <section>
        <details open={!!b}>
          <summary>
            {b ? "Edit • " + b.title : "+ Tambah judul dan eksemplar"}
          </summary>
          {!cats.length || !racks.length
            ? link("rak", "Tambahkan kategori dan rak dahulu")
            : form(
                s,
                "book",
                b?.id || "",
                <>
                  <div className="fields">
                    {input("Kode katalog", "code", b?.code)}
                    {input("Judul", "title", b?.title)}
                    {input("Penulis", "author", b?.author)}
                    {input(
                      "Penerbit",
                      "publisher",
                      b?.publisher,
                      "text",
                      false,
                    )}
                    {input("Tahun", "year", b?.publishYear, "number", false)}
                    {input("Bahasa", "language", b?.language || "Indonesia")}
                    {select("Kategori", "category", categories, b?.categoryId)}
                    {input("ISBN", "isbn", b?.isbn, "text", false)}
                    {area("Sinopsis", "synopsis", b?.synopsis)}
                    {area("Daftar isi", "contents", b?.tableOfContents)}
                    <label>
                      Sampul • JPEG, PNG, WebP hingga 4 MB
                      <input
                        type="file"
                        name="cover"
                        accept="image/png,image/webp,image/jpeg"
                      />
                    </label>
                    {check("Gunakan sampul otomatis", "clear")}
                    {check("Koleksi pilihan", "featured", b?.isFeatured)}
                    {input("Jumlah unit tambahan", "qty", b ? 0 : 1, "number")}
                    {select("Rak unit baru", "shelf", options)}
                    {input(
                      "Kode unit dipisah koma • kosongkan agar otomatis",
                      "manual",
                      "",
                      "text",
                      false,
                    )}
                  </div>
                </>,
              )}
          {b && (
            <>
              <h2>Eksemplar saat ini</h2>
              {table(
                ["Kode", "Rak", "Kondisi"],
                b.copies.map((c) => [
                  link(
                    "kondisi?q=" + encodeURIComponent(c.copyCode),
                    c.copyCode,
                  ),
                  c.shelf.code,
                  c.status,
                ]),
              )}
              {form(
                s,
                "archiveBook",
                b.id,
                null,
                "Arsipkan judul dan unit",
                true,
              )}
            </>
          )}
        </details>
      </section>
      <section>
        {search(
          "Judul, kode, ISBN, penulis",
          q,
          select("Kategori", "cat", [["", "Semua"], ...categories], q.cat),
        )}
        {table(
          ["Kode", "Judul • klik untuk edit", "Kategori", "Tersedia / Total"],
          books.map((c) => [
            c.code,
            <div key={c.id}>
              {link("buku?edit=" + c.id, c.title)}
              <small>{c.author}</small>
            </div>,
            c.category.name,
            c.copies.filter((x) => x.status === "TERSEDIA").length +
              " / " +
              c.copies.length,
          ]),
        )}
        {pages(q, await db.book.count({ where }))}
      </section>
    </>
  );
}
async function Loans({ s, q }: { s: string; q: Query }) {
  const contains = q.q || "";
  if (s === "peminjaman") {
    const member = q.member
      ? await db.member.findUnique({ where: { id: q.member } })
      : null;
    if (!member) {
      const list = await db.member.findMany({
        where: {
          archivedAt: null,
          OR: [{ name: { contains } }, { identityNumber: { contains } }],
        },
        take: 25,
        orderBy: { name: "asc" },
      });
      return (
        <section>
          <h2>1 · Pilih anggota</h2>
          {search("Nama, NIS atau NIP", q)}
          {table(
            ["Nomor", "Nama", "Kelas / Jabatan", ""],
            list.map((m) => [
              m.identityNumber,
              m.name,
              m.className || m.positionTitle,
              m.isActive ? link(s + "?member=" + m.id, "Pilih →") : "Nonaktif",
            ]),
          )}
        </section>
      );
    }
    const p = await db.librarySetting.findUnique({ where: { id: 1 } });
    if (!p)
      return (
        <section>
          {link("pengaturan", "Tentukan aturan pinjam terlebih dahulu")}
        </section>
      );
    const { days, max } = terms(p, member.memberType),
      due = await dueDate(db, today(), days, p.openWeekdaysJson);
    const active = await db.loanItem.count({
      where: { loan: { memberId: member.id }, closedAt: null },
    });
    const units = await db.bookCopy.findMany({
      where: {
        status: "TERSEDIA",
        archivedAt: null,
        OR: [{ copyCode: { contains } }, { book: { title: { contains } } }],
      },
      include: { book: true, shelf: true },
      take: 50,
    });
    const picked = (q.codes || "").split(/[\s,;]+/).filter(Boolean);
    const preview = await db.bookCopy.findMany({
      where: { copyCode: { in: picked }, archivedAt: null },
      include: { book: true },
    });
    return (
      <>
        <section>
          <div className="line between">
            <h2>
              {member.name} · {member.identityNumber}
            </h2>
            {link(s, "Ganti anggota")}
          </div>
          <p>
            {member.className || member.positionTitle} · Dipinjam {active} dari{" "}
            {max} · Tanggal pinjam {dateKey()} · Jatuh tempo <b>{iso(due)}</b>
          </p>
          <h2>2 · Periksa eksemplar</h2>
          <form className="line">
            <input type="hidden" name="member" value={member.id} />
            {input(
              "Kode unit, pisahkan dengan koma",
              "codes",
              q.codes,
              "text",
              false,
            )}
            {input("Cari judul atau kode", "q", contains, "text", false)}
            <button>Periksa / cari</button>
          </form>
          {picked.length > 0 && (
            <div className="tip">
              {table(
                ["Kode", "Judul", "Status"],
                preview.map((c) => [c.copyCode, c.book.title, c.status]),
              )}
              {preview.length === picked.length &&
              preview.every((c) => c.status === "TERSEDIA") &&
              active + picked.length <= max ? (
                form(
                  s,
                  "borrow",
                  "",
                  <>
                    <input type="hidden" name="member" value={member.id} />
                    <input type="hidden" name="codes" value={q.codes} />
                    <input type="hidden" name="key" value={randomUUID()} />
                  </>,
                  "Simpan Peminjaman",
                )
              ) : (
                <p>
                  Kode ganda, tidak tersedia, atau melebihi kuota. Periksa lagi.
                </p>
              )}
            </div>
          )}
        </section>
        <section>
          <h2>Unit tersedia</h2>
          {table(
            ["Kode", "Judul", "Rak", ""],
            units.map((c) => [
              c.copyCode,
              c.book.title,
              c.shelf.code,
              link(
                s +
                  "?" +
                  new URLSearchParams({
                    member: member.id,
                    codes: [...picked, c.copyCode].join(","),
                    q: contains,
                  }),
                "Tambah",
              ),
            ]),
          )}
        </section>
      </>
    );
  }
  const overdue = s === "keterlambatan";
  const where = {
    closedAt: null,
    dueOn: overdue
      ? q.filter === "all"
        ? undefined
        : q.filter === "today"
          ? today()
          : { lt: today() }
      : undefined,
    OR: [
      { copyCodeSnapshot: { contains } },
      { loan: { loanNumber: { contains } } },
      { loan: { member: { name: { contains } } } },
      { loan: { member: { identityNumber: { contains } } } },
    ],
  };
  const list = await db.loanItem.findMany({
    where,
    ...paging(q),
    include: { loan: { include: { member: true } } },
    orderBy: { dueOn: "asc" },
  });
  return (
    <section>
      {search(
        "Nama, nomor atau kode unit",
        q,
        overdue
          ? select(
              "Status",
              "filter",
              [
                ["late", "Terlambat"],
                ["today", "Jatuh tempo hari ini"],
                ["all", "Semua pinjaman"],
              ],
              q.filter,
            )
          : null,
      )}
      {!list.length && <p>Tidak ada pinjaman aktif yang cocok.</p>}
      {list.map((x) => {
        const m = x.loan.member,
          n = late(x.dueOn),
          p = JSON.parse(x.loan.policySnapshotJson);
        return (
          <details key={x.id} open={list.length === 1}>
            <summary>
              {x.copyCodeSnapshot} · {x.titleSnapshot} · {m.name}{" "}
              <span style={{ color: n ? "#b43539" : "#1c7346" }}>
                {" "}
                — {n ? n + " hari terlambat" : "Tempo " + iso(x.dueOn)}
              </span>
            </summary>
            <p>
              {x.loan.loanNumber} · {m.identityNumber} ·{" "}
              {m.className || m.positionTitle} · Pinjam{" "}
              {dateKey(x.loan.borrowedAt)} · Tempo {iso(x.dueOn)}{" "}
              {p.fineEnabled ? " · Denda Rp" + n * p.fineDailyAmount : ""}
            </p>
            {overdue
              ? link(
                  "pengembalian?q=" + encodeURIComponent(x.copyCodeSnapshot),
                  "Proses pengembalian",
                )
              : form(
                  s,
                  "settle",
                  x.id,
                  <div className="fields">
                    {select("Hasil pemeriksaan", "result", [
                      ["", "Pilih kondisi"],
                      "BAIK",
                      "RUSAK",
                      "HILANG",
                      ...(p.renewalEnabled ? ["PERPANJANG"] : []),
                    ])}
                    {input(
                      "Alasan jika rusak / hilang",
                      "notes",
                      "",
                      "text",
                      false,
                    )}
                    {check("Konfirmasi khusus kehilangan", "confirm")}
                  </div>,
                  "Proses satu unit",
                )}
          </details>
        );
      })}
      {pages(q, await db.loanItem.count({ where }))}
    </section>
  );
}
async function Reports({ q, name }: { q: Query; name: string }) {
  const r = await report(q);
  const now = new Date().toLocaleString("id-ID", { timeZone: "Asia/Jakarta" });
  return (
    <>
      <section className="noprint">
        <form className="line">
          {select("Laporan", "type", kinds, r.type)}
          {input("Mulai", "from", r.from, "date")}
          {input("Sampai", "until", r.until, "date")}
          {input("Kelas", "group", q.group, "text", false)}
          {input("Nama kategori", "category", q.category, "text", false)}
          <button>Tampilkan</button>
        </form>
        <p>
          Koleksi dan anggota menggunakan data saat ini. Keterlambatan dihitung
          pada akhir periode. Kelas berlaku untuk anggota dan transaksi.
          Kategori berlaku untuk koleksi, transaksi dan kondisi.
        </p>
        <div className="line">
          <Print />
          <a download href={"/admin/unduh?" + new URLSearchParams(q)}>Unduh Excel</a>
        </div>
      </section>
      <section>
        <h2>Perpustakaan Digital SMP Negeri 2 Pagar Alam</h2>
        <p>
          {r.type} ·{" "}
          {["Koleksi", "Anggota"].includes(r.type)
            ? "Saat ini"
            : r.from + " hingga " + r.until}{" "}
          · {name} · {now} WIB
        </p>
        <p>
          {q.group && "Kelas " + q.group + " · "}
          {q.category && q.category + " · "}
          {r.rows.length} baris
        </p>
        {table(r.head, r.rows)}
      </section>
    </>
  );
}
async function SettingsPanel({ s }: { s: string }) {
  const p = await db.librarySetting.findUnique({ where: { id: 1 } });
  if (s === "profil") {
    const news = await db.announcement.findMany({
      orderBy: { createdAt: "desc" },
    });
    const local = (d?: Date | null) =>
      d ? new Date(+d + 25200000).toISOString().slice(0, 16) : "";
    function editor(x?: (typeof news)[number]) {
      return form(
        s,
        "news",
        x?.id || "",
        <>
          {input("Judul", "title", x?.title)}
          {area("Isi", "content", x?.content)}
          {input(
            "Mulai WIB",
            "from",
            local(x?.publishedAt),
            "datetime-local",
            false,
          )}
          {input(
            "Berakhir WIB",
            "until",
            local(x?.expiresAt),
            "datetime-local",
            false,
          )}
          {check("Terbitkan", "publish", x?.isPublished)}
        </>,
      );
    }
    return (
      <div className="pair">
        <section>
          <h2>Informasi publik</h2>
          {form(
            s,
            "profile",
            "",
            <>
              {area("Profil", "description", p?.profileDescription)}
              {area("Alamat", "address", p?.address)}
              {input("Telepon", "phone", p?.phone, "text", false)}
              {input("Email", "email", p?.email, "email", false)}
              {area("Tata tertib", "rules", p?.rulesMarkdown)}
            </>,
          )}
        </section>
        <section>
          <h2>Pengumuman</h2>
          <details>
            <summary>+ Buat pengumuman</summary>
            {editor()}
          </details>
          {news.map((x) => (
            <details key={x.id}>
              <summary>
                {x.title} · {x.isPublished ? "Dijadwalkan" : "Draf"}
              </summary>
              {editor(x)}
            </details>
          ))}
        </section>
      </div>
    );
  }
  const cal = await db.calendarDay.findMany({ orderBy: { date: "asc" } });
  const hours = parseOpeningHours(p?.openingHoursJson);
  const logs = await db.activityLog.findMany({
    take: 25,
    orderBy: { createdAt: "desc" },
    include: { admin: { select: { fullName: true } } },
  });
  return (
    <>
      <div className="pair">
        <section>
          <h2>Ketentuan pinjaman</h2>
          {form(
            s,
            "settings",
            "",
            <>
              <div className="fields">
                {input("Kuota siswa", "sm", p?.studentMaxBooks ?? 2, "number")}
                {input("Hari siswa", "sd", p?.studentLoanDays ?? 7, "number")}
                {input("Kuota guru", "tm", p?.teacherMaxBooks ?? 3, "number")}
                {input("Hari guru", "td", p?.teacherLoanDays ?? 14, "number")}
                {check("Denda aktif", "fine", p?.fineEnabled)}
                {input(
                  "Rupiah / hari",
                  "rate",
                  p?.fineDailyAmount ?? 500,
                  "number",
                )}
                {check("Izinkan perpanjangan", "renew", p?.renewalEnabled)}
                {input(
                  "Maksimal kali",
                  "times",
                  p?.renewalMaxCount ?? 1,
                  "number",
                )}
                {input(
                  "Hari tambahan",
                  "extra",
                  p?.renewalExtraDays ?? 3,
                  "number",
                )}
              </div>
              <h2>Jadwal mingguan</h2>
              <p>Isi “Tutup” untuk hari tanpa layanan.</p>
              {[
                "Minggu",
                "Senin",
                "Selasa",
                "Rabu",
                "Kamis",
                "Jumat",
                "Sabtu",
              ].map((d, i) =>
                input(
                  d,
                  "day" + i,
                  hours.find((h) => h.day === d)?.hours ||
                    (!i
                      ? "Tutup"
                      : hours[i <= 4 ? 0 : i - 4]?.hours ||
                        "07.30 – 14.30 WIB"),
                ),
              )}
            </>,
            "Simpan aturan",
          )}
        </section>
        <section>
          <h2>Pengecualian kalender</h2>
          {form(
            s,
            "calendar",
            "",
            <>
              {input("Tanggal", "date", "", "date")}
              {input("Keterangan", "label")}
              {check("Tetap buka", "open")}
            </>,
          )}
          {cal.map((d) => (
            <div className="line" key={d.id}>
              {iso(d.date)} · {d.label} · {d.isOpen ? "Buka" : "Tutup"}
              {form(s, "uncalendar", d.id, null, "Hapus", true)}
            </div>
          ))}
          <h2 className="mt-8">Ganti kata sandi</h2>
          <form action={change}>
            {input("Sandi saat ini", "old", "", "password")}
            {input("Sandi baru minimal 12 karakter", "new", "", "password")}
            {input("Ulangi sandi baru", "confirm", "", "password")}
            <Submit text="Ganti dan keluar" />
          </form>
        </section>
      </div>
      <section>
        <h2>Aktivitas terakhir</h2>
        {table(
          ["Tanggal", "Petugas", "Tindakan", "Hasil"],
          logs.map((l) => [
            dateKey(l.createdAt),
            l.admin.fullName,
            l.action,
            l.summary,
          ]),
        )}
      </section>
    </>
  );
}
