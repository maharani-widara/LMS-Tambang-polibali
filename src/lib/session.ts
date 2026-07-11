import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import type { Role } from "@/generated/prisma/enums";

export async function requireSession() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  return session;
}

export async function requireRole(roles: Role[]) {
  const session = await requireSession();
  if (!roles.includes(session.user.role)) {
    redirect("/dashboard");
  }
  return session;
}

export async function getCurrentMahasiswa(userId: string) {
  return prisma.mahasiswa.findUnique({
    where: { userId },
    include: { angkatan: true, dosenPA: true },
  });
}

export async function getCurrentDosen(userId: string) {
  return prisma.dosen.findUnique({ where: { userId } });
}
