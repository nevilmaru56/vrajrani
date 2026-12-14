import { kvIncr } from "@/lib/server/kv";

const num = (v: string | undefined, d: number) => {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : d;
};

// Every limit is adjustable in the environment, so you stay in control of cost.
export const LIMITS = {
  perIpPerHour: num(process.env.LIMIT_PER_IP_HOUR, 5),
  perEmailPerDay: num(process.env.LIMIT_PER_EMAIL_DAY, 3),
  aiPerDay: num(process.env.AI_DAILY_LIMIT, 25),
  aiPerMinute: num(process.env.AI_PER_MINUTE, 3),
  queueBatch: num(process.env.AI_QUEUE_BATCH, 5),
};

const hour = () => Math.floor(Date.now() / 3_600_000);
const minute = () => Math.floor(Date.now() / 60_000);
const day = () => new Date().toISOString().slice(0, 10);

/* Stops one visitor from sending the form again and again. */
export async function checkSubmitLimits(ip: string, email: string) {
  const byIp = await kvIncr(`rl:ip:${ip}:${hour()}`, 3600);
  if (byIp > LIMITS.perIpPerHour) return false;
  const byEmail = await kvIncr(`rl:email:${email.toLowerCase()}:${day()}`, 86400);
  return byEmail <= LIMITS.perEmailPerDay;
}

/* Claims one AI estimate. Returns false when today's budget or this minute's
   pace is used up, so the request waits in the queue instead. */
export async function takeAiSlot() {
  const perMinute = await kvIncr(`ai:min:${minute()}`, 120);
  if (perMinute > LIMITS.aiPerMinute) return false;
  const perDay = await kvIncr(`ai:day:${day()}`, 90_000);
  return perDay <= LIMITS.aiPerDay;
}
