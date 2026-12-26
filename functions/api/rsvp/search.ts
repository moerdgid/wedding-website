import { json, readBody, withOpenRsvp, type Context } from "./_shared";
import { issueInvitationToken } from "./_token";

export const onRequestPost = (context: Context) =>
  withOpenRsvp(context, async (sql, secret) => {
    const body = await readBody(context.request);
    const name = typeof body?.name === "string"
      ? body.name.trim().replace(/\s+/g, " ")
      : "";
    if (name.length < 3 || name.length > 100)
      return json({ error: "Enter a valid first and last name." }, 400);

    const rows = await sql`
      WITH matching AS (
        SELECT DISTINCT i.id, i.label
        FROM wedding.guests g
        JOIN wedding.invitations i ON i.id = g.invitation_id
        WHERE LOWER(REGEXP_REPLACE(BTRIM(g.first_name || ' ' || g.last_name), '[[:space:]]+', ' ', 'g')) = LOWER(${name})
          AND NOT g.is_plus_one
        ORDER BY i.id
        LIMIT 8
      )
      SELECT m.id, m.label,
        ARRAY_AGG(BTRIM(g.first_name || ' ' || g.last_name) ORDER BY g.id) AS names
      FROM matching m
      JOIN wedding.guests g ON g.invitation_id = m.id
      GROUP BY m.id, m.label
      ORDER BY m.id
    `;
    const results = await Promise.all(rows.map(async (row) => ({
      id: await issueInvitationToken(secret, row.id),
      label: row.label,
      names: row.names,
    })));
    return json({ results });
  });
