export interface Env {
  DB: D1Database;
  RSVP_STATUS?: string;
}
export const json = (value: unknown, status = 200) =>
  Response.json(value, {
    status,
    headers: {
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
export function status(env: Env) {
  return env.RSVP_STATUS === "open" || env.RSVP_STATUS === "closed"
    ? env.RSVP_STATUS
    : "coming_soon";
}
export function guard(env: Env) {
  return status(env) === "open"
    ? null
    : json({ error: "RSVPs are not currently accepting responses." }, 403);
}
export function db(env: Env) {
  return env.DB
    ? null
    : json({ error: "RSVP service is not configured." }, 503);
}
