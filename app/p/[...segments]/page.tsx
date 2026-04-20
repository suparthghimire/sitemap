import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  dummyParagraphs,
  linkIndicesForPage,
  seedKey,
} from "@/lib/dummy-content";
import { getPathIndex, loadSiteManifest } from "@/lib/site-manifest";

type PageProps = { params: Promise<{ segments?: string[] }> };

/** Only paths from the manifest exist as HTML (matches sitemap). */
export const dynamicParams = false;

export function generateStaticParams() {
  const { paths } = loadSiteManifest();
  return paths.map((segments) => ({ segments }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { segments = [] } = await params;
  const pathStr = segments.length ? segments.join(" / ") : "(root)";
  return {
    title: `Crawl ${pathStr}`,
    description: "Dummy crawl page for sitemap and crawler testing.",
  };
}

function hrefForSegments(segments: string[]) {
  return `/p/${segments.map((s) => encodeURIComponent(s)).join("/")}`;
}

export default async function CrawlPage({ params }: PageProps) {
  const { segments = [] } = await params;
  if (segments.length === 0) notFound();

  const manifest = loadSiteManifest();
  const pageIndex = getPathIndex(segments);
  if (pageIndex < 0) notFound();

  const total = manifest.paths.length;
  const links = linkIndicesForPage(pageIndex, total, 14);
  const paragraphs = dummyParagraphs(segments, 4);
  const imgSeed = seedKey(segments);

  return (
    <article className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-6 py-12">
      <header className="space-y-2 border-b border-zinc-200 pb-6 dark:border-zinc-800">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Page index {pageIndex + 1} of {total} · depth {segments.length}
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
          {segments.join(" / ")}
        </h1>
        <p className="font-mono text-sm text-zinc-600 dark:text-zinc-300">
          {hrefForSegments(segments)}
        </p>
      </header>

      <section className="grid gap-4 sm:grid-cols-2">
        {[0, 1, 2, 3].map((k) => (
          <figure
            key={k}
            className="overflow-hidden rounded-lg border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900"
          >
            <Image
              src={`https://picsum.photos/seed/${imgSeed}-${k}/640/400`}
              alt=""
              width={640}
              height={400}
              className="h-auto w-full object-cover"
              unoptimized
            />
            <figcaption className="px-3 py-2 text-xs text-zinc-500">
              Dummy image {k + 1} (seed {imgSeed}-{k})
            </figcaption>
          </figure>
        ))}
      </section>

      <section className="space-y-4 text-base leading-relaxed text-zinc-800 dark:text-zinc-200">
        {paragraphs.map((text, i) => (
          <p key={i}>{text}</p>
        ))}
      </section>

      <section>
        <h2 className="mb-3 text-lg font-medium text-zinc-950 dark:text-zinc-50">
          Links to other pages
        </h2>
        <ul className="flex flex-col gap-2">
          {links.map((targetIndex) => {
            const target = manifest.paths[targetIndex];
            if (!target) return null;
            const href = hrefForSegments(target);
            return (
              <li key={href}>
                <Link
                  className="text-blue-600 underline underline-offset-2 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                  href={href}
                >
                  {href}
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <nav className="text-sm text-zinc-600 dark:text-zinc-400">
        <Link className="hover:underline" href="/">
          ← Home
        </Link>
      </nav>
    </article>
  );
}
