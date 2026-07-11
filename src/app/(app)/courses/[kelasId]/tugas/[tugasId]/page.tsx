import { notFound } from "next/navigation";
import { Download, Users, User as UserIcon } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getKelasContext } from "@/lib/access";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { formatDateTime } from "@/lib/utils";
import { SubmissionForm } from "./SubmissionForm";
import { GradeForm } from "./GradeForm";

export default async function TugasDetailPage({
  params,
}: {
  params: Promise<{ kelasId: string; tugasId: string }>;
}) {
  const { kelasId, tugasId } = await params;
  const { canEdit, mahasiswaId } = await getKelasContext(kelasId);

  const tugas = await prisma.tugas.findUnique({
    where: { id: tugasId },
    include: { rubrik: { orderBy: { urutan: "asc" } } },
  });
  if (!tugas) notFound();

  if (!canEdit) {
    const submission = mahasiswaId
      ? await prisma.tugasSubmission.findFirst({
          where: {
            tugasId,
            OR: [{ mahasiswaId }, { kelompok: { anggota: { some: { mahasiswaId } } } }],
          },
        })
      : null;

    return (
      <div className="space-y-6">
        <TugasHeader tugas={tugas} />
        <Card className="p-5">
          {submission ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-sm text-ink">
                  Dikumpulkan {formatDateTime(submission.submittedAt)}
                  {submission.terlambat && <span className="ml-2 text-clay">(terlambat)</span>}
                </p>
                {submission.fileUrl && (
                  <a
                    href={submission.fileUrl}
                    target="_blank"
                    className="flex items-center gap-1 text-xs font-medium text-amber hover:underline"
                  >
                    <Download size={12} /> {submission.fileName}
                  </a>
                )}
              </div>
              {submission.nilaiAkhir != null ? (
                <div className="rounded-md bg-bg p-3">
                  <p className="font-mono text-lg text-ink">Nilai: {submission.nilaiAkhir}</p>
                  {submission.feedback && (
                    <p className="mt-1 text-sm text-ink-soft">
                      <span className="font-medium text-ink">Umpan balik dosen: </span>
                      {submission.feedback}
                    </p>
                  )}
                </div>
              ) : (
                <p className="text-xs text-ink-soft">Menunggu penilaian dosen.</p>
              )}
              <div className="border-t border-line pt-3">
                <p className="mb-2 text-xs text-ink-soft">Kumpulkan ulang / ganti file:</p>
                <SubmissionForm kelasId={kelasId} tugasId={tugasId} />
              </div>
            </div>
          ) : (
            <SubmissionForm kelasId={kelasId} tugasId={tugasId} />
          )}
        </Card>
      </div>
    );
  }

  // Dosen/admin: grading view
  type SubmissionWithSkor = Awaited<ReturnType<typeof prisma.tugasSubmission.findMany<{
    where: { tugasId: string };
    include: { skorItems: true };
  }>>>[number];

  let rows: { key: string; label: string; sub: string; submission: SubmissionWithSkor | null }[] = [];

  if (tugas.tipe === "KELOMPOK") {
    const kelompokList = await prisma.kelompok.findMany({
      where: { kelasId },
      include: { anggota: { include: { mahasiswa: true } } },
    });
    const submissions = await prisma.tugasSubmission.findMany({
      where: { tugasId },
      include: { skorItems: true },
    });
    rows = kelompokList.map((k) => ({
      key: k.id,
      label: k.nama,
      sub: k.anggota.map((a) => a.mahasiswa.namaLengkap).join(", "),
      submission: submissions.find((s) => s.kelompokId === k.id) ?? null,
    }));
  } else {
    const enrollments = await prisma.kelasEnrollment.findMany({
      where: { kelasId },
      include: { mahasiswa: true },
    });
    const submissions = await prisma.tugasSubmission.findMany({
      where: { tugasId },
      include: { skorItems: true },
    });
    rows = enrollments.map((e) => ({
      key: e.mahasiswa.id,
      label: e.mahasiswa.namaLengkap,
      sub: e.mahasiswa.nim,
      submission: submissions.find((s) => s.mahasiswaId === e.mahasiswa.id) ?? null,
    }));
  }

  return (
    <div className="space-y-6">
      <TugasHeader tugas={tugas} />
      <div className="space-y-2">
        {rows.map((row) => (
          <Card key={row.key} className="p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-medium text-ink">{row.label}</p>
                <p className="text-xs text-ink-soft">{row.sub}</p>
                {row.submission ? (
                  <div className="mt-2 flex flex-wrap items-center gap-3 text-xs">
                    <span className="text-ink-soft">{formatDateTime(row.submission.submittedAt)}</span>
                    {row.submission.terlambat && <Badge tone="clay">Terlambat</Badge>}
                    {row.submission.fileUrl && (
                      <a
                        href={row.submission.fileUrl}
                        target="_blank"
                        className="flex items-center gap-1 font-medium text-amber hover:underline"
                      >
                        <Download size={12} /> {row.submission.fileName}
                      </a>
                    )}
                    {row.submission.nilaiAkhir != null && (
                      <Badge tone="moss">Nilai: {row.submission.nilaiAkhir}</Badge>
                    )}
                  </div>
                ) : (
                  <p className="mt-2 text-xs text-ink-soft">Belum mengumpulkan</p>
                )}
              </div>
              {row.submission && (
                <GradeForm
                  kelasId={kelasId}
                  submissionId={row.submission.id}
                  rubrik={tugas.rubrik}
                  currentFeedback={row.submission.feedback}
                  currentNilai={row.submission.nilaiAkhir}
                  currentSkor={Object.fromEntries(
                    row.submission.skorItems.map((s) => [s.rubrikKriteriaId, s.skor])
                  )}
                />
              )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

function TugasHeader({
  tugas,
}: {
  tugas: { judul: string; deskripsi: string; tipe: string; deadline: Date };
}) {
  return (
    <div>
      <div className="mb-2 flex items-center gap-2">
        <Badge tone={tugas.tipe === "KELOMPOK" ? "moss" : "amber"}>
          {tugas.tipe === "KELOMPOK" ? <Users size={11} className="mr-1 inline" /> : <UserIcon size={11} className="mr-1 inline" />}
          {tugas.tipe}
        </Badge>
        <span className="text-xs text-ink-soft">Deadline {formatDateTime(tugas.deadline)}</span>
      </div>
      <PageHeader title={tugas.judul} />
      {tugas.deskripsi && <p className="-mt-4 whitespace-pre-line text-sm text-ink-soft">{tugas.deskripsi}</p>}
    </div>
  );
}
