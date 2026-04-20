import Link from "next/link";
import { loadSiteManifest } from "@/lib/site-manifest";

export default function Home() {
  const manifest = loadSiteManifest();
  const total = manifest.paths.length;
  const sample = manifest.paths.slice(0, 3);
  return (
    <div className="flex min-h-full flex-col bg-zinc-50 px-6 py-16 dark:bg-black">
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-8">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            Sitemap crawler test site
          </h1>
          <p className="mt-3 text-lg leading-relaxed text-zinc-600 dark:text-zinc-400">
            Nested static pages live under{" "}
            <code className="rounded bg-zinc-200 px-1.5 py-0.5 text-base text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100">
              /p/…
            </code>
            . The list of paths and the XML sitemap are produced by{" "}
            <code className="rounded bg-zinc-200 px-1.5 py-0.5 text-base text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100">
              npm run generate:site
            </code>{" "}
            (see{" "}
            <code className="rounded bg-zinc-200 px-1.5 py-0.5 text-base text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100">
              SITE_PAGE_COUNT
            </code>
            ,{" "}
            <code className="rounded bg-zinc-200 px-1.5 py-0.5 text-base text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100">
              SITE_URL
            </code>
            ).
          </p>
        </div>

        <dl className="grid gap-4 rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
          <div>
            <dt className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
              Manifest paths
            </dt>
            <dd className="text-2xl font-semibold text-zinc-950 dark:text-zinc-50">
              {total.toLocaleString()}
            </dd>
          </div>
          <div>
            <dt className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
              Sitemap
            </dt>
            <dd>
              <a
                className="text-blue-600 underline underline-offset-2 hover:text-blue-800 dark:text-blue-400"
                href="/sitemap.xml"
              >
                /sitemap.xml
              </a>{" "}
              (index pointing at chunked files in{" "}
              <code className="rounded bg-zinc-100 px-1 py-0.5 font-mono text-sm dark:bg-zinc-900">
                /sitemaps/
              </code>
              )
            </dd>
          </div>
        </dl>

        <section>
          <h2 className="mb-3 text-lg font-medium text-zinc-950 dark:text-zinc-50">
            Sample pages
          </h2>
          <ul className="flex flex-col gap-2">
            {sample.map((segments) => {
              const href = `/p/${segments.map((s) => encodeURIComponent(s)).join("/")}`;
              return (
                <li key={href}>
                  <Link
                    className="text-blue-600 underline underline-offset-2 hover:text-blue-800 dark:text-blue-400"
                    href={href}
                  >
                    {href}
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      </main>
    </div>
  );
}
