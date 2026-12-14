import { drainQueue } from "@/lib/server/process";

/* Works through inquiries that were waiting for AI budget. Vercel calls this on a schedule. */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }
  const processed = await drainQueue();
  return Response.json({ processed });
}
