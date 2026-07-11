"use client";

import { Send } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { replyThread } from "../actions";

export function ReplyForm({ kelasId, threadId }: { kelasId: string; threadId: string }) {
  return (
    <Card className="p-4">
      <form
        action={async (fd) => {
          await replyThread(kelasId, threadId, fd);
        }}
        className="space-y-2"
      >
        <textarea name="isi" required rows={3} placeholder="Tulis balasan..." className="input" />
        <Button type="submit" size="sm">
          <Send size={13} /> Kirim Balasan
        </Button>
      </form>
    </Card>
  );
}
