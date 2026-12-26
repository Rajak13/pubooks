"use client";
import { useState, useEffect, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import type { Book, Review } from "@/app/types/interface";

function makeSlug(title: string): string {
  const base = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${base}-${Date.now()}`;
}

function getAmazonUrl(book: Book): string {
  const query = book.isbn ? book.isbn : `${book.title} ${book.author}`.trim();
  return `https://www.amazon.com/s?k=${encodeURIComponent(query)}`;
}

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [books, setBooks] = useState<Book[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);

  // Add Book modal state
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [coverUrl, setCoverUrl] = useState("");
  const [isbn, setIsbn] = useState("");
  const [bookError, setBookError] = useState("");
  const [fetchingCover, setFetchingCover] = useState(false);

  // Selected Book inspector & inline edit toggle
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [editingBook, setEditingBook] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editAuthor, setEditAuthor] = useState("");
  const [editCoverUrl, setEditCoverUrl] = useState("");
  const [editIsbn, setEditIsbn] = useState("");
  const [editMessage, setEditMessage] = useState("");

  // Search, filter & broken image fallback
  const [searchQuery, setSearchQuery] = useState("");
  const [reviewFilter, setReviewFilter] = useState<
    "ALL" | "DRAFT" | "PUBLISHED"
  >("ALL");
  const [failedCovers, setFailedCovers] = useState<Record<string, boolean>>({});

  const router = useRouter();

  const selectBook = (book: Book) => {
    setSelectedBook(book);
    setEditingBook(false);
    setEditTitle(book.title);
    setEditAuthor(book.author);
    setEditCoverUrl(book.cover_url || "");
    setEditIsbn(book.isbn || "");
    setEditMessage("");
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      document
        .getElementById("book-details")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  useEffect(() => {
    async function loadDashboard() {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
      try {
        const res = await fetch(`${apiUrl}/auth/me`, {
          method: "GET",
          credentials: "include",
        });

        if (!res.ok) {
          router.push("/login");
          return;
        }
        setAuthorized(true);
        const booksRes = await fetch(`${apiUrl}/auth/books`, {
          method: "GET",
          credentials: "include",
        });
        const reviewsRes = await fetch(`${apiUrl}/reviews/manage`, {
          method: "GET",
          credentials: "include",
        });

        const booksData: Book[] = await booksRes.json();
        const reviewsData = await reviewsRes.json();

        setBooks(booksData);
        if (booksData.length > 0) {
          // Default right panel to the latest book added
          const latest = booksData[booksData.length - 1];
          setSelectedBook(latest);
          setEditTitle(latest.title);
          setEditAuthor(latest.author);
          setEditCoverUrl(latest.cover_url || "");
          setEditIsbn(latest.isbn || "");
        }
        setReviews(reviewsData.reviews || []);
      } catch (err) {
        console.error("Failed to load dashboard", err);
      } finally {
        setLoading(false);
      }
    }
    loadDashboard();
  }, [router]);

  const handleLogout = async () => {
    await fetch(
      `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"}/auth/logout`,
      { method: "POST", credentials: "include" },
    );

    router.push("/");
  };

  const handleAutoFetchCover = async () => {
    if (!title.trim()) {
      setBookError("Enter a book title first to look up its cover.");
      return;
    }
    setBookError("");
    setFetchingCover(true);
    try {
      const res = await fetch(
        `https://openlibrary.org/search.json?title=${encodeURIComponent(title.trim())}&limit=1`,
      );
      const data = await res.json();
      const doc = data.docs?.[0];
      if (!doc) {
        setBookError(
          "No match found on Open Library. You can paste a URL manually.",
        );
        return;
      }
      if (!author && doc.author_name?.[0]) {
        setAuthor(doc.author_name[0]);
      }
      if (doc.isbn?.[0] && !isbn) {
        setIsbn(doc.isbn[0]);
      }
      if (doc.cover_i) {
        setCoverUrl(`https://covers.openlibrary.org/b/id/${doc.cover_i}-L.jpg`);
      } else {
        setBookError("Book found, but no cover image was available.");
      }
    } catch {
      setBookError("Could not reach Open Library right now.");
    } finally {
      setFetchingCover(false);
    }
  };

  const handleAddBook = async (e: FormEvent) => {
    e.preventDefault();
    setBookError("");

    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"}/auth/books`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          title,
          author,
          cover_url: coverUrl || null,
          isbn: isbn || null,
        }),
      },
    );
    const data = await res.json();
    if (!res.ok) {
      setBookError(data.error || data.message || "Could not add book");
      return;
    }

    setBooks((prev) => [data, ...prev]);
    setTitle("");
    setAuthor("");
    setCoverUrl("");
    setIsbn("");
    setAddModalOpen(false);
    selectBook(data);
  };

  const handleUpdateBook = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedBook) return;
    setEditMessage("");

    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"}/auth/books/${selectedBook.book_id}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          title: editTitle || undefined,
          author: editAuthor || undefined,
          cover_url: editCoverUrl || undefined,
          isbn: editIsbn || undefined,
        }),
      },
    );

    const data = await res.json();
    if (!res.ok) {
      setEditMessage(data.error || data.message || "Update failed");
      return;
    }

    const updated: Book = data.updatedBook;
    setBooks((prev) =>
      prev.map((b) => (b.book_id === updated.book_id ? updated : b)),
    );
    setFailedCovers((prev) => ({ ...prev, [updated.book_id]: false }));
    selectBook(updated);
    setEditMessage("Saved.");
  };

  const handleStartReview = async (book: Book) => {
    const slug = makeSlug(book.title);

    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"}/reviews`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          book_id: book.book_id,
          title: book.title,
          slug,
          content: "",
        }),
      },
    );

    const data = await res.json();
    if (res.ok) {
      router.push(`/write/${data.review.review_id}`);
    }
  };

  const handleDeleteBook = async (book: Book) => {
    if (!window.confirm(`Delete "${book.title}" and all its reviews?`)) return;

    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"}/auth/books/${book.book_id}`,
      {
        method: "DELETE",
        credentials: "include",
      },
    );

    if (res.ok) {
      const remainingBooks = books.filter((b) => b.book_id !== book.book_id);
      setBooks(remainingBooks);
      setReviews((prev) => prev.filter((r) => r.book_id !== book.book_id));
      if (selectedBook?.book_id === book.book_id) {
        if (remainingBooks.length > 0) {
          selectBook(remainingBooks[0]);
        } else {
          setSelectedBook(null);
        }
      }
    }
  };

  const handleDeleteReview = async (review: Review) => {
    if (!window.confirm(`Delete review "${review.title}"?`)) return;

    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"}/reviews/${review.review_id}`,
      {
        method: "DELETE",
        credentials: "include",
      },
    );

    if (res.ok) {
      setReviews((prev) =>
        prev.filter((r) => r.review_id !== review.review_id),
      );
      localStorage.removeItem(`draft-${review.review_id}`);
    }
  };

  if (loading || !authorized) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background font-mono text-xs text-black/60">
        Loading workspace...
      </div>
    );
  }

  const filteredBooks = books.filter((b) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q)
    );
  });

  const filteredReviews = reviews.filter((r) => {
    if (reviewFilter !== "ALL" && r.status !== reviewFilter) return false;
    if (!searchQuery.trim()) return true;
    return r.title.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const activeBook = selectedBook || books[0] || null;

  return (
    <div className="min-h-screen bg-background text-foreground lg:grid lg:grid-cols-12">
      {/* LEFT MAIN STAGE (no sidebar, no topbar) */}
      <main className="px-5 pb-28 pt-7 sm:px-8 lg:col-span-8 lg:px-12 lg:pt-10">
        {/* Inline Search & + Add Book Modal Trigger */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="relative min-w-[220px] max-w-md flex-1">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-black/45"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search books or reviews..."
              className="w-full rounded-full border border-black/15 bg-black/[0.03] py-2.5 pl-11 pr-4 text-sm text-foreground outline-none transition placeholder:text-black/45 focus:border-foreground focus:bg-white"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              setBookError("");
              setAddModalOpen(true);
            }}
            className="cursor-pointer rounded-full bg-accent px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-foreground sm:text-sm"
          >
            + Add book
          </button>
        </div>

        {/* My Books Grid */}
        <section id="books" className="mt-9">
          <div className="flex items-baseline justify-between">
            <h1 className="font-serif text-3xl font-bold tracking-tight text-foreground">
              My books
            </h1>
            <span className="font-mono text-xs text-black/50">
              {filteredBooks.length}{" "}
              {filteredBooks.length === 1 ? "book" : "books"}
            </span>
          </div>

          {filteredBooks.length === 0 ? (
            <p className="mt-5 rounded-xl border border-dashed border-black/20 p-6 text-sm text-black/60">
              {books.length === 0
                ? "No books yet. Click + Add book above to add your first title."
                : "No books match your search."}
            </p>
          ) : (
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filteredBooks.map((book) => {
                const isSelected = activeBook?.book_id === book.book_id;
                const hasValidCover =
                  book.cover_url && !failedCovers[book.book_id];

                return (
                  <button
                    key={book.book_id}
                    type="button"
                    onClick={() => selectBook(book)}
                    className={`group flex cursor-pointer items-center gap-4 rounded-xl border p-3 text-left transition-colors ${
                      isSelected
                        ? "border-accent bg-accent/[0.04]"
                        : "border-black/10 hover:border-black/35"
                    }`}
                  >
                    <div className="aspect-[2/3] w-20 shrink-0 overflow-hidden rounded-md bg-panel-dark">
                      {hasValidCover ? (
                        <img
                          src={book.cover_url as string}
                          alt={book.title}
                          onError={() =>
                            setFailedCovers((prev) => ({
                              ...prev,
                              [book.book_id]: true,
                            }))
                          }
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full flex-col justify-between p-2 text-white">
                          <span className="font-mono text-[8px] text-white/55">
                            pubooks
                          </span>
                          <p className="line-clamp-3 font-serif text-xs font-bold leading-tight">
                            {book.title}
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <h2 className="line-clamp-2 font-serif text-base font-bold leading-snug text-foreground group-hover:text-accent">
                        {book.title}
                      </h2>
                      <p className="mt-1 truncate text-xs text-black/60">
                        {book.author}
                      </p>
                      <span className="mt-2.5 inline-block font-mono text-[11px] text-accent">
                        {isSelected ? "Selected" : "Details →"}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Reviews List */}
        <section id="reviews" className="mt-12 border-t border-black/10 pt-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-serif text-2xl font-bold tracking-tight text-foreground">
              Your reviews
            </h2>

            <div className="flex items-center gap-1.5">
              {(["ALL", "DRAFT", "PUBLISHED"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setReviewFilter(tab)}
                  className={`cursor-pointer rounded-full px-3.5 py-1 text-xs font-medium transition ${
                    reviewFilter === tab
                      ? "bg-foreground text-background"
                      : "text-black/60 hover:bg-black/5"
                  }`}
                >
                  {tab === "ALL"
                    ? "All"
                    : tab === "DRAFT"
                      ? "Drafts"
                      : "Published"}
                </button>
              ))}
            </div>
          </div>

          {filteredReviews.length === 0 ? (
            <p className="mt-5 rounded-xl border border-dashed border-black/20 p-6 text-sm text-black/60">
              No reviews in this view yet. Pick any book above to start writing.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-black/10 border-y border-black/10">
              {filteredReviews.map((review) => (
                <div
                  key={review.review_id}
                  className="flex flex-wrap items-center justify-between gap-4 py-4"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2.5">
                      <h3 className="truncate font-serif text-lg font-bold text-foreground">
                        {review.title}
                      </h3>
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-medium ${
                          review.status === "PUBLISHED"
                            ? "bg-accent text-white"
                            : "border border-black/25 text-black/70"
                        }`}
                      >
                        {review.status === "PUBLISHED" ? "Published" : "Draft"}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate font-mono text-[11px] text-black/50">
                      /{review.slug}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      href={`/write/${review.review_id}`}
                      className="shrink-0 rounded-full border border-foreground px-4 py-1.5 text-xs font-medium text-foreground transition hover:border-accent hover:bg-accent hover:text-white"
                    >
                      Edit →
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDeleteReview(review)}
                      className="shrink-0 cursor-pointer rounded-full border border-black/20 px-3.5 py-1.5 text-xs font-medium text-black/65 transition hover:border-accent hover:bg-accent hover:text-white"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* RIGHT PANEL: Always Book Details (never Add Book) */}
      <aside
        id="book-details"
        className="border-t border-black/10 bg-panel-dark px-6 py-8 pb-28 text-white sm:px-8 lg:sticky lg:top-0 lg:col-span-4 lg:h-screen lg:overflow-y-auto lg:border-l lg:border-t-0 lg:pb-24"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl font-bold text-white">
            Book details
          </h2>
          {activeBook && (
            <button
              type="button"
              onClick={() => setEditingBook((prev) => !prev)}
              className="cursor-pointer font-mono text-[11px] text-white/65 underline underline-offset-4 hover:text-white"
            >
              {editingBook ? "Close edit" : "Edit book"}
            </button>
          )}
        </div>

        {activeBook ? (
          <div className="mt-6 flex flex-col items-center text-center">
            <div className="aspect-[2/3] w-40 overflow-hidden rounded-md border border-white/15 bg-accent shadow-xl">
              {activeBook.cover_url && !failedCovers[activeBook.book_id] ? (
                <img
                  src={activeBook.cover_url}
                  alt={activeBook.title}
                  onError={() =>
                    setFailedCovers((prev) => ({
                      ...prev,
                      [activeBook.book_id]: true,
                    }))
                  }
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full flex-col justify-between p-4 text-left text-white">
                  <span className="font-mono text-[10px] text-white/75">
                    pubooks
                  </span>
                  <div>
                    <p className="font-serif text-lg font-bold leading-tight">
                      {activeBook.title}
                    </p>
                    <p className="mt-1 text-xs text-white/85">
                      {activeBook.author}
                    </p>
                  </div>
                </div>
              )}
            </div>

            <h3 className="mt-5 font-serif text-2xl font-bold leading-tight text-white">
              {activeBook.title}
            </h3>
            <p className="mt-1 text-xs text-white/70">{activeBook.author}</p>

            {/* 5-Star Rating Indicator */}
            <div
              className="mt-3 flex items-center justify-center gap-1 text-accent"
              aria-label="5 out of 5 stars"
            >
              {Array.from({ length: 5 }).map((_, i) => (
                <svg
                  key={i}
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="h-4 w-4"
                  aria-hidden="true"
                >
                  <path d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z" />
                </svg>
              ))}
            </div>

            {/* 3-Column Metadata Strip (mirrors reference) */}
            <div className="mt-5 grid w-full grid-cols-3 divide-x divide-white/15 border-y border-white/15 py-3 text-center">
              <div className="px-2">
                <p className="font-mono text-xs font-semibold text-white">
                  #{activeBook.book_id}
                </p>
                <p className="mt-0.5 text-[11px] text-white/55">Shelf ID</p>
              </div>
              <div className="px-2">
                <p className="truncate font-mono text-xs font-semibold text-white">
                  {activeBook.isbn || "—"}
                </p>
                <p className="mt-0.5 text-[11px] text-white/55">ISBN</p>
              </div>
              <div className="px-2">
                <p className="font-mono text-xs font-semibold text-white">
                  {
                    reviews.filter((r) => r.book_id === activeBook.book_id)
                      .length
                  }
                </p>
                <p className="mt-0.5 text-[11px] text-white/55">Reviews</p>
              </div>
            </div>

            {/* Action Buttons: Write Review + Buy on Amazon */}
            <div className="mt-6 flex w-full flex-col gap-2.5">
              <button
                type="button"
                onClick={() => handleStartReview(activeBook)}
                className="w-full cursor-pointer rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white hover:text-foreground"
              >
                Write review →
              </button>
              <a
                href={getAmazonUrl(activeBook)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full rounded-full border border-white/35 px-5 py-2.5 text-center text-sm font-medium text-white transition hover:border-white hover:bg-white hover:text-foreground"
              >
                Buy now on Amazon ↗
              </a>
              <button
                type="button"
                onClick={() => handleDeleteBook(activeBook)}
                className="mt-1 w-full cursor-pointer rounded-full border border-white/15 px-5 py-2 text-xs font-medium text-white/60 transition hover:border-accent hover:bg-accent hover:text-white"
              >
                Delete book
              </button>
            </div>

            {/* Collapsible Edit Book Form */}
            {editingBook && (
              <form
                onSubmit={handleUpdateBook}
                className="mt-7 w-full space-y-3 border-t border-white/15 pt-5 text-left"
              >
                <input
                  placeholder="Book title"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs text-white outline-none focus:border-accent"
                />
                <input
                  placeholder="Author"
                  value={editAuthor}
                  onChange={(e) => setEditAuthor(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs text-white outline-none focus:border-accent"
                />
                <input
                  placeholder="Cover image URL"
                  value={editCoverUrl}
                  onChange={(e) => setEditCoverUrl(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs text-white outline-none focus:border-accent"
                />
                <input
                  placeholder="ISBN"
                  value={editIsbn}
                  onChange={(e) => setEditIsbn(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs text-white outline-none focus:border-accent"
                />
                {editMessage && (
                  <p className="font-mono text-[11px] text-accent">
                    {editMessage}
                  </p>
                )}
                <button
                  type="submit"
                  className="w-full cursor-pointer rounded-full border border-white/40 px-4 py-2 text-xs font-medium text-white transition hover:border-white hover:bg-white hover:text-foreground"
                >
                  Save changes
                </button>
              </form>
            )}
          </div>
        ) : (
          <p className="mt-10 text-center text-sm text-white/60">
            No books on your shelf yet. Click{" "}
            <span className="font-semibold text-white">+ Add book</span> to add
            your first one.
          </p>
        )}
      </aside>

      {/* Add Book Popup Modal */}
      {addModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-book-modal-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-white/15 bg-panel-dark p-6 text-white shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="add-book-modal-title"
                  className="font-serif text-2xl font-bold text-white"
                >
                  Add a book
                </h2>
                <p className="mt-1 text-xs text-white/65">
                  Type a title and click Fetch to pull the cover from Open
                  Library.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                aria-label="Close modal"
                className="cursor-pointer rounded-lg px-2 py-1 text-sm text-white/65 hover:bg-white/10 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddBook} className="mt-5 space-y-3">
              <div className="flex gap-2">
                <input
                  placeholder="Book title *"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  className="min-w-0 flex-1 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-white outline-none transition placeholder:text-white/50 focus:border-accent"
                />
                <button
                  type="button"
                  onClick={handleAutoFetchCover}
                  disabled={fetchingCover}
                  className="shrink-0 cursor-pointer rounded-xl border border-white/25 px-3.5 py-2 text-xs font-medium text-white transition hover:border-accent hover:bg-accent disabled:opacity-50"
                >
                  {fetchingCover ? "..." : "Fetch"}
                </button>
              </div>

              <input
                placeholder="Author *"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                required
                className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-white outline-none transition placeholder:text-white/50 focus:border-accent"
              />

              <input
                placeholder="Cover image URL (optional)"
                value={coverUrl}
                onChange={(e) => setCoverUrl(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-white outline-none transition placeholder:text-white/50 focus:border-accent"
              />

              <input
                placeholder="ISBN (optional)"
                value={isbn}
                onChange={(e) => setIsbn(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-white outline-none transition placeholder:text-white/50 focus:border-accent"
              />

              {coverUrl && (
                <div className="flex justify-center pt-1">
                  <img
                    src={coverUrl}
                    alt="Cover preview"
                    className="aspect-[2/3] w-20 rounded-md border border-white/15 object-cover"
                  />
                </div>
              )}

              {bookError && (
                <p className="rounded-lg bg-accent/25 px-3 py-2 text-xs font-medium text-white">
                  {bookError}
                </p>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="cursor-pointer rounded-full px-4 py-2 text-xs font-medium text-white/75 hover:bg-white/10"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="cursor-pointer rounded-full bg-accent px-5 py-2 text-sm font-semibold text-white transition hover:bg-white hover:text-foreground"
                >
                  Add book
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Floating Bottom Dock */}
      <nav
        aria-label="Dashboard dock"
        className="fixed bottom-5 left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 rounded-full border border-white/15 bg-panel-dark px-4 py-2 text-white shadow-xl sm:gap-5 sm:px-5"
      >
        <Link href="/" className="flex items-center gap-2 pr-1">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white p-1">
            <Image
              src="/logo.svg"
              alt="pubooks logo"
              width={16}
              height={16}
              className="h-full w-full object-contain"
            />
          </span>
          <span className="hidden font-display text-sm font-bold sm:inline">
            pubooks
          </span>
        </Link>

        <span className="h-4 w-px bg-white/20" aria-hidden="true" />

        <a
          href="#books"
          className="text-xs font-medium text-white/80 transition hover:text-white"
        >
          Books
        </a>
        <a
          href="#reviews"
          className="text-xs font-medium text-white/80 transition hover:text-white"
        >
          Reviews
        </a>
        <Link
          href="/"
          className="text-xs font-medium text-white/80 transition hover:text-white"
        >
          Site
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="cursor-pointer rounded-full bg-accent px-3.5 py-1 text-xs font-semibold text-white transition hover:bg-white hover:text-foreground"
        >
          Logout
        </button>
      </nav>
    </div>
  );
}
