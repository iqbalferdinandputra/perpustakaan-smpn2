"use client";
import { useFormStatus } from "react-dom";
export function Submit({
  text,
  danger = false,
}: {
  text: string;
  danger?: boolean;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      disabled={pending}
      className={danger ? "bad" : ""}
      onClick={(e) => {
        if (danger && !window.confirm("Lanjutkan tindakan “" + text + "”?"))
          e.preventDefault();
      }}
    >
      {pending ? "Menyimpan…" : text}
    </button>
  );
}
export function Print() {
  return <button onClick={() => window.print()}>Cetak / Simpan PDF</button>;
}
