"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileText, ClipboardCheck, HelpCircle, Calendar, Users, UsersRound, MessagesSquare, Target } from "lucide-react";
import { cn } from "@/lib/utils";

export function CourseTabs({ kelasId, canEdit }: { kelasId: string; canEdit: boolean }) {
  const pathname = usePathname();
  const base = `/courses/${kelasId}`;

  const tabs = [
    { href: `${base}/materi`, label: "Materi", icon: FileText },
    { href: `${base}/tugas`, label: "Tugas", icon: ClipboardCheck },
    { href: `${base}/kuis`, label: "Kuis", icon: HelpCircle },
    { href: `${base}/presensi`, label: "Presensi", icon: Calendar },
    { href: `${base}/forum`, label: "Forum", icon: MessagesSquare },
    ...(canEdit
      ? [
          { href: `${base}/kelompok`, label: "Kelompok", icon: UsersRound },
          { href: `${base}/peserta`, label: "Peserta", icon: Users },
          { href: `${base}/cpmk`, label: "CPMK", icon: Target },
        ]
      : []),
  ];

  return (
    <div className="flex gap-1 border-b border-line">
      {tabs.map((t) => {
        const active = pathname.startsWith(t.href);
        return (
          <Link
            key={t.href}
            href={t.href}
            className={cn(
              "-mb-px flex items-center gap-1.5 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors",
              active ? "border-amber text-amber" : "border-transparent text-ink-soft hover:text-ink"
            )}
          >
            <t.icon size={15} /> {t.label}
          </Link>
        );
      })}
    </div>
  );
}
