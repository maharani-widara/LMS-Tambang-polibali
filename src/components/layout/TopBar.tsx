import { LogOut } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { signOut } from "@/auth";
import { NotificationBell } from "./NotificationBell";

export async function TopBar({ userId, userName }: { userId: string; userName: string }) {
  const notifications = await prisma.notifikasi.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 15,
  });

  return (
    <header className="flex h-14 shrink-0 items-center justify-end gap-2 border-b border-line bg-panel px-6">
      <NotificationBell
        notifications={notifications.map((n) => ({
          id: n.id,
          judul: n.judul,
          pesan: n.pesan,
          link: n.link,
          dibaca: n.dibaca,
          createdAt: n.createdAt.toISOString(),
        }))}
      />
      <div className="mx-1 h-6 w-px bg-line" />
      <span className="hidden text-sm text-ink-soft sm:inline">{userName}</span>
      <form
        action={async () => {
          "use server";
          await signOut({ redirectTo: "/login" });
        }}
      >
        <button
          type="submit"
          className="flex h-9 w-9 items-center justify-center rounded-md text-ink-soft hover:bg-bg hover:text-clay"
          aria-label="Keluar"
        >
          <LogOut size={17} />
        </button>
      </form>
    </header>
  );
}
