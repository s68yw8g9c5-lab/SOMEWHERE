// GET /api/rank?day=N&player=P : this player's current place on the day's board.
// The result screen asks again on each visit, so an early finisher's "Top 10%"
// keeps up as more people play.
import { db } from "../../lib/db.mjs";
import { json, validPlayer, fail } from "../../lib/http.mjs";
import { rankFor } from "../../lib/rank.mjs";

export default async (req) => {
  const q = new URL(req.url).searchParams;
  const day = Number(q.get("day")), player = q.get("player");
  if (!Number.isInteger(day) || day < 1 || !validPlayer(player)) return json({ error: "bad request" }, { status: 400 });
  try {
    const sql = await db();
    const [g] = await sql`SELECT score FROM games WHERE day = ${day} AND player = ${player}`;
    if (!g) return json({ error: "not played" }, { status: 404 });
    return json({ day, score: g.score, ...(await rankFor(sql, day, g.score)) });
  } catch (e) { return fail(e); }
};

export const config = { path: "/api/rank", method: "GET" };
