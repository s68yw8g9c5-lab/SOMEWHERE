// Where a score sits among everyone who played that day: rank 1 = best.
// Ties share a rank. Exact count from the games table (indexed on day, score).
export async function rankFor(sql, day, score) {
  const [r] = await sql`SELECT count(*) FILTER (WHERE score > ${score})::int AS above, count(*)::int AS players
                        FROM games WHERE day = ${day}`;
  const players = Math.max(1, r.players);
  return { rank: Math.min(players, r.above + 1), players };
}
