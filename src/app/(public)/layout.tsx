import { PublicFooter } from "@/components/layout/PublicFooter";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let contact: {
    address: string | null;
    phone: string | null;
    email: string | null;
  } | null = null;

  try {
    contact = await prisma.librarySetting.findUnique({
      where: { id: 1 },
      select: { address: true, phone: true, email: true },
    });
  } catch {
    contact = null;
  }

  return (
    <div className="flex min-h-screen flex-col">
      <PublicHeader />
      <main className="flex-1">{children}</main>
      <PublicFooter
        address={contact?.address}
        phone={contact?.phone}
        email={contact?.email}
      />
    </div>
  );
}
