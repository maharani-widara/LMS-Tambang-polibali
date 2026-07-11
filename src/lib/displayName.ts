import { prisma } from "@/lib/prisma";

export async function displayNameForUser(userId: string): Promise<string> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { mahasiswa: true, dosen: true },
  });
  return user?.mahasiswa?.namaLengkap ?? user?.dosen?.namaLengkap ?? user?.email ?? "Pengguna";
}

export async function displayNamesForUsers(userIds: string[]): Promise<Map<string, string>> {
  const users = await prisma.user.findMany({
    where: { id: { in: userIds } },
    include: { mahasiswa: true, dosen: true },
  });
  return new Map(
    users.map((u) => [u.id, u.mahasiswa?.namaLengkap ?? u.dosen?.namaLengkap ?? u.email])
  );
}
