import { requireSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/layout/AppShell";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await requireSession();
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: { mahasiswa: true, dosen: true },
  });

  const userName =
    user?.mahasiswa?.namaLengkap ?? user?.dosen?.namaLengkap ?? user?.email ?? "Pengguna";

  return (
    <AppShell role={session.user.role} userId={session.user.id} userName={userName}>
      {children}
    </AppShell>
  );
}
