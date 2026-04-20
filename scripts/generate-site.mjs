#!/usr/bin/env node
/**
 * Generates nested crawl routes and static sitemap XML files.
 *
 * Env (shell, or same keys in project root `.env` / `.env.local` — loaded like Next.js,
 *      with real shell env winning):
 *   SITE_PAGE_COUNT - number of pages (default 500)
 *   SITE_URL - canonical origin for sitemap URLs (default http://localhost:3000)
 *   SITEMAP_CHUNK_SIZE - URLs per sitemap file (default 45000, max 50000 per spec)
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");

/** Next.js loads .env / .env.local; plain `node` does not. Apply them when set. */
function parseEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return {};
  const out = {};
  const text = fs.readFileSync(filePath, "utf-8");
  for (let line of text.split("\n")) {
    line = line.trim();
    if (!line || line.startsWith("#")) continue;
    const m = line.match(/^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (!m) continue;
    const key = m[1];
    let val = m[2].trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    out[key] = val;
  }
  return out;
}

function applyEnvFromNextFiles() {
  const fromEnv = parseEnvFile(path.join(root, ".env"));
  const fromLocal = parseEnvFile(path.join(root, ".env.local"));
  const merged = { ...fromEnv, ...fromLocal };
  for (const [k, v] of Object.entries(merged)) {
    if (process.env[k] === undefined) process.env[k] = v;
  }
}

applyEnvFromNextFiles();

const PAGE_COUNT = Math.max(
  1,
  Number.parseInt(process.env.SITE_PAGE_COUNT || "500", 10),
);
const SITE_URL = (process.env.SITE_URL || "http://localhost:3000").replace(
  /\/$/,
  "",
);
const CHUNK_SIZE = Math.min(
  50000,
  Math.max(1, Number.parseInt(process.env.SITEMAP_CHUNK_SIZE || "45000", 10)),
);

function mulberry32(seed) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** @returns {string[][]} */
function generatePaths(count) {
  const paths = [];
  for (let i = 0; i < count; i++) {
    const rng = mulberry32(i * 7919 + 12345);
    const depth = 2 + Math.floor(rng() * 5);
    /** @type {string[]} */
    const segments = [];
    for (let d = 0; d < depth - 1; d++) {
      segments.push(`folder-${d}-${Math.floor(rng() * 2500)}`);
    }
    segments.push(`page-${i}`);
    paths.push(segments);
  }
  return paths;
}

function escapeXml(s) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function pathToUrl(segments) {
  return (
    `${SITE_URL}/p/` +
    segments.map((s) => encodeURIComponent(s)).join("/")
  );
}

function writeSitemaps(paths) {
  const sitemapsDir = path.join(root, "public", "sitemaps");
  fs.mkdirSync(sitemapsDir, { recursive: true });

  const chunks = [];
  for (let i = 0; i < paths.length; i += CHUNK_SIZE) {
    chunks.push(paths.slice(i, i + CHUNK_SIZE));
  }

  chunks.forEach((chunk, index) => {
    const urls = chunk
      .map(
        (segs) =>
          `  <url><loc>${escapeXml(pathToUrl(segs))}</loc><changefreq>weekly</changefreq><priority>0.6</priority></url>`,
      )
      .join("\n");
    const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
    fs.writeFileSync(path.join(sitemapsDir, `${index}.xml`), body, "utf-8");
  });

  const indexEntries = chunks
    .map(
      (_, i) =>
        `  <sitemap><loc>${escapeXml(`${SITE_URL}/sitemaps/${i}.xml`)}</loc></sitemap>`,
    )
    .join("\n");

  const indexXml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${indexEntries}
</sitemapindex>
`;
  fs.writeFileSync(path.join(root, "public", "sitemap.xml"), indexXml, "utf-8");
}

function main() {
  const paths = generatePaths(PAGE_COUNT);
  const generatedDir = path.join(root, "generated");
  fs.mkdirSync(generatedDir, { recursive: true });

  const manifest = { basePath: "/p", paths, generatedAt: new Date().toISOString() };
  fs.writeFileSync(
    path.join(generatedDir, "site-manifest.json"),
    JSON.stringify(manifest),
    "utf-8",
  );

  writeSitemaps(paths);

  console.log(
    `Wrote generated/site-manifest.json (${PAGE_COUNT} paths), public/sitemap.xml, public/sitemaps/*.xml (${Math.ceil(PAGE_COUNT / CHUNK_SIZE)} chunks).`,
  );
}

main();
