// Optional disguise: with SITE_PASSWORD set, visitors see a houseplant care site.
// Typing the password into its search box unlocks the proxy for this browser session.
import express from "express";
import { createHmac, createHash, timingSafeEqual } from "node:crypto";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const password = process.env.SITE_PASSWORD;
const cover = fileURLToPath(new URL("./cover", import.meta.url));
const token = password && createHmac("sha256", password).update("unlocked").digest("hex");
const hash = (value) => createHash("sha256").update(value).digest();

export const unlocked = (req) => !password || (req.headers.cookie ?? "").split("; ").includes(`leaf=${token}`);

// Slows down password guessing: 30 searches per visitor per 10 minutes are checked.
const tries = new Map();
setInterval(() => tries.clear(), 10 * 60 * 1000).unref();

export const gate = express.Router();
gate.post("/search", express.urlencoded({ extended: false, limit: "1kb" }), (req, res) => {
  const query = String(req.body?.q ?? "").trim();
  const who = req.headers["cf-connecting-ip"] ?? req.socket.remoteAddress;
  const count = (tries.get(who) ?? 0) + 1;
  tries.set(who, count);
  if (password && count <= 30 && timingSafeEqual(hash(query), hash(password))) {
    const secure = req.headers["x-forwarded-proto"] === "https" ? "; Secure" : "";
    res.setHeader("Set-Cookie", `leaf=${token}; Path=/; HttpOnly; SameSite=Lax${secure}`);
    return res.redirect(303, "/");
  }
  res.redirect(303, "/?q=" + encodeURIComponent(query));
});

const files = express.static(cover, { extensions: ["html"] });
gate.use((req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  if (unlocked(req)) return next();
  // The cover shares the stylesheet, theme script and font with the app.
  if (req.path === "/styles.css" || req.path === "/theme.js" || req.path.startsWith("/fonts/")) return next();
  files(req, res, () => res.status(404).sendFile(join(cover, "404.html")));
});
