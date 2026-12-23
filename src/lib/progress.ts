import { useSyncExternalStore } from "react";

import type { Stop } from "@/content/lessons";

const STORAGE_KEY = "redes-interativas:missoes";
const NONE: ReadonlySet<string> = new Set();

const listeners = new Set<() => void>();
let current: ReadonlySet<string> | null = null;

function load(): ReadonlySet<string> {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(stored) ? new Set(stored.filter((id) => typeof id === "string")) : NONE;
  } catch {
    // Storage may be blocked or corrupted: progress then lasts only for this visit.
    return NONE;
  }
}

const getSnapshot = () => (current ??= load());

function publish(next: ReadonlySet<string>) {
  current = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  const onStorage = ({ key }: StorageEvent) => {
    if (key === STORAGE_KEY || key === null) publish(load());
  };
  listeners.add(listener);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function completeMission(id: string) {
  const completed = getSnapshot();
  if (completed.has(id)) return;
  const next = new Set(completed).add(id);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...next]));
  } catch {
    // Same as in load(): keep going without persistence.
  }
  publish(next);
}

export const useCompletedMissions = () => useSyncExternalStore(subscribe, getSnapshot, () => NONE);

export const isLessonComplete = ({ explore }: Stop, completed: ReadonlySet<string>) =>
  explore !== undefined && explore.missions.every(({ id }) => completed.has(id));
