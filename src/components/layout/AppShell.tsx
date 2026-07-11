import type { Role } from "@/generated/prisma/enums";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";

export async function AppShell({
  role,
  userId,
  userName,
  children,
}: {
  role: Role;
  userId: string;
  userName: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen w-full">
      <Sidebar role={role} userName={userName} />
      <div className="flex flex-1 flex-col overflow-hidden">
        <TopBar userId={userId} userName={userName} />
        <main className="flex-1 overflow-y-auto p-8">
          <div className="mx-auto max-w-5xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
