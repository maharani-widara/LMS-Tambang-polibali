import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type BadgeTone = "amber" | "moss" | "clay" | "slate" | "line";

const toneClasses: Record<BadgeTone, string> = {
  amber: "bg-amber-soft text-amber",
  moss: "bg-moss/15 text-moss",
  clay: "bg-clay/15 text-clay",
  slate: "bg-slate text-white",
  line: "bg-bg text-ink-soft",
};

export function Badge({
  tone = "amber",
  className,
  ...props
}: HTMLAttributes<HTMLSpanElement> & { tone?: BadgeTone }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded px-2 py-0.5 font-mono text-xs",
        toneClasses[tone],
        className
      )}
      {...props}
    />
  );
}
