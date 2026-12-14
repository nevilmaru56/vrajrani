"use client";

import { useSyncExternalStore } from "react";

/* A shared clock for the contact page. It ticks every 15 seconds, and only in
   the browser: the server snapshot is 0, so nothing time-based is prerendered. */
let now = 0;
let timer: ReturnType<typeof setInterval> | undefined;
const subs = new Set<() => void>();

function subscribe(cb: () => void) {
  subs.add(cb);
  if (!timer) {
    now = Date.now();
    timer = setInterval(() => {
      now = Date.now();
      subs.forEach((f) => f());
    }, 15_000);
  }
  return () => {
    subs.delete(cb);
    if (!subs.size && timer) {
      clearInterval(timer);
      timer = undefined;
    }
  };
}

export function useNow() {
  return useSyncExternalStore(
    subscribe,
    () => now || (now = Date.now()),
    () => 0,
  );
}

const noop = () => () => {};
const zone = () => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
};

/* The visitor's IANA time zone, such as "Europe/Berlin". Empty on the server. */
export function useZone() {
  return useSyncExternalStore(noop, zone, () => "");
}
