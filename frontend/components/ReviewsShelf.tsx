"use client";

import { useState } from "react";
import Link from "next/link";

export interface ShelfReview {
  review_id: string;
  book_id: string;
  slug: string;
  title: string;
  content: string | null;
  published_at: string | null;
  book_title?: string;
  book_author?: string;
  book_cover_url?: string | null;
}

interface ReviewsShelfProps {
  reviews: ShelfReview[];
  totalPublished: number;
  isSample: boolean;
}

const ITEMS_PER_PAGE = 6;

export default function ReviewsShelf({
  reviews,
  totalPublished,
  isSample,
}: ReviewsShelfProps) {
  const [page, setPage] = useState(1);
  const [failedCovers, setFailedCovers] = useState<Record<string, boolean>>({});

  const totalPages = Math.max(1, Math.ceil(reviews.length / ITEMS_PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * ITEMS_PER_PAGE;
  const visibleReviews = reviews.slice(start, start + ITEMS_PER_PAGE);

  return (
    <div className="grid gap-6 sm:grid-cols-12">
      {/* Left Label Column */}
      <div className="sm:col-span-3 lg:col-span-2">
        <h2 className="font-sans text-xs font-extrabold uppercase leading-tight tracking-tight text-accent sm:text-sm">
          Published
          <br />
          reviews
        </h2>
        <p className="mt-2 font-mono text-[11px] text-black/50">
          {totalPublished} {totalPublished === 1 ? "book" : "books"}
          {isSample ? " (sample)" : ""}
        </p>
      </div>

      {/* Right 3-Column Borderless Book Covers Grid + Pagination */}
      <div className="sm:col-span-9 lg:col-span-10">
        <div className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3">
          {visibleReviews.map((review) => (
            <Link
              key={review.review_id}
              href={`/reviews/${review.slug}`}
              className="group block"
            >
              <div className="aspect-[2/3] w-full overflow-hidden bg-panel-dark shadow-sm transition-transform duration-300 group-hover:-translate-y-1">
                {review.book_cover_url && !failedCovers[review.review_id] ? (
                  <img
                    src={review.book_cover_url}
                    alt={review.book_title || review.title}
                    onError={() =>
                      setFailedCovers((prev) => ({
                        ...prev,
                        [review.review_id]: true,
                      }))
                    }
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full flex-col justify-between p-3.5 text-white">
                    <span className="font-mono text-[10px] text-white/60">
                      pubooks
                    </span>
                    <div>
                      <p className="font-serif text-base font-bold leading-tight">
                        {review.book_title || review.title}
                      </p>
                      {review.book_author && (
                        <p className="mt-1 text-[11px] text-white/70">
                          {review.book_author}
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-2.5">
                {review.book_author && (
                  <p className="text-[11px] text-black/60">
                    {review.book_author}
                  </p>
                )}
                <h3 className="mt-0.5 text-xs font-bold leading-snug text-accent group-hover:underline sm:text-sm">
                  {review.title}
                </h3>
              </div>
            </Link>
          ))}
        </div>

        {totalPages > 1 && (
          <nav
            aria-label="Reviews pagination"
            className="mt-8 flex items-center justify-between border-t border-black/10 pt-4"
          >
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="cursor-pointer rounded-full border border-black/20 px-3.5 py-1 text-xs font-medium text-foreground transition hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-35"
            >
              Previous
            </button>

            <div className="flex items-center gap-1.5">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                (pageNum) => (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => setPage(pageNum)}
                    aria-current={pageNum === currentPage ? "page" : undefined}
                    className={`h-7 w-7 cursor-pointer rounded-full font-mono text-xs transition ${
                      pageNum === currentPage
                        ? "bg-accent font-bold text-white"
                        : "text-black/65 hover:bg-black/5"
                    }`}
                  >
                    {pageNum}
                  </button>
                ),
              )}
            </div>

            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="cursor-pointer rounded-full border border-black/20 px-3.5 py-1 text-xs font-medium text-foreground transition hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-35"
            >
              Next
            </button>
          </nav>
        )}
      </div>
    </div>
  );
}
