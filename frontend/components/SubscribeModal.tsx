"use client";

import { useState, FormEvent, ReactNode } from "react";
import { createPortal } from "react-dom";

interface SubscribeButtonProps {
  label?: ReactNode;
  className?: string;
}

export default function SubscribeButton({
  label = "Get Notified",
  className = "",
}: SubscribeButtonProps) {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [notifyNewReviews, setNotifyNewReviews] = useState(true);
  const [notifyUserSignup, setNotifyUserSignup] = useState(false);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setFeedback("");

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
      const res = await fetch(`${apiUrl}/subscribers`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          notify_new_reviews: notifyNewReviews,
          notify_user_signup: notifyUserSignup,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setFeedback(data.message || data.error || "Could not subscribe.");
        return;
      }

      setStatus("success");
      setFeedback("Saved. You will only get updates for the options you picked.");
      setEmail("");
    } catch {
      setStatus("error");
      setFeedback("Unable to reach the server right now.");
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setStatus("idle");
          setFeedback("");
          setOpen(true);
        }}
        className={className}
      >
        {label}
      </button>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="subscribe-modal-title"
          >
          <div className="w-full max-w-md rounded-2xl border border-black/10 bg-background p-6 font-sans text-foreground shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="subscribe-modal-title"
                  className="font-serif text-2xl font-bold leading-tight text-foreground"
                >
                  Stay in the loop
                </h2>
                <p className="mt-1 text-sm text-black/65">
                  Choose what you want to hear about from pubooks.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close modal"
                className="rounded-lg px-2 py-1 text-sm font-medium text-black/60 hover:bg-black/5 hover:text-black"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label htmlFor="sub-email" className="block text-sm font-medium">
                  Email address
                </label>
                <input
                  id="sub-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="reader@example.com"
                  className="mt-1.5 w-full rounded-xl border border-black/20 px-3.5 py-2.5 text-sm outline-none focus:border-accent"
                />
              </div>

              <div className="space-y-2.5 pt-1">
                <label className="flex cursor-pointer items-center gap-2.5 text-sm">
                  <input
                    type="checkbox"
                    checked={notifyNewReviews}
                    onChange={(e) => setNotifyNewReviews(e.target.checked)}
                    className="h-4 w-4 accent-[#c83e2b]"
                  />
                  Notify me when new book reviews are published
                </label>
                <label className="flex cursor-pointer items-center gap-2.5 text-sm">
                  <input
                    type="checkbox"
                    checked={notifyUserSignup}
                    onChange={(e) => setNotifyUserSignup(e.target.checked)}
                    className="h-4 w-4 accent-[#c83e2b]"
                  />
                  Notify me when reader signups open
                </label>
              </div>

              {feedback && (
                <p
                  className={`text-sm font-medium ${
                    status === "error" ? "text-accent" : "text-emerald-700"
                  }`}
                >
                  {feedback}
                </p>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-full px-4 py-2 text-sm font-medium text-black/70 hover:bg-black/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={status === "loading"}
                  className="rounded-full bg-foreground px-5 py-2 text-sm font-semibold text-background transition hover:bg-accent disabled:opacity-60"
                >
                  {status === "loading" ? "Saving..." : "Subscribe"}
                </button>
              </div>
            </form>
          </div>
        </div>,
          document.body,
        )}
    </>
  );
}
