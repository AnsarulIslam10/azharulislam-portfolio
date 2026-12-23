"use client";
import { cn } from "@/lib/utils";

export function Switch({ checked, onCheckedChange, id, "aria-label": ariaLabel }: { checked: boolean; onCheckedChange: (v: boolean) => void; id?: string; "aria-label"?: string }) {
  return (
    <button
      type="button"
      role="switch"
      id={id}
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={() => onCheckedChange(!checked)}
      className={cn("relative h-6 w-11 shrink-0 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2", checked ? "bg-brand" : "bg-input")}
    >
      <span className={cn("absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform", checked && "translate-x-5")} />
    </button>
  );
}
