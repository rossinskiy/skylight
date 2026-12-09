// Writes the static pages so the header and footer live in one place.
import { writeFileSync, mkdirSync } from "node:fs";

const theme = `<button class="icon" type="button" data-theme-toggle aria-label="Switch light or dark theme"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M19 5l-1.4 1.4M6.4 17.6 5 19"/></svg></button>`;
const page = (title, description, body, scripts = "") => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/styles.css">
<script src="/theme.js"></script>
</head>
<body id="top">
<a class="skip" href="#main">Skip to content</a>
<header><a class="brand" href="/"><img src="/favicon.svg" alt="">Skylight</a><nav><a href="/#how">How it works</a><a href="/#faq">FAQ</a>${theme}</nav></header>
${body}
<div class="note" data-note hidden><span>Sites you open may save cookies in this browser.</span><button class="icon" type="button">OK</button></div>
<footer><a href="/privacy">Privacy Policy</a><a href="/terms">Terms &amp; Conditions</a><p>&copy; <span data-year></span> Skylight. <a href="https://github.com/rossinskiy/skylight">Source code</a>, AGPL-3.0. Built on Scramjet by Mercury Workshop.</p></footer>
${scripts}
</body>
</html>
`;
const text = (title, body) => page(`${title} · Skylight`, `${title} for the Skylight web proxy.`, `<main class="page" id="main"><h1>${title}</h1><p>Last updated: 8 December 2026</p>${body}</main>`);
const icon = (action, label, d) => `<button class="icon" type="button" data-action="${action}" aria-label="${label}"><svg viewBox="0 0 24 24"><path d="${d}"/></svg></button>`;

writeFileSync("public/index.html", page(
  "Skylight · a self-hosted web proxy",
  "Open websites inside your browser through your own server. No accounts and no captcha from the proxy.",
  `<div class="splash" aria-hidden="true">by matt!</div>
<main id="main">
<section class="hero">
<h1>Browse through your own server.</h1>
<p class="lead">Type an address or a search. The page loads inside this tab, and the proxy itself never asks for a captcha.</p>
<form class="search" id="go"><input id="q" aria-label="Address or search" placeholder="example.com or a search" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="button">Open</button></form>
<p class="status" id="status" role="status"></p>
</section>
<section class="band" id="how"><h2>How it works</h2><ul class="rows">
<li><strong>A service worker catches requests</strong><span>Scramjet rewrites each page so its links and scripts keep going through your server.</span></li>
<li><strong>TLS runs in your browser</strong><span>libcurl encrypts traffic to HTTPS sites before it reaches the server, which relays the bytes.</span></li>
<li><strong>You run the server</strong><span>There is no account system, analytics or advertising in this project.</span></li>
</ul></section>
<section id="faq"><h2>FAQ</h2>
<details><summary>A site shows a captcha. Why?</summary><p>That captcha comes from the site, not from Skylight. Sites often challenge server IP addresses, and some challenges cannot finish inside a proxy. Try another site, or host Skylight on a home connection.</p></details>
<details><summary>Why does a site look broken?</summary><p>Rewriting a modern site is not perfect. Reload once. If it still fails, that site does not work through this engine yet.</p></details>
<details><summary>Is this anonymous?</summary><p>No. The server owner can see which hosts you connect to, and your network can see that you connect to the server.</p></details>
</section>
</main>
<a class="icon top" href="#top" aria-label="Back to top"><svg viewBox="0 0 24 24"><path d="M12 19V5M6 11l6-6 6 6"/></svg></a>
<div id="viewer" hidden>
<form id="bar">${icon("close", "Close and go home", "M6 6l12 12M18 6 6 18")}${icon("back", "Back", "M15 5l-7 7 7 7")}${icon("forward", "Forward", "M9 5l7 7-7 7")}${icon("reload", "Reload", "M20 11a8 8 0 1 0-2 6M20 4v7h-7")}<input id="address" aria-label="Address" autocomplete="off" spellcheck="false">${icon("fullscreen", "Fullscreen", "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5")}</form>
<iframe id="frame" title="Proxied page"></iframe>
</div>`,
  `<script src="/scramjet/scramjet.js"></script>
<script src="/controller/controller.api.js"></script>
<script src="/libcurl/index.js"></script>
<script src="/app.js"></script>`));

writeFileSync("public/privacy.html", text("Privacy Policy", `
<h2>What is stored in your browser</h2><p>Your theme choice, the service worker, and cookies set by sites you open through the proxy. Clear this site's data in your browser to delete all of it. There are no tracking cookies.</p>
<h2>What the server sees</h2><p>Your IP address and the hosts you connect to. The software logs warnings and errors only. A hosting provider may keep its own logs.</p>
<h2>Third parties</h2><p>Sites you open receive requests from the server's IP address and apply their own policies. Searches go to DuckDuckGo.</p>`));
writeFileSync("public/terms.html", text("Terms &amp; Conditions", `
<h2>Use</h2><p>Follow the law and the rules of the network you are on. Do not use this service to attack, spam, scrape at scale or reach content you have no right to access.</p>
<h2>No warranty</h2><p>The service is provided as is, without any warranty. Pages may fail to load or load incorrectly.</p>
<h2>Operator</h2><p>Whoever hosts this copy is responsible for it and may limit or end access at any time.</p>`));
writeFileSync("public/404.html", page("Page not found · Skylight", "This page does not exist on Skylight.", `<main class="page" id="main"><h1>Page not found</h1><p>Nothing lives at this address. <a href="/">Go to the start page</a>.</p></main>`));

// Cover pages shown to visitors who have not unlocked the proxy.
mkdirSync("cover", { recursive: true });
const court = (title, description, body) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
<link rel="icon" href="/leaf.svg" type="image/svg+xml">
<link rel="stylesheet" href="/styles.css">
<script src="/theme.js"></script>
</head>
<body id="top">
<a class="skip" href="#main">Skip to content</a>
<header><a class="brand" href="/"><img src="/leaf.svg" alt="">Leaf Notes</a><nav><a href="/#plants">Plants</a><a href="/#problems">Problems</a>${theme}</nav></header>
${body}
<footer><a href="/privacy">Privacy Policy</a><a href="/terms">Terms &amp; Conditions</a><p>&copy; <span data-year></span> Leaf Notes</p></footer>
</body>
</html>
`;
const note = (name, how) => `<details data-item><summary>${name}</summary><p>${how}</p></details>`;
writeFileSync("cover/index.html", court("Leaf Notes · simple houseplant care", "Plain care notes for common houseplants: water, light and fixing problems.", `<main id="main">
<section class="hero">
<h1>Keep your houseplants alive.</h1>
<p class="lead">Short notes on water, light and the problems that show up most.</p>
<form class="search" method="post" action="/search"><input name="q" type="search" aria-label="Search care notes" placeholder="Try yellow leaves or snake plant" autocomplete="off"><button class="button">Search</button></form>
<p class="status" id="status" role="status"></p>
</section>
<section class="band" id="plants"><h2>Plants</h2>
${note("Snake plant", "Let the soil dry out completely between waterings. It copes with low light and grows faster in bright, indirect light.")}
${note("Pothos", "Water when the top few centimetres of soil are dry. Trim long vines to make it fuller. Keep it away from pets that chew leaves.")}
${note("Peace lily", "It likes evenly moist soil and droops when thirsty. Medium, indirect light suits it. It is not safe for pets to eat.")}
${note("Aloe", "Give it a bright window and gritty soil. Water deeply, then wait until the soil is dry.")}
</section>
<section id="problems"><h2>Problems</h2>
${note("Yellow leaves", "Check the soil first. Constantly wet soil is a common cause. Make sure the pot has a drainage hole.")}
${note("Brown crispy tips", "Often uneven watering or very dry air. Water on a steadier schedule and move the plant away from heaters.")}
${note("Small flies around the pot", "Fungus gnats breed in damp soil. Let the top layer dry out and use yellow sticky traps for the adults.")}
</section>
</main>
<script src="/search.js"></script>`));
const doc = (title, body) => court(`${title} · Leaf Notes`, `${title} for Leaf Notes.`, `<main class="page" id="main"><h1>${title}</h1><p>Last updated: 8 December 2026</p>${body}</main>`);
writeFileSync("cover/privacy.html", doc("Privacy Policy", "<p>Your theme choice is stored in your browser. Searches are sent to this server to be answered and are not saved. Members who sign in get a session cookie. There is no analytics or advertising.</p>"));
writeFileSync("cover/terms.html", doc("Terms &amp; Conditions", "<p>The care notes are general information, provided as is. Check that a plant is safe for your pets and children.</p>"));
writeFileSync("cover/404.html", court("Page not found · Leaf Notes", "This page does not exist.", `<main class="page" id="main"><h1>Page not found</h1><p><a href="/">Back to the notes</a></p></main>`));
