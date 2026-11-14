import { json, guard, db, type Env } from "./_shared";
export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const denied = guard(env) || db(env);
  if (denied) return denied;
  const name =
    new URL(request.url).searchParams
      .get("name")
      ?.trim()
      .replace(/\s+/g, " ") || "";
  if (name.length < 3 || name.length > 100)
    return json({ error: "Enter a valid name." }, 400);
  const matching = await env.DB.prepare(
    "SELECT DISTINCT invitation_id FROM guests WHERE name = ? COLLATE NOCASE LIMIT 8",
  )
    .bind(name)
    .all<{ invitation_id: number }>();
  const results = [];
  for (const row of matching.results) {
    const inv = await env.DB.prepare(
      "SELECT id, label FROM invitations WHERE id = ?",
    )
      .bind(row.invitation_id)
      .first<{ id: number; label: string }>();
    const guests = await env.DB.prepare(
      "SELECT name FROM guests WHERE invitation_id = ? ORDER BY id",
    )
      .bind(row.invitation_id)
      .all<{ name: string }>();
    if (inv)
      results.push({
        id: inv.id,
        label: inv.label,
        names: guests.results.map((g) => g.name),
      });
  }
  return json({ results });
};
