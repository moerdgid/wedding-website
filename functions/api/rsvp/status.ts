import { database, json, status, type Context } from "./_shared";

export const onRequestGet = async ({ env }: Context) => {
  try {
    const sql = database(env);
    return json({ status: sql ? await status(sql) : "coming_soon" });
  } catch {
    console.error("Wedding RSVP status unavailable");
    return json({ status: "coming_soon" });
  }
};
