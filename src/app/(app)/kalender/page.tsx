import Link from "next/link";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { id as localeId } from "date-fns/locale";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { AgendaForm } from "./AgendaForm";

type CalEvent = {
  id: string;
  date: Date;
  judul: string;
  tone: "amber" | "moss" | "clay" | "slate";
  link?: string;
};

const TIPE_TONE: Record<string, CalEvent["tone"]> = {
  KULIAH: "slate",
  DEADLINE_TUGAS: "clay",
  KUIS: "amber",
  UTS: "moss",
  UAS: "moss",
  LIBUR: "slate",
  YUDISIUM: "moss",
  LAINNYA: "amber",
};

export default async function KalenderPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string }>;
}) {
  const session = await requireSession();
  const { month } = await searchParams;
  const anchor = month ? new Date(`${month}-01`) : new Date();
  const monthStart = startOfMonth(anchor);
  const monthEnd = endOfMonth(anchor);
  const gridStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const gridEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: gridStart, end: gridEnd });

  let myKelasIds: string[] = [];

  if (session.user.role === "MAHASISWA") {
    const mahasiswa = await prisma.mahasiswa.findUnique({
      where: { userId: session.user.id },
      include: { enrollments: true },
    });
    myKelasIds = mahasiswa?.enrollments.map((e) => e.kelasId) ?? [];
  } else if (session.user.role === "DOSEN") {
    const dosen = await prisma.dosen.findUnique({
      where: { userId: session.user.id },
      include: { kelasDiampu: true },
    });
    myKelasIds = dosen?.kelasDiampu.map((k) => k.id) ?? [];
  }

  const kelasScope =
    session.user.role === "ADMIN" || session.user.role === "KAPRODI"
      ? undefined
      : { OR: [{ kelasId: null }, { kelasId: { in: myKelasIds } }] };

  const events = await prisma.kalenderEvent.findMany({
    where: { tanggalMulai: { gte: gridStart, lte: gridEnd }, ...kelasScope },
    include: { kelas: { include: { mataKuliah: true } } },
  });

  const kelasTugasKuisScope =
    session.user.role === "ADMIN" || session.user.role === "KAPRODI" ? {} : { kelasId: { in: myKelasIds } };

  const [tugasList, kuisList, pertemuanList] = await Promise.all([
    prisma.tugas.findMany({
      where: { deadline: { gte: gridStart, lte: gridEnd }, ...kelasTugasKuisScope },
      include: { kelas: { include: { mataKuliah: true } } },
    }),
    prisma.kuis.findMany({
      where: { waktuMulai: { gte: gridStart, lte: gridEnd }, ...kelasTugasKuisScope },
      include: { kelas: { include: { mataKuliah: true } } },
    }),
    prisma.pertemuan.findMany({
      where: { tanggal: { gte: gridStart, lte: gridEnd }, ...kelasTugasKuisScope },
      include: { kelas: { include: { mataKuliah: true } } },
    }),
  ]);

  const calEvents: CalEvent[] = [
    ...events.map((e) => ({
      id: e.id,
      date: e.tanggalMulai,
      judul: e.kelas ? `${e.kelas.mataKuliah.kode}: ${e.judul}` : e.judul,
      tone: TIPE_TONE[e.tipe] ?? "amber",
    })),
    ...tugasList.map((t) => ({
      id: `tugas-${t.id}`,
      date: t.deadline,
      judul: `Deadline: ${t.judul}`,
      tone: "clay" as const,
      link: `/courses/${t.kelasId}/tugas/${t.id}`,
    })),
    ...kuisList.map((k) => ({
      id: `kuis-${k.id}`,
      date: k.waktuMulai,
      judul: `Kuis: ${k.judul}`,
      tone: "amber" as const,
      link: `/courses/${k.kelasId}/kuis/${k.id}`,
    })),
    ...pertemuanList
      .filter((p) => p.tanggal)
      .map((p) => ({
        id: `pertemuan-${p.id}`,
        date: p.tanggal as Date,
        judul: `${p.kelas.mataKuliah.kode}: P${p.nomor} ${p.judul}${p.videoConfLink ? " (video)" : ""}`,
        tone: "slate" as const,
        link: `/courses/${p.kelasId}/materi`,
      })),
  ];

  const prevMonth = format(addMonths(anchor, -1), "yyyy-MM");
  const nextMonth = format(addMonths(anchor, 1), "yyyy-MM");
  const canCreate = ["ADMIN", "KAPRODI", "DOSEN"].includes(session.user.role);

  let myKelasOptions: { id: string; label: string }[] = [];
  if (session.user.role === "DOSEN") {
    const dosen = await prisma.dosen.findUnique({
      where: { userId: session.user.id },
      include: { kelasDiampu: { include: { mataKuliah: true } } },
    });
    myKelasOptions = (dosen?.kelasDiampu ?? []).map((k) => ({ id: k.id, label: `${k.mataKuliah.kode} — ${k.mataKuliah.nama}` }));
  } else if (session.user.role === "ADMIN" || session.user.role === "KAPRODI") {
    const all = await prisma.kelas.findMany({ include: { mataKuliah: true } });
    myKelasOptions = all.map((k) => ({ id: k.id, label: `${k.mataKuliah.kode} — ${k.mataKuliah.nama}` }));
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Kalender Akademik"
        subtitle={format(anchor, "MMMM yyyy", { locale: localeId })}
        action={
          <div className="flex items-center gap-2">
            <Link href={`/kalender?month=${prevMonth}`} className="rounded-md border border-line p-2 text-ink-soft hover:text-ink">
              <ChevronLeft size={15} />
            </Link>
            <Link href={`/kalender?month=${nextMonth}`} className="rounded-md border border-line p-2 text-ink-soft hover:text-ink">
              <ChevronRight size={15} />
            </Link>
          </div>
        }
      />

      {canCreate && <AgendaForm kelasOptions={myKelasOptions} />}

      <Card className="overflow-hidden">
        <div className="grid grid-cols-7 border-b border-line bg-bg text-center text-xs font-medium text-ink-soft">
          {["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"].map((d) => (
            <div key={d} className="py-2">
              {d}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7">
          {days.map((day) => {
            const dayEvents = calEvents.filter((e) => isSameDay(e.date, day));
            const inMonth = isSameMonth(day, anchor);
            const isToday = isSameDay(day, new Date());
            return (
              <div
                key={day.toISOString()}
                className={`min-h-24 border-b border-r border-line p-1.5 last:border-r-0 ${inMonth ? "" : "bg-bg/50"}`}
              >
                <span
                  className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-xs ${
                    isToday ? "bg-amber text-white" : inMonth ? "text-ink" : "text-ink-soft/50"
                  }`}
                >
                  {format(day, "d")}
                </span>
                <div className="mt-1 space-y-0.5">
                  {dayEvents.slice(0, 3).map((e) =>
                    e.link ? (
                      <Link key={e.id} href={e.link} className="block">
                        <Badge tone={e.tone} className="block truncate text-left">
                          {e.judul}
                        </Badge>
                      </Link>
                    ) : (
                      <Badge key={e.id} tone={e.tone} className="block truncate text-left">
                        {e.judul}
                      </Badge>
                    )
                  )}
                  {dayEvents.length > 3 && (
                    <p className="text-[10px] text-ink-soft">+{dayEvents.length - 3} lagi</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
