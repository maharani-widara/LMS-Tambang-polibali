import type { LucideIcon } from "lucide-react";
import {
  LayoutGrid,
  BookOpen,
  BarChart3,
  Megaphone,
  Calendar,
  Users,
  UploadCloud,
  UserCircle,
  GraduationCap,
  Target,
  Activity,
  ClipboardList,
  Library,
} from "lucide-react";
import type { Role } from "@/generated/prisma/enums";

export type NavItemDef = {
  href: string;
  label: string;
  icon: LucideIcon;
  roles: Role[];
};

export const navItems: NavItemDef[] = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: LayoutGrid,
    roles: ["ADMIN", "KAPRODI", "DOSEN", "MAHASISWA"],
  },
  {
    href: "/courses",
    label: "Mata Kuliah",
    icon: BookOpen,
    roles: ["ADMIN", "KAPRODI", "DOSEN", "MAHASISWA"],
  },
  {
    href: "/nilai",
    label: "Nilai & CPL",
    icon: BarChart3,
    roles: ["ADMIN", "KAPRODI", "DOSEN", "MAHASISWA"],
  },
  {
    href: "/kalender",
    label: "Kalender Akademik",
    icon: Calendar,
    roles: ["ADMIN", "KAPRODI", "DOSEN", "MAHASISWA"],
  },
  {
    href: "/pengumuman",
    label: "Pengumuman",
    icon: Megaphone,
    roles: ["ADMIN", "KAPRODI", "DOSEN", "MAHASISWA"],
  },
  {
    href: "/bimbingan",
    label: "Bimbingan TA & PKL",
    icon: GraduationCap,
    roles: ["KAPRODI", "DOSEN", "MAHASISWA"],
  },
  {
    href: "/aktivitas",
    label: "Riwayat Aktivitas",
    icon: Activity,
    roles: ["ADMIN", "KAPRODI", "DOSEN", "MAHASISWA"],
  },
  {
    href: "/survei",
    label: "Survei Evaluasi",
    icon: ClipboardList,
    roles: ["ADMIN", "KAPRODI", "DOSEN", "MAHASISWA"],
  },
  {
    href: "/profil",
    label: "Profil Saya",
    icon: UserCircle,
    roles: ["MAHASISWA", "DOSEN"],
  },
  {
    href: "/admin/pengguna",
    label: "Pengguna & Angkatan",
    icon: Users,
    roles: ["ADMIN"],
  },
  {
    href: "/admin/import",
    label: "Import Data",
    icon: UploadCloud,
    roles: ["ADMIN"],
  },
  {
    href: "/admin/matakuliah",
    label: "Katalog Mata Kuliah",
    icon: Library,
    roles: ["ADMIN"],
  },
  {
    href: "/admin/cpl",
    label: "CPL Prodi",
    icon: Target,
    roles: ["ADMIN", "KAPRODI"],
  },
];

export function navForRole(role: Role) {
  return navItems.filter((n) => n.roles.includes(role));
}
