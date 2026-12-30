import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import SubscribeButton from "@/components/SubscribeModal";
import BookOrbitRibbon from "@/components/BookOrbitRibbon";
import ReviewsShelf, { ShelfReview } from "@/components/ReviewsShelf";
import CopyrightYear from "@/components/CopyrightYear";

type Review = ShelfReview;

const SAMPLE_REVIEWS: Review[] = [
  {
    review_id: "sample-1",
    book_id: "sample-b1",
    slug: "piranesi-susanna-clarke",
    title: "Piranesi",
    book_title: "Piranesi",
    book_author: "Susanna Clarke",
    book_cover_url: "https://covers.openlibrary.org/b/isbn/9781635575637-L.jpg",
    published_at: "2026-12-14T10:00:00Z",
    content:
      "Susanna Clarke builds an entire world out of tides, marble statues, and journal entries without ever rushing the mystery.\n\nIn the early chapters you are simply mapping the Halls alongside the narrator, watching the ocean climb the staircases and learning why he trusts the Other.\n\nBy the time the cracks in his memory appear, the quiet wonder has already hooked you, making every small revelation hit twice as hard.",
  },
  {
    review_id: "sample-2",
    book_id: "sample-b2",
    slug: "the-remains-of-the-day",
    title: "The Remains of the Day",
    book_title: "The Remains of the Day",
    book_author: "Kazuo Ishiguro",
    book_cover_url: "https://covers.openlibrary.org/b/isbn/9780679731726-L.jpg",
    published_at: "2026-12-08T10:00:00Z",
    content:
      "Stevens tells you he is taking a simple motoring trip through the English countryside, yet every polite sentence hides decades of regret.",
  },
  {
    review_id: "sample-3",
    book_id: "sample-b3",
    slug: "dune-frank-herbert",
    title: "Dune",
    book_title: "Dune",
    book_author: "Frank Herbert",
    book_cover_url: "https://covers.openlibrary.org/b/isbn/9780441172719-L.jpg",
    published_at: "2026-11-29T10:00:00Z",
    content:
      "More than a desert epic, Dune reads like a study of ecology, politics, and the danger of believing your own myths.",
  },
  {
    review_id: "sample-4",
    book_id: "sample-b4",
    slug: "norwegian-wood",
    title: "Norwegian Wood",
    book_title: "Norwegian Wood",
    book_author: "Haruki Murakami",
    book_cover_url: "https://covers.openlibrary.org/b/isbn/9780375704024-L.jpg",
    published_at: "2026-11-18T10:00:00Z",
    content:
      "Set in late-1960s Tokyo, grief, memory, and late-night walks carry the story with honest portraits of young people trying to stay afloat.",
  },
  {
    review_id: "sample-5",
    book_id: "sample-b5",
    slug: "project-hail-mary",
    title: "Project Hail Mary",
    book_title: "Project Hail Mary",
    book_author: "Andy Weir",
    book_cover_url: "https://covers.openlibrary.org/b/isbn/9780593135204-L.jpg",
    published_at: "2026-11-05T10:00:00Z",
    content:
      "A pure problem-solving page-turner that still manages to have real heart once Ryland Grace meets an unexpected ally mid-mission.",
  },
  {
    review_id: "sample-6",
    book_id: "sample-b6",
    slug: "the-secret-history",
    title: "The Secret History",
    book_title: "The Secret History",
    book_author: "Donna Tartt",
    book_cover_url: "https://covers.openlibrary.org/b/isbn/9781400031702-L.jpg",
    published_at: "2026-10-22T10:00:00Z",
    content:
      "You know who dies on page one, yet Donna Tartt makes the slow unraveling of a small Vermont classics clique impossible to look away from.",
  },
  {
    review_id: "sample-7",
    book_id: "sample-b7",
    slug: "pachinko-min-jin-lee",
    title: "Pachinko",
    book_title: "Pachinko",
    book_author: "Min Jin Lee",
    book_cover_url: "https://covers.openlibrary.org/b/isbn/9781455563920-L.jpg",
    published_at: "2026-10-10T10:00:00Z",
    content:
      "Spanning four generations of a Korean family in Japan, Pachinko turns quiet endurance into unforgettable storytelling.",
  },
  {
    review_id: "sample-8",
    book_id: "sample-b8",
    slug: "educated-tara-westover",
    title: "Educated",
    book_title: "Educated",
    book_author: "Tara Westover",
    book_cover_url: "https://covers.openlibrary.org/b/isbn/9780399590504-L.jpg",
    published_at: "2026-09-28T10:00:00Z",
    content:
      "A memoir about growing up off the grid in Idaho and the painful cost of teaching yourself a different version of the world.",
  },
  {
    review_id: "sample-9",
    book_id: "sample-b9",
    slug: "circe-madeline-miller",
    title: "Circe",
    book_title: "Circe",
    book_author: "Madeline Miller",
    book_cover_url: "https://covers.openlibrary.org/b/isbn/9780316556347-L.jpg",
    published_at: "2026-09-14T10:00:00Z",
    content:
      "Madeline Miller takes a minor figure from Homer and gives her centuries of solitude, craft, and hard-won independence.",
  },
];

async function getPublishedReviews(): Promise<{
  reviews: Review[];
  isSample: boolean;
}> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
  try {
    const res = await fetch(`${apiUrl}/reviews`, { cache: "no-store" });
    if (!res.ok) return { reviews: SAMPLE_REVIEWS, isSample: true };
    const data = await res.json();
    const list = Array.isArray(data.reviews) ? data.reviews : [];
    if (list.length === 0) return { reviews: SAMPLE_REVIEWS, isSample: true };
    return { reviews: list, isSample: false };
  } catch {
    return { reviews: SAMPLE_REVIEWS, isSample: true };
  }
}

function getParagraphs(content: string | null): string[] {
  if (!content) return [];
  // If writer placed a Preview Break (<hr>), only preview what comes before it
  const beforeBreak = content.split(/<hr\s*\/?>/i)[0];
  // Extract individual <p> blocks (skip <h2> headings in the card excerpt)
  const pMatches = Array.from(
    beforeBreak.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi),
  )
    .map((m) => m[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim())
    .filter(Boolean);

  const blocks =
    pMatches.length > 0
      ? pMatches
      : beforeBreak
          .replace(/<[^>]+>/g, " ")
          .split(/\n\s*\n/)
          .map((p) => p.replace(/\s+/g, " ").trim())
          .filter(Boolean);

  // Enforce max ~70 words so the featured panel never overflows
  const MAX_WORDS = 70;
  const result: string[] = [];
  let count = 0;
  for (const para of blocks.slice(0, 3)) {
    const words = para.split(" ");
    if (count + words.length <= MAX_WORDS) {
      result.push(para);
      count += words.length;
    } else {
      const remaining = MAX_WORDS - count;
      if (remaining > 8) {
        result.push(`${words.slice(0, remaining).join(" ")}...`);
      }
      break;
    }
  }
  return result;
}

async function HomeContent() {
  const { reviews, isSample } = await getPublishedReviews();
  const latestReview = reviews[0] ?? null;
  const archiveReviews = reviews.slice(1);

  return (
    <div className="min-h-screen bg-background text-foreground md:grid md:grid-cols-12 md:grid-rows-[auto_1fr]">
      {/* 1. TOP-LEFT TERRACOTTA HEADER */}
      <header className="bg-accent px-5 pb-10 pt-5 text-white md:col-span-7 md:col-start-1 md:row-start-1 md:px-8 md:pb-12 md:pt-6 lg:px-12 lg:pb-14">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-5 md:gap-8">
            <Link href="/" className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white p-1">
                <Image
                  src="/logo.svg"
                  alt="pubooks logo"
                  width={20}
                  height={20}
                  className="h-full w-full object-contain"
                  priority
                />
              </span>
              <span className="font-sans text-sm font-bold tracking-tight">
                pubooks
              </span>
            </Link>

            <nav className="flex items-center gap-4 text-xs font-medium text-white/90 sm:text-sm md:gap-6">
              <a href="#reviews" className="hover:text-white hover:underline">
                Reviews
              </a>
              <SubscribeButton
                label="Subscribe"
                className="cursor-pointer hover:text-white hover:underline"
              />
            </nav>
          </div>

          {/* Social Links */}
          <div className="flex items-center gap-4 text-white/90">
            <a
              href="https://www.linkedin.com/in/abdul-razzaq-ansari-b45b8a397/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="transition hover:text-white"
            >
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-3.5 w-3.5"
                aria-hidden="true"
              >
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
              </svg>
            </a>
            <a
              href="https://instagram.com/rajak01013"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="transition hover:text-white"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-3.5 w-3.5"
                aria-hidden="true"
              >
                <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
              </svg>
            </a>
            <a
              href="https://github.com/Rajak13"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="transition hover:text-white"
            >
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-3.5 w-3.5"
                aria-hidden="true"
              >
                <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
              </svg>
            </a>
          </div>
        </div>

        {/* Hero Headline + Section Jump List */}
        <div className="mt-10 grid items-center gap-6 sm:grid-cols-12 md:mt-12 lg:mt-14">
          <div className="sm:col-span-8">
            <h1 className="font-display text-4xl font-bold leading-[1.05] tracking-normal text-white sm:text-5xl lg:text-[3.25rem]">
              Notes from my bookshelf
            </h1>
            <p className="mt-4 max-w-md font-serif text-sm leading-relaxed text-white/90 sm:text-base">
              Full book reviews written chapter by chapter as I read, kept in
              one quiet place for anyone looking for their next read.
            </p>
          </div>

          <ul className="hidden space-y-2.5 border-l border-white/30 pl-4 text-xs font-semibold tracking-wide text-white/75 sm:col-span-4 sm:block lg:text-sm">
            <li className="text-white">
              <a href="#latest" className="hover:underline">
                Latest review
              </a>
            </li>
            <li>
              <a href="#reviews" className="hover:text-white hover:underline">
                Published shelf
              </a>
            </li>
            <li>
              <SubscribeButton
                label="Get notified"
                className="cursor-pointer hover:text-white hover:underline"
              />
            </li>
          </ul>
        </div>
      </header>

      {/* 2. RIGHT DARK PANEL: Full-height dark ink column with sticky inner content */}
      <aside
        id="latest"
        className="bg-panel-dark text-white md:col-span-5 md:col-start-8 md:row-span-2 md:row-start-1"
      >
        <div className="flex flex-col justify-start gap-7 px-5 py-7 md:sticky md:top-0 md:gap-8 md:px-7 md:py-7 lg:px-10 lg:py-9">
          {/* Top Row: Label on left, Large Sharp Book Cover with 3D Orbit Ribbon on right */}
          <div className="grid grid-cols-12 items-start gap-4">
            <div className="col-span-4">
              <h2 className="font-sans text-sm font-extrabold uppercase leading-tight tracking-tight text-accent sm:text-base">
                Latest
                <br />
                review
              </h2>
              <a
                href="#reviews"
                className="mt-2 inline-block text-xs text-white/75 underline underline-offset-4 hover:text-white"
              >
                See previous reviews
              </a>
            </div>

            <div className="col-span-8 flex justify-center">
              {latestReview ? (
                <BookOrbitRibbon>
                  <div className="book-open-reveal w-full max-w-[180px] overflow-hidden rounded-sm shadow-2xl md:max-w-[200px] lg:max-w-[235px]">
                    {latestReview.book_cover_url ? (
                      <img
                        src={latestReview.book_cover_url}
                        alt={latestReview.book_title || latestReview.title}
                        className="aspect-[2/3] w-full object-cover"
                      />
                    ) : (
                      <div className="flex aspect-[2/3] w-full flex-col justify-between bg-accent p-5 text-white">
                        <span className="font-mono text-[10px] text-white/80">
                          pubooks
                        </span>
                        <div>
                          <p className="font-serif text-2xl font-bold leading-[1.05]">
                            {latestReview.book_title || latestReview.title}
                          </p>
                          <p className="mt-2 text-xs font-medium text-white/90">
                            {latestReview.book_author || "Abdul Razzaq Ansari"}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </BookOrbitRibbon>
              ) : null}
            </div>
          </div>

          {/* Bottom Row: Author + Title + Button on left, Multi-paragraph Excerpt on right */}
          {latestReview && (
            <div className="grid items-start gap-5 sm:grid-cols-12">
              <div className="sm:col-span-5">
                {latestReview.book_author && (
                  <p className="text-xs text-white/75 lg:text-sm">
                    {latestReview.book_author}
                  </p>
                )}
                <h3 className="mt-1 font-serif text-3xl font-bold leading-none text-white lg:text-4xl">
                  {latestReview.title}
                </h3>
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <Link
                    href={`/reviews/${latestReview.slug}`}
                    className="inline-flex items-center justify-center whitespace-nowrap rounded-full border border-white/70 px-5 py-1.5 text-xs font-medium text-white transition hover:border-accent hover:bg-accent lg:text-sm"
                  >
                    Read full review
                  </Link>
                  <a
                    href={`https://www.amazon.com/s?k=${encodeURIComponent(
                      `${latestReview.book_title || latestReview.title} ${latestReview.book_author || ""}`.trim(),
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center whitespace-nowrap rounded-full bg-accent px-4 py-1.5 text-xs font-medium text-white transition hover:bg-white hover:text-foreground lg:text-sm"
                  >
                    Buy now ↗
                  </a>
                </div>
              </div>

              <div className="space-y-3 sm:col-span-7">
                {getParagraphs(latestReview.content).map((para, idx) => (
                  <p
                    key={idx}
                    className="text-xs leading-relaxed text-white/85 lg:text-sm lg:leading-relaxed"
                  >
                    {para}
                  </p>
                ))}
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* 3. BOTTOM-LEFT WHITE SHELF: Reference sidebar-label + 3-col borderless covers (6 per page) */}
      <section
        id="reviews"
        className="flex flex-col justify-between bg-background px-5 py-8 md:col-span-7 md:col-start-1 md:row-start-2 md:px-8 md:py-10 lg:px-12"
      >
        <ReviewsShelf
          reviews={archiveReviews.length > 0 ? archiveReviews : reviews}
          totalPublished={reviews.length}
          isSample={isSample}
        />

        <footer className="mt-12 border-t border-black/10 pt-4 font-mono text-[11px] text-black/55">
          © <CopyrightYear /> Abdul Razzaq Ansari · pubooks. All rights
          reserved.
        </footer>
      </section>
    </div>
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background md:grid md:grid-cols-12">
          <div className="bg-accent md:col-span-7" />
          <div className="bg-panel-dark md:col-span-5" />
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
