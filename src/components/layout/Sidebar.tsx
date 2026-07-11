"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Layers } from "lucide-react";
import { navForRole } from "@/lib/nav";
import type { Role } from "@/generated/prisma/enums";
import { cn } from "@/lib/utils";

const roleLabel: Record<string, string> = {
  ADMIN: "Admin",
  KAPRODI: "Kaprodi",
  DOSEN: "Dosen",
  MAHASISWA: "Mahasiswa",
};

export function Sidebar({
  role,
  userName,
}: {
  role: Role;
  userName: string;
}) {
  const pathname = usePathname();
  const items = navForRole(role);

  return (
    <aside className="flex w-60 shrink-0 flex-col bg-slate p-4">
      <div className="mb-8 mt-2 flex items-center gap-2 px-2">
        <Layers size={22} color="#C9A65C" strokeWidth={2.2} />
        <div>
          <p className="font-display text-sm font-semibold leading-tight text-white">StrataLMS</p>
          <p className="text-[10px] leading-tight text-[#8FA0AB]">D-III Tek. Pertambangan</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1">
        {items.map((item) => {
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-md px-4 py-2.5 text-sm font-medium transition-colors",
                active ? "bg-amber text-white" : "text-[#C9D2D6] hover:bg-slate-soft/60"
              )}
            >
              <item.icon size={17} strokeWidth={2} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-soft pt-4">
        <p className="px-2 text-[10px] uppercase tracking-wide text-[#8FA0AB]">{roleLabel[role]}</p>
        <p className="mt-1 truncate px-2 text-sm text-white">{userName}</p>
      </div>
    </aside>
  );
}
