"use client";
import { useParams, useRouter } from "next/navigation";
import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { useEditor, EditorContent } from "@tiptap/react";
import { StarterKit } from "@tiptap/starter-kit";
import { Highlight } from "@tiptap/extension-highlight";
import { Link as TiptapLink } from "@tiptap/extension-link";
import { Image as TiptapImage } from "@tiptap/extension-image";

interface ChapterItem {
  index: number;
  title: string;
  preview: string;
}

function extractChapters(html: string): ChapterItem[] {
  if (!html) return [];
  const matches = Array.from(
    html.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>([\s\S]*?)(?=<h2[^>]*>|$)/gi),
  );
  return matches.map((m, idx) => {
    const cleanTitle =
      m[1].replace(/<[^>]+>/g, "").trim() || `Chapter ${idx + 1}`;
    const cleanPreview = m[2]
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    return {
      index: idx,
      title: cleanTitle,
      preview: cleanPreview.slice(0, 85) || "Click to jump to this chapter",
    };
  });
}

function getWordCount(html: string): number {
  const plain = html
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!plain) return 0;
  return plain.split(" ").length;
}

function WriteContent() {
  const { id } = useParams();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [content, setContent] = useState("");
  const [status, setStatus] = useState("DRAFT");
  const [rating, setRating] = useState("");
  const [previewMode, setPreviewMode] = useState(false);
  const [chaptersOpenMobile, setChaptersOpenMobile] = useState(false);
  const [bookInfo, setBookInfo] = useState<{
    title: string;
    author: string;
    cover_url?: string | null;
  } | null>(null);
  const [saveStatus, setSaveStatus] = useState("Saved");

  const hasLoadedRef = useRef(false);
  const editorContainerRef = useRef<HTMLDivElement | null>(null);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Highlight,
      TiptapLink.configure({ openOnClick: false }),
      TiptapImage,
    ],
    content: "",
    immediatelyRender: false,
    onUpdate: ({ editor }) => {
      setContent(editor.getHTML());
    },
  });

  useEffect(() => {
    async function LoadWrite() {
      try {
        const res = await fetch("/api/auth/me", {
          method: "GET",
          credentials: "include",
        });

        if (!res.ok) {
          router.push("/login");
          return;
        }

        const reviews = await fetch(`/api/reviews/manage/${id}`, {
          method: "GET",
          credentials: "include",
        });

        if (reviews.status === 404) {
          router.push("/dashboard");
          return;
        }

        const data = await reviews.json();
        const r = data.review;

        let initialTitle = r.title || "";
        let initialContent = r.content || "";
        let initialRating = r.rating != null ? String(r.rating) : "";

        const localRaw = localStorage.getItem(`draft-${id}`);
        if (localRaw) {
          try {
            const localDraft = JSON.parse(localRaw);
            if (localDraft.content && localDraft.content !== initialContent) {
              initialTitle = localDraft.title || initialTitle;
              initialContent = localDraft.content;
              initialRating = localDraft.rating || initialRating;
            }
          } catch {
            // ignore malformed local draft
          }
        }

        setTitle(initialTitle);
        setSlug(r.slug);
        setContent(initialContent);
        setStatus(r.status || "DRAFT");
        setRating(initialRating);
        setBookInfo({
          title: r.book_title,
          author: r.book_author,
          cover_url: r.book_cover_url,
        });
      } catch (err) {
        console.error("Failed to load write page", err);
      } finally {
        setLoading(false);
        hasLoadedRef.current = true;
      }
    }
    LoadWrite();
  }, [id, router]);

  useEffect(() => {
    if (!loading && editor && content && editor.isEmpty) {
      editor.commands.setContent(content);
    }
  }, [loading, editor, content]);

  const SaveReviews = useCallback(async () => {
    setSaveStatus("Saving...");
    try {
      const res = await fetch(`/api/reviews/${id}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          slug,
          content,
          rating: rating !== "" ? Number(rating) : null,
        }),
      });
      await res.json();
      if (!res.ok) {
        throw new Error("Could not save review");
      }
      setSaveStatus("Saved");
    } catch (err) {
      setSaveStatus("Failed to save");
      console.error("Failed to save review", err);
    }
  }, [id, title, slug, content, rating]);

  useEffect(() => {
    if (loading || !hasLoadedRef.current) return;

    localStorage.setItem(
      `draft-${id}`,
      JSON.stringify({ title, content, rating, updatedAt: Date.now() }),
    );
    setSaveStatus("Unsaved...");

    const timer = setTimeout(() => {
      SaveReviews();
    }, 1500);

    return () => clearTimeout(timer);
  }, [id, title, content, rating, loading, SaveReviews]);

  const PostReviews = async () => {
    await SaveReviews();

    try {
      const res = await fetch(`/api/reviews/${id}/publish`, {
        method: "POST",
        credentials: "include",
      });
      if (!res.ok) {
        throw new Error("Could not publish review");
      }
      setStatus("PUBLISHED");
      localStorage.removeItem(`draft-${id}`);
    } catch (err) {
      console.error("Failed to post review", err);
    }
  };

  const chapters = useMemo(() => extractChapters(content), [content]);
  const wordCount = useMemo(() => getWordCount(content), [content]);

  const handleAddChapter = () => {
    if (!editor) return;
    const nextNum = chapters.length + 1;
    editor
      .chain()
      .focus("end")
      .insertContent(`<h2>Chapter ${nextNum}</h2><p></p>`)
      .run();
  };

  const handleJumpToChapter = (chapterIndex: number) => {
    if (!editorContainerRef.current) return;
    const headings = editorContainerRef.current.querySelectorAll("h2");
    const target = headings[chapterIndex];
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background font-mono text-xs text-black/60">
        Loading workspace...
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-background text-foreground lg:grid lg:grid-cols-12">
      {/* LEFT DARK PANEL: Book Context + Chapter Navigation (full-bleed edge) */}
      <aside className="flex flex-col justify-between bg-panel-dark px-5 py-6 text-white sm:px-8 lg:sticky lg:top-0 lg:col-span-4 lg:h-screen lg:overflow-y-auto lg:px-8 lg:py-8">
        <div>
          {/* Top Navigation Row */}
          <div className="flex items-center justify-between gap-3">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 px-3.5 py-1.5 text-xs font-medium text-white/85 transition hover:border-white hover:text-white"
            >
              ← Dashboard
            </Link>
            <span className="font-mono text-[11px] text-white/55">
              {saveStatus} · {wordCount} {wordCount === 1 ? "word" : "words"}
            </span>
          </div>

          {/* Book Header (mirrors reference's left object/cover presence) */}
          {bookInfo && (
            <div className="mt-7 flex items-center gap-4 border-b border-white/15 pb-6">
              {bookInfo.cover_url ? (
                <img
                  src={bookInfo.cover_url}
                  alt={bookInfo.title}
                  className="aspect-[2/3] w-16 shrink-0 rounded-sm object-cover shadow-lg"
                />
              ) : (
                <div className="flex aspect-[2/3] w-16 shrink-0 items-center justify-center rounded-sm bg-accent font-mono text-[10px] text-white">
                  pubooks
                </div>
              )}
              <div className="min-w-0">
                <p className="font-mono text-[11px] text-accent">
                  Reviewing book
                </p>
                <h2 className="mt-0.5 truncate font-serif text-xl font-bold text-white">
                  {bookInfo.title}
                </h2>
                <input
                  className="mt-2 w-28 rounded-lg border border-white/20 bg-white/5 px-2.5 py-1 font-mono text-xs text-white outline-none focus:border-accent"
                  type="number"
                  min="0"
                  max="5"
                  step="0.1"
                  placeholder="Rating(0-5)"
                  value={rating}
                  onChange={(e) => setRating(e.target.value)}
                />
                <p className="truncate text-xs text-white/65">
                  {bookInfo.author}
                </p>
              </div>
            </div>
          )}

          {/* Chapters Section (collapsible on mobile/tablet, always open on desktop) */}
          <div className="mt-5 lg:mt-6">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setChaptersOpenMobile((prev) => !prev)}
                className="flex cursor-pointer items-center gap-2 font-serif text-lg font-bold text-white lg:cursor-default"
              >
                <span>Chapters ({chapters.length})</span>
                <span className="font-mono text-xs text-white/60 lg:hidden">
                  {chaptersOpenMobile ? "▲" : "▼"}
                </span>
              </button>
              <button
                type="button"
                onClick={handleAddChapter}
                className="cursor-pointer rounded-full bg-accent px-3.5 py-1 text-xs font-semibold text-white transition hover:bg-white hover:text-foreground"
              >
                + Add chapter
              </button>
            </div>

            <div
              className={`mt-4 space-y-2.5 ${
                chaptersOpenMobile ? "block" : "hidden lg:block"
              }`}
            >
              {chapters.length === 0 ? (
                <p className="rounded-xl border border-dashed border-white/20 p-4 text-xs leading-relaxed text-white/60">
                  No chapters yet. Click{" "}
                  <span className="font-semibold text-white">
                    + Add chapter
                  </span>{" "}
                  above to structure your review chapter by chapter while you
                  read.
                </p>
              ) : (
                chapters.map((ch) => (
                  <button
                    key={ch.index}
                    type="button"
                    onClick={() => handleJumpToChapter(ch.index)}
                    className="w-full cursor-pointer rounded-xl border border-white/10 bg-white/[0.04] p-3.5 text-left transition hover:border-accent hover:bg-white/[0.08]"
                  >
                    <p className="font-serif text-sm font-bold text-white">
                      {ch.title}
                    </p>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-white/55">
                      {ch.preview}
                    </p>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>

        <p className="mt-8 hidden border-t border-white/10 pt-4 font-mono text-[11px] text-white/45 lg:block">
          Auto-saves as you write
        </p>
      </aside>

      {/* RIGHT WHITE WORD-LIKE PAPER STAGE (full-bleed edge, bright paper) */}
      <main className="flex min-h-screen flex-col bg-background px-5 py-6 text-foreground sm:px-10 lg:col-span-8 lg:px-14 lg:py-8">
        {/* Top Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/10 pb-4">
          <div className="flex items-center gap-2.5">
            <span
              className={`rounded-full px-3 py-0.5 font-mono text-[11px] font-medium ${
                status === "PUBLISHED"
                  ? "bg-accent text-white"
                  : "border border-black/25 text-black/70"
              }`}
            >
              {status === "PUBLISHED" ? "Published" : "Draft"}
            </span>
            {status === "PUBLISHED" && (
              <Link
                href={`/reviews/${slug}`}
                className="font-mono text-xs text-black/60 underline underline-offset-4 hover:text-accent"
              >
                View live ↗
              </Link>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPreviewMode((prev) => !prev)}
              className="cursor-pointer rounded-full border border-black/20 px-4 py-1.5 text-xs font-medium text-foreground transition hover:border-foreground"
            >
              {previewMode ? "Edit" : "Preview"}
            </button>
            <button
              type="button"
              onClick={SaveReviews}
              className="cursor-pointer rounded-full border border-black/20 px-4 py-1.5 text-xs font-medium text-foreground transition hover:border-foreground"
            >
              Save
            </button>
            <button
              type="button"
              onClick={PostReviews}
              className="cursor-pointer rounded-full bg-accent px-5 py-1.5 text-xs font-semibold text-white transition hover:bg-foreground"
            >
              {status === "PUBLISHED" ? "Update live" : "Publish"}
            </button>
          </div>
        </div>

        {/* Centered Spherical/Pill Floating Toolbar (kept dark for crisp contrast) */}
        {!previewMode && (
          <div className="sticky top-4 z-20 mt-6 flex justify-center">
            <div className="inline-flex flex-wrap items-center gap-1 rounded-full bg-panel-dark px-3.5 py-1.5 text-white shadow-lg">
              <button
                type="button"
                onClick={() => editor?.chain().focus().toggleBold().run()}
                className={`cursor-pointer rounded-full px-2.5 py-1 text-xs font-bold transition ${
                  editor?.isActive("bold")
                    ? "bg-accent text-white"
                    : "text-white/85 hover:bg-white/10"
                }`}
              >
                B
              </button>
              <button
                type="button"
                onClick={() => editor?.chain().focus().toggleItalic().run()}
                className={`cursor-pointer rounded-full px-2.5 py-1 text-xs italic transition ${
                  editor?.isActive("italic")
                    ? "bg-accent text-white"
                    : "text-white/85 hover:bg-white/10"
                }`}
              >
                I
              </button>
              <button
                type="button"
                onClick={() =>
                  editor?.chain().focus().toggleHeading({ level: 2 }).run()
                }
                className={`cursor-pointer rounded-full px-2.5 py-1 font-mono text-xs transition ${
                  editor?.isActive("heading", { level: 2 })
                    ? "bg-accent text-white"
                    : "text-white/85 hover:bg-white/10"
                }`}
              >
                H2
              </button>
              <button
                type="button"
                onClick={() => editor?.chain().focus().toggleBlockquote().run()}
                className={`cursor-pointer rounded-full px-2.5 py-1 text-xs transition ${
                  editor?.isActive("blockquote")
                    ? "bg-accent text-white"
                    : "text-white/85 hover:bg-white/10"
                }`}
              >
                “”
              </button>
              <button
                type="button"
                onClick={() => editor?.chain().focus().toggleBulletList().run()}
                className={`cursor-pointer rounded-full px-2.5 py-1 text-xs transition ${
                  editor?.isActive("bulletList")
                    ? "bg-accent text-white"
                    : "text-white/85 hover:bg-white/10"
                }`}
              >
                List
              </button>
              <button
                type="button"
                onClick={() => editor?.chain().focus().toggleHighlight().run()}
                className={`cursor-pointer rounded-full px-2.5 py-1 text-xs transition ${
                  editor?.isActive("highlight")
                    ? "bg-accent text-white"
                    : "text-white/85 hover:bg-white/10"
                }`}
              >
                Highlight
              </button>
              <button
                type="button"
                onClick={() => {
                  const url = window.prompt("Enter link URL");
                  if (url) {
                    editor?.chain().focus().setLink({ href: url }).run();
                  }
                }}
                className={`cursor-pointer rounded-full px-2.5 py-1 text-xs transition ${
                  editor?.isActive("link")
                    ? "bg-accent text-white"
                    : "text-white/85 hover:bg-white/10"
                }`}
              >
                Link
              </button>
              <button
                type="button"
                onClick={() => {
                  const src = window.prompt("Enter image URL");
                  if (src) {
                    editor?.chain().focus().setImage({ src }).run();
                  }
                }}
                className="cursor-pointer rounded-full px-2.5 py-1 text-xs text-white/85 transition hover:bg-white/10"
              >
                Image
              </button>
              <button
                type="button"
                title="Everything above this line is used for the home page preview (up to ~70 words)"
                onClick={() =>
                  editor?.chain().focus().setHorizontalRule().run()
                }
                className="cursor-pointer rounded-full px-2.5 py-1 font-mono text-[11px] text-accent transition hover:bg-white/10"
              >
                Preview break
              </button>
            </div>
          </div>
        )}

        {/* Word-like Writing Document */}
        <div className="mx-auto mt-8 w-full max-w-3xl flex-1 pb-20">
          {previewMode ? (
            <h1 className="border-b border-black/10 pb-4 font-serif text-4xl font-bold leading-tight text-foreground">
              {title || "Untitled review"}
            </h1>
          ) : (
            <input
              id="review-title"
              placeholder="Review title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full border-b border-black/10 bg-transparent pb-4 font-serif text-3xl font-bold leading-tight text-foreground outline-none placeholder:text-black/30 focus:border-accent sm:text-4xl"
            />
          )}

          <div
            ref={editorContainerRef}
            className="mt-7 min-h-[480px] text-base leading-relaxed text-foreground/90"
          >
            {previewMode ? (
              <div
                className="tiptap"
                dangerouslySetInnerHTML={{
                  __html: content || "<p>Nothing written yet.</p>",
                }}
              />
            ) : (
              <EditorContent editor={editor} />
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default function WritePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background font-mono text-xs text-black/60">
          Loading workspace...
        </div>
      }
    >
      <WriteContent />
    </Suspense>
  );
}
