// Runs after `vite build`. The site is a single-page app, so every address
// used to get the same HTML: one title, an empty page, and a canonical link
// pointing at the home page. This writes a copy of dist/index.html for each
// main page with its own title, description and canonical link, and, for the
// home page and the guides, the page text itself inside #root. The app
// replaces that text with the same content once it loads. Addresses
// without their own page get the untouched app shell, dist/app.html.
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { ARTICLES, DEMO_NOTE } from "../src/learn/articles.js";
import { HOME_TITLE, HOME_DESCRIPTION } from "../src/siteMeta.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const dist = path.resolve(here, "../dist");
const ORIGIN = "https://www.fairround.xyz";
const template = fs.readFileSync(path.join(dist, "index.html"), "utf8");

// The untouched app shell, served (see vercel.json) for every address that
// has no prerendered page, such as /company/3 or /portfolio/0x...
fs.writeFileSync(path.join(dist, "app.html"), template);

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const guideLinks = () =>
  `<ul>${ARTICLES.map((a) => `<li><a href="/${a.slug}">${esc(a.h1)}</a></li>`).join("")}</ul>`;

function guideBody(a) {
  const sections = a.sections.map((s) => {
    const paras = (s.p || []).map((p) => `<p>${esc(p)}</p>`).join("");
    const faq = (s.faq || []).map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join("");
    return `<section><h2>${esc(s.h)}</h2>${paras}${faq}</section>`;
  }).join("");
  const others = ARTICLES.filter((x) => x.slug !== a.slug)
    .map((o) => `<li><a href="/${o.slug}">${esc(o.h1)}</a></li>`).join("");
  return `<div class="page" style="padding-top:48px"><article class="prose" lang="en">` +
    `<p class="eyebrow">Guide</p><h1 class="h1">${esc(a.h1)}</h1><p class="lede">${esc(a.lede)}</p>${sections}` +
    `<p class="muted">${esc(DEMO_NOTE)}</p>` +
    `<p><a href="/rules">Read the full rules</a> · <a href="/">See the demo listings</a></p>` +
    `<section><h2>More guides</h2><ul>${others}</ul></section></article></div>`;
}

const homeBody =
  `<div class="page" style="padding-top:48px"><div class="prose">` +
  `<h1 class="h1">FairRound: fair token sales on Arbitrum One</h1>` +
  `<p class="lede">FairRound sells a project's tokens in hourly rounds. Everyone filled in a round pays the same clearing price, ` +
  `at most 150 units sell per round, oversubscribed rounds are shared out in proportion, and 99% of the raise goes into a treasury ` +
  `that holders control.</p>` +
  `<p>${esc(DEMO_NOTE)}</p>` +
  `<p><a href="/rules">Rules</a> · <a href="/whitepaper">White paper</a> · <a href="/invest">Become an investor</a> · <a href="/stats">On-chain activity</a></p>` +
  `<h2>Guides</h2>${guideLinks()}</div></div>`;

const PAGES = [
  { route: "/", title: HOME_TITLE, description: HOME_DESCRIPTION, body: homeBody },
  { route: "/rules", title: "Rules — FairRound", description: "How FairRound works: investors, launch rounds, project lead elections, the treasury and dividends, as the contracts on Arbitrum One enforce them." },
  { route: "/whitepaper", title: "White paper — FairRound", description: "How FairRound works: equal access, the round, holder governance, the treasury, and what isn't solved yet." },
  { route: "/invest", title: "Become an investor — FairRound", description: "Verify a wallet and claim 1,000 UNRIG test credits to bid in FairRound's demo listings." },
  { route: "/market", title: "Unit market — FairRound", description: "Units offered for sale by their holders, priced in UNRIG, read live from Arbitrum One." },
  { route: "/stats", title: "On-chain activity — FairRound", description: "Verified wallets, bids, clearing prices and units issued on FairRound, read live from the contracts on Arbitrum One." },
  { route: "/portfolio", title: "Portfolio — FairRound", description: "Units, bids and open votes of an address on FairRound, read live from the chain." },
  ...ARTICLES.map((a) => ({ route: `/${a.slug}`, title: a.title, description: a.description, body: guideBody(a), ogType: "article" })),
];

function render(p) {
  const url = ORIGIN + p.route;
  let html = template;
  const swap = (re, value) => {
    if (!re.test(html)) throw new Error(`prerender: tag not found in index.html: ${re}`);
    html = html.replace(re, value);
  };
  swap(/<title>[\s\S]*?<\/title>/, `<title>${esc(p.title)}</title>`);
  swap(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${esc(p.description)}" />`);
  swap(/<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${url}" />`);
  swap(/<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${url}" />`);
  swap(/<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${esc(p.title)}" />`);
  swap(/<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${esc(p.description)}" />`);
  swap(/<meta name="twitter:title" content="[^"]*" \/>/, `<meta name="twitter:title" content="${esc(p.title)}" />`);
  swap(/<meta name="twitter:description" content="[^"]*" \/>/, `<meta name="twitter:description" content="${esc(p.description)}" />`);
  if (p.ogType) swap(/<meta property="og:type" content="[^"]*" \/>/, `<meta property="og:type" content="${p.ogType}" />`);
  if (p.body) swap(/<div id="root"><\/div>/, `<div id="root">${p.body}</div>`);
  return html;
}

for (const p of PAGES) {
  const file = p.route === "/" ? path.join(dist, "index.html") : path.join(dist, p.route.slice(1), "index.html");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, render(p));
  console.log(`prerendered ${p.route}`);
}
