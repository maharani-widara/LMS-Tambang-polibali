"use client";

import { useActionState } from "react";
import { AlertCircle, Loader2, LogIn } from "lucide-react";
import { authenticate } from "./actions";
import { Button } from "@/components/ui/Button";

export function LoginForm() {
  const [errorMessage, formAction, isPending] = useActionState(authenticate, undefined);

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label htmlFor="identifier" className="mb-1.5 block text-xs font-medium text-ink-soft">
          Email / NIM / NIP
        </label>
        <input
          id="identifier"
          name="identifier"
          type="text"
          required
          autoFocus
          placeholder="nama@polibali.ac.id atau NIM"
          className="input"
        />
      </div>
      <div>
        <label htmlFor="password" className="mb-1.5 block text-xs font-medium text-ink-soft">
          Kata sandi
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          placeholder="••••••••"
          className="input"
        />
      </div>

      {errorMessage && (
        <div className="flex items-center gap-2 rounded-md bg-clay/10 px-3 py-2 text-xs text-clay">
          <AlertCircle size={14} />
          <span>{errorMessage}</span>
        </div>
      )}

      <Button type="submit" disabled={isPending} className="w-full">
        {isPending ? <Loader2 size={15} className="animate-spin" /> : <LogIn size={15} />}
        Masuk
      </Button>
    </form>
  );
}
