import { json, guard, db, type Env } from "./_shared";
export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const denied = guard(env) || db(env);
  if (denied) return denied;
  const id = Number(new URL(request.url).searchParams.get("id"));
  if (!Number.isSafeInteger(id) || id < 1)
    return json({ error: "Invalid invitation." }, 400);
  const inv = await env.DB.prepare(
    "SELECT id, label FROM invitations WHERE id = ?",
  )
    .bind(id)
    .first<{ id: number; label: string }>();
  if (!inv) return json({ error: "Invitation not found." }, 404);
  const rows = await env.DB.prepare(
    "SELECT id, name, attending, pizza, gluten_free, vegan FROM guests WHERE invitation_id = ? ORDER BY id",
  )
    .bind(id)
    .all<{
      id: number;
      name: string;
      attending: number | null;
      pizza: string | null;
      gluten_free: number;
      vegan: number;
    }>();
  return json({
    invitation: {
      ...inv,
      guests: rows.results.map((g) => ({
        id: g.id,
        name: g.name,
        attending: g.attending === null ? null : Boolean(g.attending),
        pizza: g.pizza,
        glutenFree: Boolean(g.gluten_free),
        vegan: Boolean(g.vegan),
      })),
    },
  });
};
