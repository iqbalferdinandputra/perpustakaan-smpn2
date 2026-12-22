import ExcelJS from "exceljs";
import { staff } from "@/lib/staff";
import { report } from "@/lib/reports";
import { prisma } from "@/lib/db";
export async function GET(req: Request) {
  const a = await staff();
  if (!a) return new Response(null, { status: 401 });
  const q = Object.fromEntries(new URL(req.url).searchParams);
  const wb = new ExcelJS.Workbook();
  const s = wb.addWorksheet("Perpustakaan");
  const template = q.type === "template";
  if (template) {
    s.addRow([
      "jenis",
      "nomor_identitas",
      "nama",
      "kelas",
      "jabatan",
      "status",
    ]);
    for (let i = 1; i <= 6; i++) {
      s.getColumn(i).numFmt = "@";
      s.getColumn(i).width = 25;
    }
  } else {
    const r = await report(q);
    s.addRow(["Perpustakaan Digital SMP Negeri 2 Pagar Alam"]);
    s.addRow([
      r.type,
      r.from,
      r.until,
      q.group || "",
      q.category || "",
      a.fullName,
    ]);
    s.addRow(r.head);
    s.addRows(r.rows);
    s.columns.forEach((c) => {
      c.width = 30;
    });
    await prisma.activityLog.create({
      data: {
        adminId: a.id,
        action: "EXPORT",
        targetType: r.type,
        summary: "Ekspor Excel " + r.rows.length + " baris",
      },
    });
  }
  const h = s.getRow(template ? 1 : 3);
  h.font = { bold: true, color: { argb: "FFFFFFFF" } };
  h.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF173B78" } };
  return new Response(new Uint8Array(await wb.xlsx.writeBuffer()), {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition":
        'attachment; filename="' +
        (template ? "template-anggota" : "laporan") +
        '.xlsx"',
      "Cache-Control": "private,no-store",
    },
  });
}
