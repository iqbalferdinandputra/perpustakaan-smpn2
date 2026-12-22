"use client";
import { useActionState } from "react";
import { review } from "@/app/admin/import";
export default function Import() {
  const [s, act, p] = useActionState(review, {
    rows: [],
    errors: [],
    message: "",
  });
  return (
    <section>
      <h2>Impor dari Excel</h2>
      <p>
        Gunakan teks untuk semua kolom. Nomor harus tetap utuh. Isi SISWA atau
        GURU dan AKTIF atau NONAKTIF.
      </p>
      <form action={act} className="line">
        <a download href="/admin/unduh?type=template">Unduh template</a>
        <input name="file" type="file" accept=".xlsx" required />
        <button disabled={p}>Periksa berkas</button>
      </form>
      <strong>{s.message}</strong>
      {s.errors.map((e, i) => (
        <p key={i} className="bad">
          {e}
        </p>
      ))}
      {s.rows.length > 0 && !s.errors.length && (
        <form action={act}>
          <input type="hidden" name="rows" value={JSON.stringify(s.rows)} />
          <div style={{ maxHeight: 230, overflow: "auto" }}>
            {s.rows.map((r) => (
              <p key={r.identityNumber}>
                {[
                  r.memberType,
                  r.identityNumber,
                  r.name,
                  r.className,
                  r.positionTitle,
                  r.isActive ? "Aktif" : "Nonaktif",
                ].join(" · ")}
              </p>
            ))}
          </div>
          <button disabled={p}>Konfirmasi dan simpan semua</button>
        </form>
      )}
    </section>
  );
}
