// Plain HTML pages for search engines (and people who search "Somewhere answers").
// Only days that are over get a page: today's and future riddles never appear here.
import { dayNumber, dateFor, LEVELS, ROUNDS } from "../public/game.js";
import { puzzlesFor, isOpen } from "./puzzles.mjs";

export const SITE = "https://somewheredaily.com";
export const LANDING = "/movie-location-riddles";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmt = (n) => n.toLocaleString("en-US");

// The newest day whose answers can be shown (0 if none yet).
export function lastClosedDay(now = Date.now()) {
  let d = dayNumber(now) - 1;
  while (d >= 1 && isOpen(d, now)) d--;
  return d;
}
export const isPublic = (day, now = Date.now()) => Number.isInteger(day) && day >= 1 && day <= lastClosedDay(now);

const longDate = (day) => dateFor(day).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
const shortDate = (day) => dateFor(day).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
export const isoDate = (day) => dateFor(day).toISOString().slice(0, 10);

// "🎬 Superman" -> { kind: "movie", title: "Superman" }
export function source(p) {
  const from = String(p.from || "");
  return { kind: from.startsWith("📖") ? "book" : "movie", title: from.replace(/^\p{Extended_Pictographic}\uFE0F?\s*/u, "").trim() };
}
const verse = (s) => esc(s).split(" / ").join("<br>");

export function html(body, { status = 200, cacheSeconds = 600, type = "text/html; charset=utf-8" } = {}) {
  return new Response(body, {
    status,
    headers: {
      "content-type": type,
      "netlify-cdn-cache-control": `public, s-maxage=${cacheSeconds}, stale-while-revalidate=${cacheSeconds}`,
      "cache-control": "public, max-age=300",
    },
  });
}

const CSS = `
:root{--bg:#f5efe2;--surface:#fffdf8;--ink:#3f3224;--muted:#857561;--line:#e3d7bd;--primary:#2f4a35;--accent:#ee7a3b;--sea:#a9cbc0;
--easy-bg:#e3eedc;--easy-fg:#3f6a3f;--med-bg:#fbe7c8;--med-fg:#94591a;--hard-bg:#3f3224;--hard-fg:#f5e3bd;color-scheme:light}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.6 Nunito,system-ui,sans-serif;-webkit-font-smoothing:antialiased}
a{color:var(--primary)}
.wrap{max-width:760px;margin:0 auto;padding:20px 16px 56px}
.top{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:26px}
.brand{display:flex;align-items:center;gap:10px;text-decoration:none;color:var(--ink);font:600 22px/1 Fredoka,Nunito,sans-serif}
.brand img{width:30px;height:30px}
.btn{display:inline-block;background:var(--primary);color:#fff;text-decoration:none;font:700 16px Nunito,sans-serif;padding:12px 22px;border-radius:999px;box-shadow:0 3px 0 #1d3123}
.btn.small{padding:8px 16px;font-size:14px}
.btn:hover{background:#1d3123}
h1{font:600 clamp(30px,6vw,42px)/1.1 Fredoka,Nunito,sans-serif;margin:0 0 8px;letter-spacing:-.01em;text-wrap:balance}
h2{font:600 24px/1.2 Fredoka,Nunito,sans-serif;margin:34px 0 12px}
.sub{color:var(--muted);font-weight:600;margin:0 0 18px}
.lede{font-size:18px;margin:0 0 22px}
.card{background:var(--surface);border-radius:22px;padding:20px 22px;margin:0 0 16px;box-shadow:0 4px 0 var(--line),0 12px 30px rgba(40,60,50,.10)}
.meta{display:flex;flex-wrap:wrap;align-items:center;gap:8px;font-size:14px;font-weight:700;color:var(--muted);margin-bottom:10px}
.lv{border-radius:999px;padding:2px 10px;font-size:13px}
.lv.easy{background:var(--easy-bg);color:var(--easy-fg)}.lv.medium{background:var(--med-bg);color:var(--med-fg)}.lv.hard{background:var(--hard-bg);color:var(--hard-fg)}
.verse{font-weight:700;font-size:18px;line-height:1.5;margin:0 0 12px}
details{border-top:1px solid var(--line);padding:10px 0 0;margin-top:10px}
summary{cursor:pointer;font-weight:800;color:var(--primary)}
details p{margin:8px 0 0}
.answer{font:600 22px/1.25 Fredoka,Nunito,sans-serif;color:var(--ink)}
.fact{color:var(--muted);font-style:italic}
.cta{background:var(--primary);color:#fff;border-radius:22px;padding:22px;margin:28px 0;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px}
.cta p{margin:0;font-weight:700;font-size:18px}
.cta .btn{background:var(--accent);box-shadow:0 3px 0 #b5561f}
.pager{display:flex;justify-content:space-between;gap:12px;margin:26px 0;font-weight:800}
.days{list-style:none;padding:0;margin:0}
.days li{background:var(--surface);border-radius:16px;margin:0 0 10px;box-shadow:0 3px 0 var(--line)}
.days a{display:block;padding:14px 18px;text-decoration:none;color:var(--ink)}
.days b{font:600 19px Fredoka,Nunito,sans-serif;color:var(--primary)}
.days span{display:block;color:var(--muted);font-size:15px}
ol.steps{padding-left:22px}ol.steps li{margin:0 0 8px}
.scout{float:right;width:120px;margin:0 0 10px 16px}
footer{margin-top:40px;color:var(--muted);font-size:14px;border-top:1px solid var(--line);padding-top:16px}
@media (max-width:520px){.scout{width:84px}.top .btn{display:none}}
`;

function page({ title, description, path, body, noindex = false, jsonld = null }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${SITE}${path}">`}
<meta name="theme-color" content="#a9cbc0">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${SITE}/og.png">
<meta property="og:url" content="${SITE}${path}">
<meta property="og:type" content="website">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg?v=3" type="image/svg+xml">
<link rel="icon" href="/favicon.ico?v=3" sizes="48x48">
<link rel="apple-touch-icon" href="/icon-180.png?v=3">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600&family=Nunito:wght@600;700;800&display=swap" rel="stylesheet">
<style>${CSS}</style>
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, "\\u003c")}</script>` : ""}
<script defer src="https://cloud.umami.is/script.js" data-website-id="396c5a32-494b-49ac-9917-3293b9499e5a"></script>
</head>
<body>
<div class="wrap">
<header class="top">
  <a class="brand" href="/"><img src="/favicon.svg?v=3" alt="" width="30" height="30">Somewhere</a>
  <a class="btn small" href="/" data-umami-event="Play from SEO page">Play today's riddles</a>
</header>
${body}
<footer>Somewhere is a free daily riddle game: 5 rhyming riddles, 5 real places from famous books and movies. New riddles every day at midnight UTC. <a href="${LANDING}">All past riddles</a></footer>
</div>
</body>
</html>`;
}

const cta = (line) => `<div class="cta"><p>${line}</p><a class="btn" href="/" data-umami-event="Play from SEO page">Play today's riddles</a></div>`;

// Titles of the 5 books/movies for a day, for link text and descriptions.
const titlesFor = (day) => [...new Set(puzzlesFor(day).map((p) => source(p).title))];

export function dayPage(day) {
  const places = puzzlesFor(day).slice(0, ROUNDS);
  const last = lastClosedDay();
  const titles = titlesFor(day);
  const cards = places.map((p, i) => {
    const src = source(p), lv = LEVELS[p.level] || LEVELS.medium;
    const [first, ...more] = p.clues;
    return `<article class="card">
  <div class="meta"><span>Riddle ${i + 1}</span><span class="lv ${esc(p.level)}">${esc(lv.label)}</span><span>up to ${fmt(lv.max)} points</span></div>
  <p class="verse">${verse(first)}</p>
  <details><summary>Hint: which ${src.kind}?</summary><p>From the ${src.kind} <b>${esc(src.title)}</b>.</p>${more.map((c) => `<p class="verse">${verse(c)}</p>`).join("")}</details>
  <details><summary>Show the answer</summary><p class="answer">${esc(p.name)}</p>${p.fact ? `<p class="fact">${esc(p.fact)}</p>` : ""}</details>
</article>`;
  }).join("\n");
  const body = `<main>
<h1>Somewhere No. ${day} answers</h1>
<p class="sub">${esc(longDate(day))} · 5 riddles about places from books and movies</p>
<p class="lede">Stuck on a riddle or missed the day? Here are all five riddles from Somewhere No. ${day}, with hints and answers hidden until you tap them. This day featured ${esc(titles.join(", "))}.</p>
${cards}
${cta(day === last ? "These were yesterday's riddles. Today's 5 places are live now." : "New riddles every day. Can you find today's 5 places?")}
<nav class="pager">
  <span>${day > 1 ? `<a href="/day/${day - 1}">Previous: No. ${day - 1}</a>` : ""}</span>
  <span>${day < last ? `<a href="/day/${day + 1}">Next: No. ${day + 1}</a>` : `<a href="/">Today's riddles</a>`}</span>
</nav>
<p><a href="${LANDING}">See all past riddles and answers</a></p>
</main>`;
  return page({
    title: `Somewhere No. ${day} answers (${shortDate(day)}): movie and book location riddles`,
    description: `All 5 riddles and answers from Somewhere No. ${day}, ${longDate(day)}: places from ${titles.slice(0, 4).join(", ")}${titles.length > 4 ? " and more" : ""}. Hints first, answers hidden until you tap.`,
    path: `/day/${day}`,
    body,
    jsonld: { "@context": "https://schema.org", "@type": "Article", headline: `Somewhere No. ${day} answers`, datePublished: isoDate(day + 1), author: { "@type": "Organization", name: "Somewhere" }, publisher: { "@type": "Organization", name: "Somewhere", url: SITE }, mainEntityOfPage: `${SITE}/day/${day}` },
  });
}

export function notReadyPage(day) {
  return page({
    title: "Somewhere: these answers aren't out yet",
    description: "This day's riddles are still being played.",
    path: `/day/${day}`,
    noindex: true,
    body: `<main><h1>No peeking yet</h1><p class="lede">${Number.isInteger(day) && day >= 1 ? `Somewhere No. ${day} is still being played (or hasn't started). Its answers go up here once the day is over.` : "There's no day with that number."}</p>${cta("Play today's riddles while they're live.")}<p><a href="${LANDING}">See all past riddles and answers</a></p></main>`,
  });
}

export function landingPage() {
  const last = lastClosedDay();
  const sample = last >= 1 ? puzzlesFor(1)[0] : null;
  const days = [];
  for (let d = last; d >= 1; d--) days.push(`<li><a href="/day/${d}"><b>No. ${d} answers</b><span>${esc(longDate(d))} · ${esc(titlesFor(d).join(", "))}</span></a></li>`);
  const body = `<main>
<img class="scout" src="/scout.svg" alt="Scout the meerkat, Somewhere's location scout" width="120" height="120">
<h1>Movie and book location riddles, every day</h1>
<p class="lede">Somewhere is a free daily geography game. Every day the whole world gets the same 5 rhyming riddles, and each one points to a real place from a famous book or movie. Read the riddle, mark the spot on the map, and see how close you got.</p>
<p><a class="btn" href="/" data-umami-event="Play from SEO page">Play today's riddles</a></p>
<h2>How to play</h2>
<ol class="steps">
  <li>Read the riddle. Each one has a twist, and you can solve it without trivia.</li>
  <li>Stuck? Use the spyglass. The first hint tells you which book or movie the place is from.</li>
  <li>Tap the map to mark the spot. The closer and quicker you are, the more points you get, up to 5,000 a day.</li>
  <li>Share your score and see where you rank against everyone who played today.</li>
</ol>
${sample ? `<h2>Try one</h2>
<article class="card">
  <div class="meta"><span>From Somewhere No. 1</span><span class="lv ${esc(sample.level)}">${esc((LEVELS[sample.level] || LEVELS.medium).label)}</span></div>
  <p class="verse">${verse(sample.clues[0])}</p>
  <details><summary>Show the answer</summary><p class="answer">${esc(sample.name)}</p><p>From the ${source(sample).kind} <b>${esc(source(sample).title)}</b>.</p></details>
</article>` : ""}
${cta("Today's 5 places are waiting.")}
${days.length ? `<h2>Past riddles and answers</h2>
<ul class="days">${days.join("\n")}</ul>` : ""}
</main>`;
  return page({
    title: "Movie Location Riddles: a free daily game about places from films and books | Somewhere",
    description: "Guess where famous movies and books are set. 5 rhyming riddles a day, one map, one shot per place. Free, no sign-up, with past riddles and answers.",
    path: LANDING,
    body,
    jsonld: { "@context": "https://schema.org", "@type": "WebSite", name: "Somewhere", url: SITE, description: "A free daily riddle game about real places from famous books and movies." },
  });
}

export function sitemap() {
  const last = lastClosedDay();
  const urls = [
    { loc: `${SITE}/`, freq: "daily", pri: "1.0" },
    { loc: `${SITE}${LANDING}`, freq: "daily", pri: "0.8", mod: last >= 1 ? isoDate(last + 1) : null },
  ];
  for (let d = last; d >= 1; d--) urls.push({ loc: `${SITE}/day/${d}`, freq: "yearly", pri: "0.6", mod: isoDate(d + 1) });
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u.loc}</loc>${u.mod ? `<lastmod>${u.mod}</lastmod>` : ""}<changefreq>${u.freq}</changefreq><priority>${u.pri}</priority></url>`).join("\n")}
</urlset>
`;
}
