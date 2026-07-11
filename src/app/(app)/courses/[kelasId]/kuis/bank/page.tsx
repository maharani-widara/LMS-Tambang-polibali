import { redirect } from "next/navigation";
import { Trash2 } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getKelasContext } from "@/lib/access";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { SoalForm } from "./SoalForm";
import { deleteSoal } from "./actions";

export default async function BankSoalPage({ params }: { params: Promise<{ kelasId: string }> }) {
  const { kelasId } = await params;
  const { canEdit } = await getKelasContext(kelasId);
  if (!canEdit) redirect(`/courses/${kelasId}/kuis`);

  const soalList = await prisma.soal.findMany({ where: { kelasId }, orderBy: { createdAt: "desc" } });

  return (
    <div className="space-y-6">
      <PageHeader title="Bank Soal" subtitle="Soal dapat dipakai ulang untuk beberapa kuis." />
      <SoalForm kelasId={kelasId} />
      <div className="space-y-2">
        {soalList.map((s) => {
          const opsi: string[] = s.pilihan ? JSON.parse(s.pilihan) : [];
          return (
            <Card key={s.id} className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="mb-1.5 flex items-center gap-2">
                    <Badge tone={s.tipe === "PILIHAN_GANDA" ? "amber" : "moss"}>
                      {s.tipe === "PILIHAN_GANDA" ? "PG" : "Esai"}
                    </Badge>
                    <span className="text-xs text-ink-soft">Bobot {s.bobot}</span>
                  </div>
                  <p className="text-sm text-ink">{s.pertanyaan}</p>
                  {opsi.length > 0 && (
                    <ul className="mt-2 space-y-0.5">
                      {opsi.map((o, i) => (
                        <li
                          key={i}
                          className={`text-xs ${String(i) === s.jawabanBenar ? "font-medium text-moss" : "text-ink-soft"}`}
                        >
                          {String(i) === s.jawabanBenar ? "✓ " : "· "}
                          {o}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <form action={deleteSoal.bind(null, kelasId, s.id)}>
                  <button className="rounded p-1 text-ink-soft hover:bg-clay/10 hover:text-clay">
                    <Trash2 size={14} />
                  </button>
                </form>
              </div>
            </Card>
          );
        })}
        {soalList.length === 0 && (
          <Card className="p-6 text-center text-sm text-ink-soft">Belum ada soal di bank soal.</Card>
        )}
      </div>
    </div>
  );
}
