"use client";
import { useCallback, useSyncExternalStore } from "react";

const KEY = "saved-projects";
const listeners = new Set<() => void>();

const read = () => {
  try {
    return localStorage.getItem(KEY) ?? "[]";
  } catch {
    return "[]";
  }
};

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

export function useSaved(id: string): [boolean, () => void] {
  const raw = useSyncExternalStore(subscribe, read, () => "[]");
  const saved = (JSON.parse(raw) as string[]).includes(id);
  const toggle = useCallback(() => {
    try {
      const list = new Set(JSON.parse(read()) as string[]);
      if (list.has(id)) list.delete(id);
      else list.add(id);
      localStorage.setItem(KEY, JSON.stringify([...list]));
      listeners.forEach((l) => l());
    } catch {
      /* storage unavailable */
    }
  }, [id]);
  return [saved, toggle];
}
