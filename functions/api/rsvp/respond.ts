import { json, readBody, withOpenRsvp, type Context } from "./_shared";
import { readInvitationToken } from "./_token";

type Answer = {
  id: number;
  attending: boolean;
  pizza: string | null;
  gluten_free: boolean;
  vegan: boolean;
  dietary_notes: string | null;
};

export const onRequestPost = (context: Context) =>
  withOpenRsvp(context, async (sql, secret) => {
    const body = await readBody(context.request);
    const id = await readInvitationToken(secret, body?.invitationId);
    if (id === null)
      return json({ error: "Please find your invitation again." }, 403);

    const submitted = body?.guests;
    if (!Array.isArray(submitted) || submitted.length < 1 || submitted.length > 20)
      return json({ error: "Invalid responses." }, 400);

    const answers: Answer[] = [];
    const seen = new Set<number>();
    for (const guest of submitted) {
      if (!guest || typeof guest !== "object" ||
        !Number.isInteger(guest.id) || guest.id < 1 || guest.id > 2147483647 ||
        seen.has(guest.id) ||
        typeof guest.attending !== "boolean" ||
        typeof guest.glutenFree !== "boolean" ||
        typeof guest.vegan !== "boolean" ||
        (guest.attending && (typeof guest.pizza !== "string" ||
          !guest.pizza.length || guest.pizza.length > 100)))
        return json({ error: "Please complete each guest response." }, 400);
      if (guest.attending && typeof guest.dietaryNotes !== "string")
        return json({ error: "Please refresh the page and try again." }, 400);
      if (guest.attending && guest.dietaryNotes.length > 150)
        return json({ error: "Please keep food allergies to 150 characters or fewer." }, 400);
      seen.add(guest.id);
      answers.push({
        id: guest.id,
        attending: guest.attending,
        pizza: guest.attending ? guest.pizza : null,
        gluten_free: guest.attending && guest.glutenFree,
        vegan: guest.attending && guest.vegan,
        dietary_notes: guest.attending ? guest.dietaryNotes.trim() || null : null,
      });
    }

    // Validate the complete invitation and save every response in one atomic statement.
    const saved = await sql`
      WITH submitted AS (
        SELECT * FROM JSONB_TO_RECORDSET(${JSON.stringify(answers)}::jsonb)
          AS a(id integer, attending boolean, pizza text, gluten_free boolean, vegan boolean, dietary_notes text)
      ), expected AS (
        SELECT id FROM wedding.guests WHERE invitation_id = ${id}
      ), valid AS (
        SELECT 1
        WHERE (SELECT COUNT(*) FROM expected) = (SELECT COUNT(*) FROM submitted)
          AND NOT EXISTS (
            SELECT 1 FROM submitted s WHERE NOT EXISTS (
              SELECT 1 FROM expected e WHERE e.id = s.id
            )
          )
          AND NOT EXISTS (
            SELECT 1 FROM submitted s WHERE s.attending AND NOT EXISTS (
              SELECT 1 FROM wedding.meal_options m WHERE m.id = s.pizza AND m.active
            )
          )
          AND EXISTS (
            SELECT 1 FROM wedding.settings
            WHERE id = 1 AND rsvp_status = 'open'
              AND (rsvp_deadline IS NULL OR
                (NOW() AT TIME ZONE 'America/Detroit')::date <= rsvp_deadline)
          )
      )
      INSERT INTO wedding.rsvps
        (guest_id, attending, meal_option_id, gluten_free, vegan, dietary_notes, updated_at)
      SELECT s.id, s.attending, s.pizza, s.gluten_free, s.vegan, s.dietary_notes, NOW()
      FROM submitted s CROSS JOIN valid
      ORDER BY s.id
      ON CONFLICT (guest_id) DO UPDATE SET
        attending = EXCLUDED.attending,
        meal_option_id = EXCLUDED.meal_option_id,
        gluten_free = EXCLUDED.gluten_free,
        vegan = EXCLUDED.vegan,
        dietary_notes = EXCLUDED.dietary_notes,
        updated_at = EXCLUDED.updated_at
      RETURNING guest_id
    `;
    if (saved.length !== answers.length)
      return json({
        error: "The invitation, menu or RSVP availability has changed. Please find your invitation again.",
      }, 409);
    return json({ ok: true });
  });
