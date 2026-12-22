"use server";
import { requireStaff } from "@/lib/staff";
import { prisma } from "@/lib/db";
import ExcelJS from "exceljs";
import { z } from "zod";
import { revalidatePath } from "next/cache";
const schema = z
  .object({
    memberType: z.enum(["SISWA", "GURU"]),
    identityNumber: z.string().trim().min(1).max(64),
    name: z.string().trim().min(1).max(150),
    className: z.string().max(50),
    positionTitle: z.string().max(100),
    isActive: z.boolean(),
  })
  .refine((x) => x.memberType === "GURU" || x.className.trim() !== "");
type Row = z.infer<typeof schema>;
type State = { rows: Row[]; errors: string[]; message: string };
export async function review(_: State, f: FormData): Promise<State> {
  const a = await requireStaff(),
    rows: Row[] = [],
    errors: string[] = [];
  try {
    if (f.has("rows")) {
      const data = z
        .array(schema)
        .min(1)
        .max(1000)
        .parse(JSON.parse(String(f.get("rows"))));
      await prisma.$transaction([
        prisma.member.createMany({
          data: data.map((d) => ({ ...d, createdById: a.id })),
        }),
        prisma.activityLog.create({
          data: {
            adminId: a.id,
            action: "IMPORT",
            targetType: "Member",
            summary: "Impor " + data.length + " anggota",
          },
        }),
      ]);
      revalidatePath("/admin/anggota");
      return { rows, errors, message: data.length + " anggota disimpan." };
    }
    const file = f.get("file");
    if (
      !(file instanceof File) ||
      !file.name.endsWith(".xlsx") ||
      file.size > 2000000
    )
      throw Error();
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(await file.arrayBuffer());
    const sheet = wb.worksheets[0];
    if (
      !sheet ||
      sheet.rowCount > 1001 ||
      sheet.columnCount !== 6 ||
      sheet.getRow(1).values.toString() !==
        ",jenis,nomor_identitas,nama,kelas,jabatan,status"
    )
      throw Error();
    const ids = new Set<string>();
    sheet.eachRow((r, i) => {
      if (i === 1) return;
      const fields = [
        "jenis",
        "nomor_identitas",
        "nama",
        "kelas",
        "jabatan",
        "status",
      ];
      const vals = fields.map((k, j) => {
        const cell = r.getCell(j + 1);
        if (cell.value !== null && typeof cell.value !== "string")
          errors.push("Baris " + i + " • " + k + " harus teks tanpa rumus.");
        return cell.text.trim();
      });
      const [
        memberType,
        identityNumber,
        name,
        className,
        positionTitle,
        status,
      ] = vals;
      const parsed = schema.safeParse({
        memberType,
        identityNumber,
        name,
        className,
        positionTitle,
        isActive: status === "AKTIF",
      });
      if (!parsed.success || !["AKTIF", "NONAKTIF"].includes(status)) {
        errors.push(
          "Baris " +
            i +
            " • Periksa jenis, nomor, nama, kelas siswa dan status.",
        );
        return;
      }
      if (ids.has(identityNumber.toLowerCase()))
        errors.push("Baris " + i + " • Nomor ganda.");
      ids.add(identityNumber.toLowerCase());
      rows.push(parsed.data);
    });
    if (!rows.length) throw Error();
    const existing = await prisma.member.findMany({
      where: { identityNumber: { in: rows.map((r) => r.identityNumber) } },
      select: { identityNumber: true },
    });
    existing.forEach((r) =>
      errors.push("Nomor " + r.identityNumber + " sudah terdaftar."),
    );
    return { rows, errors, message: "Pratinjau " + rows.length + " baris" };
  } catch {
    return {
      rows: [],
      errors: [
        ...errors,
        "Gagal memproses. Gunakan template XLSX, maksimal 1.000 baris dan 2 MB. Periksa nomor ganda.",
      ],
      message: "",
    };
  }
}
