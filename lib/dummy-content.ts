const WORDS = [
  "lorem",
  "ipsum",
  "dolor",
  "sit",
  "amet",
  "consectetur",
  "adipiscing",
  "elit",
  "sed",
  "do",
  "eiusmod",
  "tempor",
  "incididunt",
  "labore",
  "dolore",
  "magna",
  "aliqua",
  "enim",
  "minim",
  "veniam",
  "nostrud",
  "exercitation",
  "ullamco",
  "laboris",
  "nisi",
  "aliquip",
  "commodo",
  "consequat",
  "duis",
  "aute",
  "irure",
  "reprehenderit",
  "voluptate",
  "velit",
  "esse",
  "cillum",
  "fugiat",
  "nulla",
  "pariatur",
  "excepteur",
  "sint",
  "occaecat",
  "cupidatat",
  "non",
  "proident",
  "sunt",
  "culpa",
  "officia",
  "mollit",
  "anim",
  "id",
  "est",
  "laborum",
];

function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function paragraph(seed: number, minWords: number, maxWords: number): string {
  const rng = mulberry32(seed);
  const n = minWords + Math.floor(rng() * (maxWords - minWords + 1));
  const parts: string[] = [];
  for (let i = 0; i < n; i++) {
    parts.push(WORDS[Math.floor(rng() * WORDS.length)] ?? "lorem");
  }
  return parts.join(" ") + ".";
}

export function dummyParagraphs(segments: string[], count: number): string[] {
  const base = segments.join("/").split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  const out: string[] = [];
  for (let p = 0; p < count; p++) {
    out.push(paragraph(base + p * 9973, 40, 120));
  }
  return out;
}

/** Stable id for picsum-seed URLs (alphanumeric). */
export function seedKey(segments: string[]): string {
  let h = 2166136261;
  const s = segments.join("/");
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

export function linkIndicesForPage(
  pageIndex: number,
  total: number,
  linkCount: number,
): number[] {
  const rng = mulberry32(pageIndex * 468_711 + 42);
  const set = new Set<number>();
  let guard = 0;
  while (set.size < Math.min(linkCount, total - 1) && guard < linkCount * 20) {
    guard++;
    const j = Math.floor(rng() * total);
    if (j !== pageIndex) set.add(j);
  }
  return [...set];
}
