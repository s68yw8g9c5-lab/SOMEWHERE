// Search-engine pages, built on request so a new one appears by itself each day:
//   /day/N                   riddles, hints and answers for a day that is over
//   /movie-location-riddles  what the game is, plus the list of past days
//   /sitemap.xml             every page above, for Google
import { dayPage, notReadyPage, landingPage, sitemap, isPublic, html, LANDING } from "../../lib/pages.mjs";

export default async (req) => {
  const path = new URL(req.url).pathname.replace(/\/+$/, "") || "/";
  if (path === "/sitemap.xml") return html(sitemap(), { type: "application/xml; charset=utf-8" });
  if (path === LANDING) return html(landingPage());
  const m = path.match(/^\/day\/(\d{1,4})$/);
  if (m && isPublic(Number(m[1]))) return html(dayPage(Number(m[1])), { cacheSeconds: 3600 });
  return html(notReadyPage(m ? Number(m[1]) : NaN), { status: 404, cacheSeconds: 60 });
};

export const config = { path: ["/sitemap.xml", "/movie-location-riddles", "/day/*"], method: "GET" };
