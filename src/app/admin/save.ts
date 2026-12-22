"use server";
import { prisma } from "@/lib/db";
import { borrow, settle, Notice } from "@/lib/circulation";
import { requireStaff } from "@/lib/staff";
import { Prisma, CopyStatus } from "@prisma/client";
import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
export async function save(f: FormData) {
  const adminId = (await requireStaff()).id;
  const val = (k: string) => String(f.get(k) ?? "").trim();
  const req = (k: string) => {
    const t = val(k);
    if (!t) throw new Notice("Lengkapi kolom wajib.");
    return t;
  };
  const num = (k: string, min = 1, max = 365) => {
    const n = Number(req(k));
    if (!Number.isInteger(n) || n < min || n > max)
      throw new Notice("Angka di luar batas.");
    return n;
  };
  const op = val("op"),
    id = val("id"),
    target = "/admin/" + val("section").replace(/[^a-z-]/g, "");
  const slug = (s: string) =>
    s
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .slice(0, 90) +
    "-" +
    randomUUID().slice(0, 6);
  let result = "Perubahan tersimpan.",
    failed = false,
    coverKey: string | undefined;
  try {
    const file = f.get("cover");
    if (op === "book" && file instanceof File && file.size) {
      if (file.size > 4000000) throw new Notice("Sampul maksimal 4 MB.");
      const picture = sharp(Buffer.from(await file.arrayBuffer()), {
        limitInputPixels: 24000000,
      });
      if (
        !["png", "webp", "jpeg"].includes(
          (await picture.metadata()).format || "",
        )
      )
        throw new Notice("Gunakan PNG, JPEG atau WebP.");
      const dir = path.resolve(
        process.env.STORAGE_DIR || "./storage",
        "covers",
      );
      await mkdir(dir, { recursive: true });
      coverKey = randomUUID() + ".webp";
      await writeFile(
        path.join(dir, coverKey),
        await picture
          .rotate()
          .resize({ width: 900, withoutEnlargement: true })
          .webp()
          .toBuffer(),
      );
    }
    await prisma.$transaction(
      async (tx) => {
        const updatedById = adminId,
          createdById = adminId;
        if (op === "borrow") {
          result =
            "Pinjaman tercatat • " +
            (await borrow(
              tx,
              adminId,
              req("member"),
              req("codes").split(/[\s,;]+/),
              req("key"),
            ));
        } else if (op === "settle") {
          if (val("result") === "HILANG" && !f.has("confirm"))
            throw new Notice("Centang konfirmasi kehilangan.");
          result = await settle(tx, adminId, id, req("result"), val("notes"));
        } else if (op === "member") {
          const memberType =
            val("type") === "GURU" ? ("GURU" as const) : ("SISWA" as const);
          const data = {
            memberType,
            identityNumber: req("number"),
            name: req("name"),
            className: memberType === "SISWA" ? req("class") : null,
            positionTitle: val("position"),
            isActive: f.has("active"),
            updatedById,
          };
          if (id) await tx.member.update({ where: { id }, data });
          else await tx.member.create({ data: { ...data, createdById } });
        } else if (op === "archiveMember") {
          await tx.member.update({
            where: { id },
            data: { archivedAt: new Date(), isActive: false, updatedById },
          });
        } else if (op === "book") {
          const data = {
            code: req("code"),
            title: req("title"),
            author: req("author"),
            categoryId: req("category"),
            isbn: val("isbn") || null,
            publisher: val("publisher"),
            publishYear: val("year") ? num("year", 1, 2200) : null,
            language: req("language"),
            synopsis: val("synopsis"),
            tableOfContents: val("contents"),
            isFeatured: f.has("featured"),
            coverKey: coverKey ?? (f.has("clear") ? null : undefined),
            updatedById,
          };
          const b = id
            ? await tx.book.update({ where: { id }, data })
            : await tx.book.create({
                data: { ...data, createdById, slug: slug(data.title) },
              });
          const count = num("qty", 0, 300);
          if (count) {
            const manual = val("manual")
              .split(/[\s,;]+/)
              .filter(Boolean);
            if (manual.length && manual.length !== count)
              throw new Notice("Jumlah kode harus sesuai jumlah unit baru.");
            await tx.bookCopy.createMany({
              data: Array.from({ length: count }, (_, i) => ({
                bookId: b.id,
                shelfId: req("shelf"),
                copyCode:
                  manual[i] ||
                  b.code + "-" + randomUUID().slice(0, 8).toUpperCase(),
                createdById,
              })),
            });
          }
        } else if (op === "archiveBook") {
          const archivedAt = new Date();
          await tx.book.update({
            where: { id },
            data: { archivedAt, updatedById },
          });
          await tx.bookCopy.updateMany({
            where: {
              bookId: id,
              archivedAt: null,
              status: { not: "DIPINJAM" },
            },
            data: { archivedAt, updatedById },
          });
          if (
            await tx.bookCopy.count({
              where: { bookId: id, status: "DIPINJAM" },
            })
          )
            throw new Notice("Masih ada unit dipinjam.");
        } else if (op === "condition") {
          const c = await tx.bookCopy.findUniqueOrThrow({
            where: { id, archivedAt: null },
          });
          const status = req("status") as CopyStatus;
          if (
            !["TERSEDIA", "RUSAK", "PERBAIKAN", "HILANG"].includes(status) ||
            c.status === "DIPINJAM" ||
            c.status !== req("prev")
          )
            throw new Notice("Muat ulang status buku.");
          if (
            status === "TERSEDIA" &&
            c.status !== status &&
            !f.has("inspected")
          )
            throw new Notice("Periksa kelayakan dahulu.");
          await tx.bookCopy.update({
            where: { id, status: c.status, archivedAt: null },
            data: {
              status,
              shelfId: req("shelf"),
              notes: req("reason"),
              updatedById,
            },
          });
          await tx.conditionEvent.create({
            data: {
              adminId,
              copyId: id,
              oldStatus: c.status,
              newStatus: status,
              reason: req("reason"),
            },
          });
        } else if (op === "category") {
          const name = req("name");
          if (id) await tx.category.update({ where: { id }, data: { name } });
          else await tx.category.create({ data: { name, slug: slug(name) } });
        } else if (op === "shelf") {
          const data = { label: req("name"), code: req("code") };
          if (id) await tx.shelf.update({ where: { id }, data });
          else await tx.shelf.create({ data });
        } else if (op === "delCategory")
          await tx.category.delete({ where: { id } });
        else if (op === "delShelf") await tx.shelf.delete({ where: { id } });
        else if (op === "calendar") {
          const date = new Date(req("date")),
            data = { label: req("label"), isOpen: f.has("open"), updatedById };
          await tx.calendarDay.upsert({
            where: { date },
            update: data,
            create: { ...data, date },
          });
        } else if (op === "uncalendar")
          await tx.calendarDay.delete({ where: { id } });
        else if (op === "settings") {
          const hours = [
            "Minggu",
            "Senin",
            "Selasa",
            "Rabu",
            "Kamis",
            "Jumat",
            "Sabtu",
          ].map((day, i) => ({
            day,
            hours: req("day" + i),
            isOpen: val("day" + i).toLowerCase() !== "tutup",
          }));
          const days = hours.flatMap((d, i) => (d.isOpen ? [i] : []));
          if (!days.length)
            throw new Notice("Pilih minimal satu hari layanan.");
          const data = {
            studentMaxBooks: num("sm"),
            teacherMaxBooks: num("tm"),
            studentLoanDays: num("sd"),
            teacherLoanDays: num("td"),
            fineEnabled: f.has("fine"),
            fineDailyAmount: num("rate", 0, 100000),
            renewalEnabled: f.has("renew"),
            renewalMaxCount: num("times"),
            renewalExtraDays: num("extra"),
            openWeekdaysJson: JSON.stringify(days),
            openingHoursJson: JSON.stringify(hours),
            updatedById,
          };
          await tx.librarySetting.upsert({
            where: { id: 1 },
            create: { id: 1, ...data },
            update: { ...data, version: { increment: 1 } },
          });
        } else if (op === "profile") {
          const data = {
            profileDescription: req("description"),
            address: val("address"),
            phone: val("phone"),
            email: val("email"),
            rulesMarkdown: val("rules"),
            updatedById,
          };
          await tx.librarySetting.upsert({
            where: { id: 1 },
            create: { id: 1, ...data },
            update: data,
          });
        } else if (op === "news") {
          const publishedAt = val("from")
              ? new Date(val("from") + "+07:00")
              : new Date(),
            expiresAt = val("until") ? new Date(val("until") + "+07:00") : null;
          if (expiresAt && expiresAt <= publishedAt)
            throw new Notice("Periksa waktu publikasi.");
          const data = {
            title: req("title"),
            content: req("content"),
            isPublished: f.has("publish"),
            publishedAt,
            expiresAt,
            updatedById,
          };
          if (id) await tx.announcement.update({ where: { id }, data });
          else await tx.announcement.create({ data: { ...data, createdById } });
        } else throw new Notice("Tindakan tidak dikenal.");
        await tx.activityLog.create({
          data: {
            adminId,
            action: op,
            targetType: target,
            targetId: id || null,
            summary: result.slice(0, 240),
          },
        });
      },
      {
        isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted,
        timeout: 15000,
      },
    );
  } catch (e) {
    failed = true;
    result =
      e instanceof Notice
        ? e.message
        : e instanceof Prisma.PrismaClientKnownRequestError &&
            e.code === "P2002"
          ? "Kode atau nomor sudah digunakan."
          : "Tidak tersimpan. Periksa isian, data terkait atau konflik transaksi.";
  }
  if (!failed) revalidatePath("/", "layout");
  redirect(
    target + "?" + (failed ? "error" : "ok") + "=" + encodeURIComponent(result),
  );
}
