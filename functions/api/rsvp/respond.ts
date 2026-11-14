import { json, guard, db, type Env } from "./_shared";
type Answer = {
  id: number;
  attending: boolean;
  pizza: string | null;
  glutenFree: boolean;
  vegan: boolean;
};
export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const denied = guard(env) || db(env);
  if (denied) return denied;
  let payload: { invitationId?: number; guests?: Answer[] };
  try {
    payload = await request.json();
  } catch {
    return json({ error: "Invalid request." }, 400);
  }
  const id = payload.invitationId;
  if (
    typeof id !== "number" ||
    !Number.isSafeInteger(id) ||
    !Array.isArray(payload.guests) ||
    !payload.guests.length ||
    payload.guests.length > 20
  )
    return json({ error: "Invalid responses." }, 400);
  const existing = await env.DB.prepare(
    "SELECT id FROM guests WHERE invitation_id = ? ORDER BY id",
  )
    .bind(id)
    .all<{ id: number }>();
  if (
    existing.results.length !== payload.guests.length ||
    new Set(payload.guests.map((g) => g.id)).size !== existing.results.length ||
    !payload.guests.every((g) => existing.results.some((e) => e.id === g.id))
  )
    return json({ error: "Guest list mismatch." }, 400);
  const allowed = ["pizza_1", "pizza_2", "pizza_3", "no_preference"];
  if (
    !payload.guests.every(
      (g) =>
        typeof g.attending === "boolean" &&
        typeof g.glutenFree === "boolean" &&
        typeof g.vegan === "boolean" &&
        (!g.attending ||
          (typeof g.pizza === "string" && allowed.includes(g.pizza))),
    )
  )
    return json({ error: "Please complete each guest response." }, 400);
  await env.DB.batch(
    payload.guests.map((g) =>
      env.DB.prepare(
        "UPDATE guests SET attending = ?, pizza = ?, gluten_free = ?, vegan = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND invitation_id = ?",
      ).bind(
        g.attending ? 1 : 0,
        g.attending ? g.pizza : null,
        g.attending && g.glutenFree ? 1 : 0,
        g.attending && g.vegan ? 1 : 0,
        g.id,
        id,
      ),
    ),
  );
  return json({ ok: true });
};
