import { neon } from "@neondatabase/serverless";

export interface Env {
  DATABASE_URL?: string;
  RSVP_TOKEN_SECRET?: string;
}

export type Context = { env: Env; request: Request };
export type RSVPStatus = "coming_soon" | "open" | "closed";

export const json = (value: unknown, status = 200) =>
  Response.json(value, {
    status,
    headers: {
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
    },
  });

export function database(env: Env) {
  if (!env.DATABASE_URL || !env.RSVP_TOKEN_SECRET || env.RSVP_TOKEN_SECRET.length < 32)
    return null;
  return neon(env.DATABASE_URL);
}

export type Sql = NonNullable<ReturnType<typeof database>>;

export async function status(sql: Sql): Promise<RSVPStatus> {
  const [settings] = await sql`
    SELECT CASE
      WHEN rsvp_status = 'open' AND rsvp_deadline IS NOT NULL
        AND (NOW() AT TIME ZONE 'America/Detroit')::date > rsvp_deadline
      THEN 'closed'
      ELSE rsvp_status
    END AS status
    FROM wedding.settings WHERE id = 1
  `;
  return settings?.status === "open" || settings?.status === "closed"
    ? settings.status
    : "coming_soon";
}

export async function withOpenRsvp(
  { env, request }: Context,
  action: (sql: Sql, secret: string) => Promise<Response>,
) {
  try {
    const origin = request.headers.get("Origin");
    if (origin && origin !== new URL(request.url).origin)
      return json({ error: "Invalid request origin." }, 403);
    const sql = database(env);
    if (!sql) return json({ error: "RSVP service is unavailable." }, 503);
    if (await status(sql) !== "open")
      return json({ error: "RSVPs are not currently accepting responses." }, 403);
    return await action(sql, env.RSVP_TOKEN_SECRET!);
  } catch {
    console.error("Wedding RSVP request failed");
    return json({ error: "RSVP service is unavailable. Please try again." }, 503);
  }
}

export async function readBody(request: Request): Promise<Record<string, unknown> | null> {
  try {
    if (!request.headers.get("Content-Type")?.toLowerCase().startsWith("application/json"))
      return null;
    const reader = request.body?.getReader();
    if (!reader) return null;
    const decoder = new TextDecoder();
    let text = "";
    let size = 0;
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 16000) {
        await reader.cancel();
        return null;
      }
      text += decoder.decode(value, { stream: true });
    }
    text += decoder.decode();
    const body = JSON.parse(text);
    return body && typeof body === "object" && !Array.isArray(body) ? body : null;
  } catch {
    return null;
  }
}
