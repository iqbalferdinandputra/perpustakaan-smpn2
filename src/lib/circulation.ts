import { Prisma, LibrarySetting } from "@prisma/client";
import { randomUUID } from "node:crypto";
type Tx = Prisma.TransactionClient;
export class Notice extends Error {}
export const day = 86400000;
export const dateKey = (d = new Date()) =>
  new Date(+d + 7 * 3600000).toISOString().slice(0, 10);
export const today = () => new Date(dateKey());
export const late = (due: Date, now = today()) =>
  Math.max(0, Math.floor((+now - +due) / day));
export const iso = (d: Date) => d.toISOString().slice(0, 10);
export function terms(p: LibrarySetting, kind: string) {
  return kind === "SISWA"
    ? { max: p.studentMaxBooks, days: p.studentLoanDays }
    : { max: p.teacherMaxBooks, days: p.teacherLoanDays };
}
export async function dueDate(tx: Tx, start: Date, n: number, days: string) {
  const dates = await tx.calendarDay.findMany({
    where: { date: { gte: start, lte: new Date(+start + (n + 366) * day) } },
  });
  const open: number[] = JSON.parse(days);
  for (let i = n; i < n + 366; i++) {
    const d = new Date(+start + i * day);
    if (
      dates.find((x) => +x.date === +d)?.isOpen ??
      open.includes(d.getUTCDay())
    )
      return d;
  }
  throw new Notice("Periksa kalender layanan.");
}
export async function borrow(
  tx: Tx,
  adminId: string,
  memberId: string,
  codes: string[],
  key: string,
) {
  if (!key || !codes.length || new Set(codes).size !== codes.length)
    throw new Notice("Masukkan kode unit yang berbeda.");
  await tx.$queryRaw`SELECT id FROM members WHERE id=${memberId} FOR UPDATE`;
  const previous = await tx.loan.findUnique({ where: { idempotencyKey: key } });
  if (previous) return previous.loanNumber;
  const m = await tx.member.findUniqueOrThrow({ where: { id: memberId } });
  if (!m.isActive || m.archivedAt) throw new Notice("Anggota tidak aktif.");
  const p = await tx.librarySetting.findUniqueOrThrow({ where: { id: 1 } });
  const { max, days } = terms(p, m.memberType);
  const active = await tx.loanItem.count({
    where: { loan: { memberId }, closedAt: null },
  });
  if (active + codes.length > max)
    throw new Notice(
      "Kuota terlampaui. Sisa " + Math.max(0, max - active) + " buku.",
    );
  const dueOn = await dueDate(tx, today(), days, p.openWeekdaysJson);
  const units = await tx.bookCopy.findMany({
    where: {
      copyCode: { in: codes },
      archivedAt: null,
      book: { archivedAt: null },
    },
    include: { book: { include: { category: true } } },
    orderBy: { id: "asc" },
  });
  if (units.length !== codes.length)
    throw new Notice("Periksa kode eksemplar atau arsip buku.");
  for (const c of units) {
    const r = await tx.bookCopy.updateMany({
      where: { id: c.id, status: "TERSEDIA", archivedAt: null },
      data: { status: "DIPINJAM", updatedById: adminId },
    });
    if (!r.count)
      throw new Notice(
        c.copyCode + " tidak tersedia. Tidak ada unit disimpan.",
      );
  }
  const loanNumber =
    "P-" +
    dateKey().replaceAll("-", "") +
    "-" +
    randomUUID().slice(0, 8).toUpperCase();
  const {
    fineEnabled,
    fineDailyAmount,
    renewalEnabled,
    renewalExtraDays,
    renewalMaxCount,
  } = p;
  await tx.loan.create({
    data: {
      loanNumber,
      adminId,
      memberId,
      idempotencyKey: key,
      memberClassSnapshot: m.className,
      memberTypeSnapshot: m.memberType,
      policyVersion: p.version,
      policySnapshotJson: JSON.stringify({
        max,
        days,
        fineEnabled,
        fineDailyAmount,
        renewalEnabled,
        renewalExtraDays,
        renewalMaxCount,
      }),
      items: {
        create: units.map((c) => ({
          copyId: c.id,
          activeCopyId: c.id,
          titleSnapshot: c.book.title,
          categorySnapshot: c.book.category.name,
          copyCodeSnapshot: c.copyCode,
          dueOn,
        })),
      },
    },
  });
  return loanNumber;
}
export async function settle(
  tx: Tx,
  adminId: string,
  id: string,
  result: string,
  notes: string,
) {
  const link = await tx.loanItem.findUniqueOrThrow({ where: { id } });
  await tx.$queryRaw`SELECT id FROM loans WHERE id=${link.loanId} FOR UPDATE`;
  const x = await tx.loanItem.findUniqueOrThrow({
    where: { id },
    include: { loan: true, renewals: true },
  });
  if (x.closedAt) throw new Notice("Unit ini sudah selesai diproses.");
  const p = JSON.parse(x.loan.policySnapshotJson);
  if (result === "PERPANJANG") {
    if (
      !p.renewalEnabled ||
      x.renewals.length >= p.renewalMaxCount ||
      late(x.dueOn)
    )
      throw new Notice("Perpanjangan tidak diizinkan atau sudah terlambat.");
    const settings = await tx.librarySetting.findUniqueOrThrow({
      where: { id: 1 },
    });
    const newDueOn = await dueDate(
      tx,
      x.dueOn,
      p.renewalExtraDays,
      settings.openWeekdaysJson,
    );
    await tx.renewal.create({
      data: { loanItemId: id, oldDueOn: x.dueOn, newDueOn, adminId },
    });
    await tx.loanItem.update({ where: { id }, data: { dueOn: newDueOn } });
    return "Diperpanjang hingga " + iso(newDueOn);
  }
  if (
    !["BAIK", "RUSAK", "HILANG"].includes(result) ||
    (result !== "BAIK" && !notes)
  )
    throw new Notice("Pilih kondisi dan tulis alasan jika rusak atau hilang.");
  const status =
    result === "BAIK" ? "TERSEDIA" : result === "RUSAK" ? "RUSAK" : "HILANG";
  const now = new Date();
  const overdueDays = late(x.dueOn, new Date(dateKey(now))),
    amount = p.fineEnabled ? overdueDays * p.fineDailyAmount : 0;
  await tx.loanItem.update({
    where: { id, closedAt: null },
    data: {
      activeCopyId: null,
      closedAt: now,
      closeOutcome:
        result === "BAIK"
          ? "DIKEMBALIKAN_BAIK"
          : result === "RUSAK"
            ? "DIKEMBALIKAN_RUSAK"
            : "HILANG",
    },
  });
  if (result !== "HILANG")
    await tx.returnRecord.create({
      data: {
        loanItemId: id,
        adminId,
        returnedAt: now,
        condition: result === "BAIK" ? "BAIK" : "RUSAK",
        notes,
      },
    });
  if (amount)
    await tx.fine.create({
      data: {
        loanItemId: id,
        overdueDays,
        dailyRateSnapshot: p.fineDailyAmount,
        amount,
        adminId,
      },
    });
  await tx.bookCopy.update({
    where: { id: x.copyId, status: "DIPINJAM" },
    data: { status, updatedById: adminId },
  });
  await tx.conditionEvent.create({
    data: {
      adminId,
      copyId: x.copyId,
      loanItemId: id,
      oldStatus: "DIPINJAM",
      newStatus: status,
      reason: notes || "Kembali baik",
    },
  });
  const remaining = await tx.loanItem.count({
    where: { loanId: x.loanId, closedAt: null },
  });
  await tx.loan.update({
    where: { id: x.loanId },
    data: { status: remaining ? "SEBAGIAN" : "SELESAI" },
  });
  return (
    x.copyCodeSnapshot +
    " • " +
    status +
    " • Sisa transaksi " +
    remaining +
    (amount ? " • Denda Rp" + amount : "")
  );
}
