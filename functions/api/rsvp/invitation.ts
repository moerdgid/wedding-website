import { json, readBody, withOpenRsvp, type Context } from "./_shared";
import { readInvitationToken } from "./_token";

export const onRequestPost = (context: Context) =>
  withOpenRsvp(context, async (sql, secret) => {
    const body = await readBody(context.request);
    const token = body?.id;
    const id = await readInvitationToken(secret, token);
    if (id === null)
      return json({ error: "Please find your invitation again." }, 403);

    const [invitations, guests, mealOptions] = await sql.transaction([
      sql`SELECT label FROM wedding.invitations WHERE id = ${id}`,
      sql`
        SELECT g.id, BTRIM(g.first_name || ' ' || g.last_name) AS name,
          r.attending, r.meal_option_id AS pizza,
          COALESCE(r.gluten_free, false) AS "glutenFree",
          COALESCE(r.vegan, false) AS vegan,
          COALESCE(r.dietary_notes, '') AS "dietaryNotes"
        FROM wedding.guests g
        LEFT JOIN wedding.rsvps r ON r.guest_id = g.id
        WHERE g.invitation_id = ${id}
        ORDER BY g.id
      `,
      sql`
        SELECT id, label
        FROM wedding.meal_options
        WHERE active
        ORDER BY (id = 'no_preference'), id
      `,
    ], { readOnly: true, isolationLevel: "RepeatableRead" });
    if (!invitations.length || !guests.length)
      return json({ error: "Invitation not found." }, 404);

    const activeIds = new Set(mealOptions.map((option) => option.id));
    return json({
      invitation: {
        id: token,
        label: invitations[0].label,
        guests: guests.map((guest) => ({
          ...guest,
          pizza: activeIds.has(guest.pizza) ? guest.pizza : null,
        })),
        mealOptions,
      },
    });
  });
