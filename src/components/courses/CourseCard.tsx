import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { StrataBar } from "@/components/ui/StrataBar";

export function CourseCard({
  kelasId,
  kode,
  nama,
  semester,
  sks,
  progress,
  meta,
}: {
  kelasId: string;
  kode: string;
  nama: string;
  semester: number;
  sks: number;
  progress: number;
  meta?: string;
}) {
  return (
    <Link href={`/courses/${kelasId}`}>
      <Card className="cursor-pointer p-4 transition-shadow hover:shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <Badge tone="amber">{kode}</Badge>
              <span className="text-xs text-ink-soft">
                Semester {semester} · {sks} SKS{meta ? ` · ${meta}` : ""}
              </span>
            </div>
            <h3 className="mt-1.5 font-semibold text-ink">{nama}</h3>
            <div className="mt-3 flex items-center gap-3">
              <div className="flex-1">
                <StrataBar value={progress} />
              </div>
              <span className="w-10 text-right font-mono text-xs text-ink-soft">{progress}%</span>
            </div>
          </div>
          <ChevronRight size={18} className="ml-3 shrink-0 text-ink-soft" />
        </div>
      </Card>
    </Link>
  );
}
