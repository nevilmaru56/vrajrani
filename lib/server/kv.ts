// Small key-value store. Uses Upstash Redis when configured (needed on Vercel so
// limits, the queue and approvals survive between requests). Without it, an
// in-memory store is used, which is fine for development only.
const url = process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN;

export const kvConfigured = Boolean(url && token);
// Approvals and queues only work when data persists.
export const kvPersistent = kvConfigured || process.env.NODE_ENV !== "production";

type Mem = {
  data: Map<string, { v: string; exp: number }>;
  lists: Map<string, string[]>;
};
const g = globalThis as unknown as { __kv?: Mem };
const mem: Mem = (g.__kv ??= { data: new Map(), lists: new Map() });

async function cmd(args: (string | number)[]): Promise<unknown> {
  const res = await fetch(url as string, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(args),
    cache: "no-store",
  });
  const json = (await res.json()) as { result?: unknown; error?: string };
  if (json.error) throw new Error(json.error);
  return json.result;
}

export async function kvGet(key: string): Promise<string | null> {
  if (kvConfigured) return ((await cmd(["GET", key])) as string | null) ?? null;
  const hit = mem.data.get(key);
  if (!hit || (hit.exp && hit.exp < Date.now())) return null;
  return hit.v;
}

export async function kvSet(key: string, value: string, ttlSeconds: number) {
  if (kvConfigured) {
    await cmd(["SET", key, value, "EX", ttlSeconds]);
    return;
  }
  mem.data.set(key, { v: value, exp: Date.now() + ttlSeconds * 1000 });
}

export async function kvIncr(key: string, ttlSeconds: number): Promise<number> {
  if (kvConfigured) {
    const n = Number(await cmd(["INCR", key]));
    if (n === 1) await cmd(["EXPIRE", key, ttlSeconds]);
    return n;
  }
  const cur = Number(await kvGet(key)) || 0;
  const hit = mem.data.get(key);
  const exp = hit?.exp ?? Date.now() + ttlSeconds * 1000;
  mem.data.set(key, { v: String(cur + 1), exp });
  return cur + 1;
}

export async function kvPush(list: string, value: string) {
  if (kvConfigured) {
    await cmd(["LPUSH", list, value]);
    return;
  }
  mem.lists.set(list, [value, ...(mem.lists.get(list) ?? [])]);
}

export async function kvPop(list: string): Promise<string | null> {
  if (kvConfigured) return ((await cmd(["RPOP", list])) as string | null) ?? null;
  const items = mem.lists.get(list) ?? [];
  const out = items.pop() ?? null;
  mem.lists.set(list, items);
  return out;
}
