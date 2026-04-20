import fs from "fs";
import path from "path";

export type SiteManifest = {
  basePath: string;
  paths: string[][];
  generatedAt?: string;
};

const MANIFEST_PATH = path.join(
  process.cwd(),
  "generated",
  "site-manifest.json",
);

/** Small default so `next dev` works before the first generate run. */
const DEV_FALLBACK_PATHS: string[][] = [
  ["folder-0-0", "page-preview-0"],
  ["a", "b", "c", "page-preview-1"],
  ["topics", "widgets", "detail", "page-preview-2"],
];

let cached: SiteManifest | null = null;
let indexByKey: Map<string, number> | null = null;

function rebuildIndex(manifest: SiteManifest) {
  indexByKey = new Map();
  manifest.paths.forEach((segments, i) => {
    indexByKey!.set(segments.join("/"), i);
  });
}

export function loadSiteManifest(): SiteManifest {
  if (cached) return cached;
  try {
    const raw = fs.readFileSync(MANIFEST_PATH, "utf-8");
    cached = JSON.parse(raw) as SiteManifest;
    rebuildIndex(cached);
    return cached;
  } catch {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        `Missing ${MANIFEST_PATH}. Run \`npm run generate:site\` before production build.`,
      );
    }
    cached = {
      basePath: "/p",
      paths: DEV_FALLBACK_PATHS,
      generatedAt: "dev-fallback",
    };
    rebuildIndex(cached);
    return cached;
  }
}

export function getPathIndex(segments: string[]): number {
  const manifest = loadSiteManifest();
  if (!indexByKey) rebuildIndex(manifest);
  return indexByKey!.get(segments.join("/")) ?? -1;
}
