import { prisma as db } from "./db";
import { dateKey, iso, late, day } from "./circulation";
export const kinds = [
  "Bulanan",
  "Peminjaman",
  "Pengembalian",
  "Keterlambatan",
  "Terpopuler",
  "Rusak",
  "Hilang",
  "Koleksi",
  "Anggota",
];
export type Query = Record<string, string>;
export async function report(q: Query) {
  const type = kinds.includes(q.type) ? q.type : kinds[0];
  const from = q.from || dateKey().slice(0, 8) + "01",
    until = q.until || dateKey();
  const start = new Date(from + "T00:00:00+07:00"),
    end = new Date(+new Date(until + "T00:00:00+07:00") + day);
  if (!(end > start))
    return { type, from, until, head: ["Periode tidak valid"], rows: [] };
  const period = { gte: start, lt: end };
  const category = q.category || undefined,
    group = q.group || undefined;
  const loan = { memberClassSnapshot: group };
  const query = { categorySnapshot: category, loan };
  const base = { type, from, until };
  if (type === "Anggota") {
    const m = await db.member.findMany({
      where: { archivedAt: null, className: group },
      orderBy: { name: "asc" },
    });
    return {
      ...base,
      head: ["Nama", "Nomor", "Jenis", "Kelas / Jabatan", "Status"],
      rows: m.map((x) => [
        x.name,
        x.identityNumber,
        x.memberType,
        x.className || x.positionTitle || "–",
        x.isActive ? "Aktif" : "Nonaktif",
      ]),
    };
  }
  if (type === "Koleksi") {
    const c = await db.bookCopy.findMany({
      where: { archivedAt: null, book: { category: { name: category } } },
      include: { book: true, shelf: true },
      orderBy: { copyCode: "asc" },
    });
    return {
      ...base,
      head: ["Kode", "Judul", "Rak", "Status"],
      rows: c.map((x) => [x.copyCode, x.book.title, x.shelf.label, x.status]),
    };
  }
  if (type === "Rusak" || type === "Hilang") {
    const c = await db.conditionEvent.findMany({
      where: {
        newStatus: type === "Rusak" ? "RUSAK" : "HILANG",
        NOT: { oldStatus: type === "Rusak" ? "RUSAK" : "HILANG" },
        occurredAt: period,
        copy: { book: { category: { name: category } } },
      },
      include: { copy: { include: { book: true } } },
    });
    return {
      ...base,
      head: ["Tanggal", "Kode", "Judul", "Alasan"],
      rows: c.map((x) => [
        dateKey(x.occurredAt),
        x.copy.copyCode,
        x.copy.book.title,
        x.reason,
      ]),
    };
  }
  const items = await db.loanItem.findMany({
    where: {
      ...query,
      ...(type === "Keterlambatan"
        ? {
            loan: { ...loan, borrowedAt: { lt: end } },
            OR: [{ closedAt: null }, { closedAt: { gte: end } }],
          }
        : type === "Pengembalian"
          ? { returnRecord: { returnedAt: period } }
          : { loan: { ...loan, borrowedAt: period } }),
    },
    include: {
      loan: { include: { member: true } },
      renewals: { orderBy: { renewedAt: "asc" } },
      fine: true,
    },
    orderBy: { createdAt: "desc" },
  });
  if (type === "Bulanan") {
    const returned = await db.returnRecord.count({
      where: { returnedAt: period, loanItem: query },
    });
    const lost = await db.loanItem.count({
      where: { ...query, closedAt: period, closeOutcome: "HILANG" },
    });
    return {
      ...base,
      head: ["Kegiatan", "Jumlah"],
      rows: [
        ["Transaksi peminjaman", new Set(items.map((x) => x.loanId)).size],
        ["Eksemplar dipinjam", items.length],
        ["Pengembalian fisik", returned],
        ["Kehilangan saat dipinjam", lost],
      ],
    };
  }
  if (type === "Terpopuler") {
    const counts = new Map<string, number>();
    for (const x of items)
      counts.set(x.titleSnapshot, (counts.get(x.titleSnapshot) || 0) + 1);
    return {
      ...base,
      head: ["Judul", "Dipinjam (unit)"],
      rows: [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])),
    };
  }
  const overdue = type === "Keterlambatan";
  return {
    ...base,
    head: [
      "Transaksi",
      "Peminjam",
      "Judul",
      "Unit",
      "Pinjam",
      "Tempo",
      overdue ? "Hari terlambat" : "Hasil",
      "Denda (Rp)",
    ],
    rows: items.flatMap((x) => {
      const due = overdue
        ? (x.renewals.find((r) => r.renewedAt >= end)?.oldDueOn ?? x.dueOn)
        : x.dueOn;
      const n = late(due, new Date(until));
      if (overdue && !n) return [];
      const p = JSON.parse(x.loan.policySnapshotJson);
      return [
        [
          x.loan.loanNumber,
          x.loan.member.name,
          x.titleSnapshot,
          x.copyCodeSnapshot,
          dateKey(x.loan.borrowedAt),
          iso(due),
          overdue
            ? n
            : x.closedAt
              ? dateKey(x.closedAt) + " " + x.closeOutcome
              : "Aktif",
          overdue
            ? p.fineEnabled
              ? p.fineDailyAmount * n
              : 0
            : x.fine?.amount || 0,
        ],
      ];
    }),
  };
}
