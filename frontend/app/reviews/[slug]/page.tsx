import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import SubscribeButton from "@/components/SubscribeModal";

interface PublicReview {
  review_id: string;
  book_id: string;
  slug: string;
  title: string;
  content: string | null;
  rating?: string | number | null;
  published_at: string | null;
  book_title?: string;
  book_author?: string;
  book_cover_url?: string | null;
}

async function getReviewBySlug(slug: string): Promise<PublicReview | null> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
  try {
    const res = await fetch(`${apiUrl}/reviews/${slug}`, {
      method: "GET",
      cache: "no-store",
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.review ?? null;
  } catch (err) {
    console.error("Failed to get review", err);
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const review = await getReviewBySlug(slug);

  if (!review) {
    return {
      title: "Review not found | pubooks",
    };
  }

  const plain = (review.content || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const description =
    plain.length > 155
      ? `${plain.slice(0, 152).trimEnd()}...`
      : plain ||
        `Book review of ${review.book_title || review.title} on pubooks.`;

  const images = review.book_cover_url ? [review.book_cover_url] : [];

  return {
    title: `${review.title} | pubooks`,
    description,
    openGraph: {
      title: `${review.title} — Book Review`,
      description,
      type: "article",
      images,
    },
    twitter: {
      card: images.length > 0 ? "summary_large_image" : "summary",
      title: `${review.title} | pubooks`,
      description,
      images,
    },
  };
}

function getReadingStats(html: string | null) {
  const plain = (html || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const words = plain ? plain.split(" ").length : 0;
  const minutes = Math.max(1, Math.ceil(words / 200));
  return { words, minutes };
}

async function ReviewContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const review = await getReviewBySlug(slug);

  if (!review) {
    notFound();
  }

  const { words, minutes } = getReadingStats(review.content);
  const amazonUrl = `https://www.amazon.com/s?k=${encodeURIComponent(
    `${review.book_title || review.title} ${review.book_author || ""}`.trim(),
  )}`;

  const publishedLabel = review.published_at
    ? new Date(review.published_at).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "Published";

  return (
    <div className="min-h-screen bg-white text-foreground">
      {/* Main Swiss-Grid Split Frame */}
      <div className="grid min-h-screen lg:grid-cols-12">
        {/* LEFT COLUMN: Dark Ink Brand anchor, Book Cover, CTAs, and 3-column Metadata Strip */}
        <aside className="flex flex-col justify-between bg-panel-dark px-5 py-6 text-white sm:px-8 lg:sticky lg:top-0 lg:col-span-5 lg:h-screen lg:px-10 lg:py-8">
          {/* Top-left Brand */}
          <div className="flex items-center justify-between gap-4">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white p-1">
                <Image
                  src="/logo.svg"
                  alt="pubooks logo"
                  width={18}
                  height={18}
                  className="h-full w-full object-contain"
                  priority
                />
              </span>
              <span className="font-display text-base font-bold tracking-tight text-white">
                pubooks
              </span>
            </Link>

            <Link
              href="/"
              className="font-mono text-xs text-white/65 transition hover:text-accent"
            >
              ← Back to shelf
            </Link>
          </div>

          {/* Center-left Book Cover + Sharp Rectangular Action Buttons */}
          <div className="my-8 lg:my-0">
            <div className="w-40 overflow-hidden border border-white/15 bg-panel-dark shadow-2xl sm:w-44 lg:w-48">
              {review.book_cover_url ? (
                <img
                  src={review.book_cover_url}
                  alt={review.book_title || review.title}
                  className="aspect-[2/3] w-full object-cover"
                />
              ) : (
                <div className="flex aspect-[2/3] w-full flex-col justify-between bg-accent p-4 text-white">
                  <span className="font-mono text-[10px] text-white/80">
                    pubooks
                  </span>
                  <div>
                    <p className="font-serif text-xl font-bold leading-tight">
                      {review.book_title || review.title}
                    </p>
                    {review.book_author && (
                      <p className="mt-1 text-xs text-white/85">
                        {review.book_author}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
            <p className="mt-3 font-mono text-xs text-accent">
              {review.rating ? `Rating: ${review.rating} / 5` : "No rating yet"}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <a
                href={amazonUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 bg-white px-4 py-2 text-xs font-semibold text-foreground transition hover:bg-accent hover:text-white"
              >
                Buy on Amazon ↗
              </a>
              <SubscribeButton
                label="Get notified ↗"
                className="inline-flex cursor-pointer items-center gap-1.5 border border-white/30 px-4 py-2 text-xs font-medium text-white transition hover:border-accent hover:bg-accent"
              />
            </div>

            <p className="mt-4 max-w-sm text-xs leading-relaxed text-white/70">
              Written chapter by chapter by{" "}
              <span className="font-semibold text-white">
                Abdul Razzaq Ansari
              </span>{" "}
              while reading{" "}
              <span className="font-semibold text-white">
                {review.book_title || review.title}
              </span>
              .
            </p>
          </div>

          {/* Bottom-left 3-Column Metrics Strip */}
          <div className="grid grid-cols-3 gap-4 border-t border-white/15 pt-5">
            <div>
              <p className="font-serif text-xl font-bold text-white sm:text-2xl">
                {minutes} min
              </p>
              <p className="mt-0.5 text-[11px] text-white/55">Read time</p>
            </div>
            <div>
              <p className="font-serif text-xl font-bold text-white sm:text-2xl">
                {words}
              </p>
              <p className="mt-0.5 text-[11px] text-white/55">Words</p>
            </div>
            <div>
              <p className="font-serif text-lg font-bold text-white sm:text-xl">
                {publishedLabel}
              </p>
              <p className="mt-0.5 text-[11px] text-white/55">Published</p>
            </div>
          </div>
        </aside>

        {/* RIGHT COLUMN: Swiss-grid Top Meta + Headline + Full Review Body */}
        <main className="relative flex flex-col lg:col-span-7">
          {/* Top-right Meta & Navigation Band (hidden on mobile since top bar already has Back to shelf) */}
          <div className="hidden flex-wrap items-start justify-between gap-6 border-b border-black/15 px-5 py-6 sm:px-8 lg:flex lg:px-12 lg:py-8">
            <p className="text-xs leading-snug text-black/70">
              (Book review by
              <br />
              Abdul Razzaq Ansari)
            </p>

            <nav className="flex items-center gap-6 text-xs font-medium text-foreground">
              <div className="flex flex-col gap-1">
                <Link href="/" className="hover:text-accent">
                  Home
                </Link>
                <Link href="/#reviews" className="hover:text-accent">
                  All reviews
                </Link>
              </div>
              <SubscribeButton
                label="Subscribe ↗"
                className="cursor-pointer self-start hover:text-accent"
              />
            </nav>
          </div>

          {/* Headline Block (separated by hairline + crosshair at the left seam) */}
          <div className="relative border-b border-black/15 px-5 py-8 sm:px-8 sm:py-10 lg:px-12 lg:py-12">
            {/* Hairline intersection crosshair */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-2.5 -left-2 hidden font-mono text-sm text-black/45 lg:block"
            >
              +
            </span>

            {review.book_author && (
              <p className="font-mono text-xs text-accent">
                {review.book_title || review.title} · {review.book_author}
              </p>
            )}
            <h1 className="mt-2 max-w-2xl font-serif text-3xl font-bold leading-[1.08] tracking-tight text-foreground sm:text-5xl">
              {review.title}
            </h1>
          </div>

          {/* Review Body */}
          <article className="flex-1 bg-white px-5 py-8 sm:px-8 sm:py-10 lg:px-12 lg:py-12">
            <div
              className="tiptap max-w-2xl text-base leading-relaxed text-foreground/90"
              dangerouslySetInnerHTML={{
                __html: review.content || "<p>No review content yet.</p>",
              }}
            />

            {/* End-of-Review Reader Newsletter Prompt */}
            <div className="mt-14 max-w-2xl border-t border-black/15 pt-8">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h2 className="font-serif text-xl font-bold text-foreground">
                    Enjoyed these notes?
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-black/65">
                    Pick whether you want emails when new book reviews go live
                    or when reader signups open.
                  </p>
                </div>
                <SubscribeButton
                  label="Get notified ↗"
                  className="shrink-0 cursor-pointer bg-accent px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-foreground"
                />
              </div>
            </div>
          </article>
        </main>
      </div>
    </div>
  );
}

export default function ReviewPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#f5f4f0] font-mono text-xs text-black/60">
          Loading review...
        </div>
      }
    >
      <ReviewContent params={params} />
    </Suspense>
  );
}
