"use client";

import { useState, useTransition } from "react";
import { Bell, CheckCheck } from "lucide-react";
import { markNotifikasiRead, markAllNotifikasiRead } from "@/lib/actions/notifikasi";
import { relativeTime, cn } from "@/lib/utils";

export type NotifItem = {
  id: string;
  judul: string;
  pesan: string;
  link: string | null;
  dibaca: boolean;
  createdAt: string;
};

export function NotificationBell({ notifications }: { notifications: NotifItem[] }) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const unread = notifications.filter((n) => !n.dibaca).length;

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative flex h-9 w-9 items-center justify-center rounded-md text-ink-soft hover:bg-bg hover:text-ink"
        aria-label="Notifikasi"
      >
        <Bell size={18} />
        {unread > 0 && (
          <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-clay px-1 text-[10px] font-medium text-white">
            {unread}
          </span>
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 z-20 mt-2 w-80 rounded-lg border border-line bg-panel shadow-lg">
            <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
              <p className="text-sm font-semibold text-ink">Notifikasi</p>
              {unread > 0 && (
                <button
                  disabled={isPending}
                  onClick={() => startTransition(() => markAllNotifikasiRead())}
                  className="flex items-center gap-1 text-xs text-amber hover:underline"
                >
                  <CheckCheck size={12} /> Tandai semua dibaca
                </button>
              )}
            </div>
            <div className="max-h-96 overflow-y-auto">
              {notifications.length === 0 && (
                <p className="px-4 py-6 text-center text-xs text-ink-soft">Belum ada notifikasi.</p>
              )}
              {notifications.map((n) => (
                <button
                  key={n.id}
                  onClick={() => startTransition(() => markNotifikasiRead(n.id))}
                  className={cn(
                    "block w-full border-b border-line px-4 py-3 text-left last:border-0 hover:bg-bg",
                    !n.dibaca && "bg-amber-soft/30"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-medium text-ink">{n.judul}</p>
                    {!n.dibaca && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber" />}
                  </div>
                  <p className="mt-0.5 line-clamp-2 text-xs text-ink-soft">{n.pesan}</p>
                  <p className="mt-1 text-[10px] text-ink-soft">{relativeTime(n.createdAt)}</p>
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
