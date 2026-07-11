import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";

/**
 * Loads a kelas plus the current user's relationship to it (owning dosen,
 * enrolled mahasiswa, or admin/kaprodi oversight). Redirects/404s when the
 * user has no business viewing this kelas.
 */
export async function getKelasContext(kelasId: string) {
  const session = await requireSession();

  const kelas = await prisma.kelas.findUnique({
    where: { id: kelasId },
    include: { mataKuliah: true, dosen: true },
  });
  if (!kelas) notFound();

  let mahasiswaId: string | null = null;
  let isEnrolled = false;
  let isOwner = false;
  const canManage = session.user.role === "ADMIN" || session.user.role === "KAPRODI";

  if (session.user.role === "DOSEN") {
    const dosen = await prisma.dosen.findUnique({ where: { userId: session.user.id } });
    isOwner = dosen?.id === kelas.dosenId;
  }

  if (session.user.role === "MAHASISWA") {
    const mahasiswa = await prisma.mahasiswa.findUnique({ where: { userId: session.user.id } });
    mahasiswaId = mahasiswa?.id ?? null;
    if (mahasiswaId) {
      const enrollment = await prisma.kelasEnrollment.findUnique({
        where: { kelasId_mahasiswaId: { kelasId, mahasiswaId } },
      });
      isEnrolled = !!enrollment;
    }
  }

  const canView = canManage || isOwner || isEnrolled;
  if (!canView) redirect("/courses");

  return {
    session,
    kelas,
    mahasiswaId,
    isEnrolled,
    isOwner,
    canManage,
    canEdit: canManage || isOwner,
  };
}
