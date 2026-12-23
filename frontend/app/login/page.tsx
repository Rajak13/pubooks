"use client";
import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";

const REGISTRATION_OPEN = false;

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const router = useRouter();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Please enter both email and password");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"}/auth/login`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ email, password }),
        },
      );
      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Login failed");
        return;
      }
      router.push("/dashboard");
    } catch {
      setError("Could not connect to server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden bg-accent md:grid md:grid-cols-12">
      {/* Desktop/Tablet Ink-Black Graphic Bleed (kept tight on md, bolder on lg) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden bg-panel-dark md:block lg:hidden"
        style={{
          clipPath:
            "polygon(0 0, 42% 0, 38% 22%, 45% 44%, 40% 68%, 46% 86%, 39% 100%, 0 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden bg-panel-dark lg:block"
        style={{
          clipPath:
            "polygon(0 0, 50% 0, 44% 20%, 54% 40%, 47% 62%, 56% 82%, 48% 100%, 0 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden opacity-35 lg:block"
        style={{
          backgroundImage: "radial-gradient(#c83e2b 1px, transparent 1px)",
          backgroundSize: "12px 12px",
          clipPath:
            "polygon(40% 0, 52% 0, 46% 22%, 56% 42%, 49% 64%, 58% 84%, 50% 100%, 38% 100%)",
        }}
      />

      {/* Mobile Top Ink Header (< 768px) */}
      <div
        className="relative flex items-center justify-between bg-panel-dark px-5 py-5 text-white md:hidden"
        style={{
          backgroundImage:
            "radial-gradient(rgba(200, 62, 43, 0.25) 1px, transparent 1px)",
          backgroundSize: "12px 12px",
        }}
      >
        <Link href="/" className="flex items-center gap-2.5">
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
          <div>
            <span className="block font-display text-base font-bold leading-none">
              pubooks
            </span>
            <span className="mt-0.5 block font-mono text-[10px] text-white/65">
              Author workspace
            </span>
          </div>
        </Link>

        <Link
          href="/"
          aria-label="Back to home"
          className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-xs font-bold text-foreground transition hover:bg-accent hover:text-white"
        >
          ✕
        </Link>
      </div>

      {/* Tablet/Desktop Left Panel Content */}
      <div className="relative z-10 hidden flex-col justify-between p-8 text-white md:col-span-5 md:flex lg:col-span-6 lg:p-14">
        <Link href="/" className="flex w-fit items-center gap-2.5">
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
          <span className="font-display text-lg font-bold tracking-tight">
            pubooks
          </span>
        </Link>

        <div>
          <p className="font-serif text-4xl font-bold leading-[1.04] text-white lg:text-6xl">
            Quiet notes
            <br />
            for readers.
          </p>
          <p className="mt-4 max-w-xs font-mono text-xs text-white/60">
            Author workspace for drafting and publishing book reviews.
          </p>
        </div>
      </div>

      {/* Right Terracotta Auth Panel */}
      <div className="relative z-10 flex flex-1 flex-col justify-center px-5 py-8 text-white sm:px-8 md:col-span-7 md:py-10 lg:col-span-6 lg:px-14">
        <Link
          href="/"
          aria-label="Back to home"
          className="absolute right-6 top-6 hidden h-9 w-9 items-center justify-center rounded-full bg-white text-sm font-bold text-foreground transition hover:bg-panel-dark hover:text-white md:flex"
        >
          ✕
        </Link>

        <div className="mx-auto w-full max-w-md">
          {/* Active Login Form */}
          <h1 className="text-center font-display text-2xl font-bold tracking-tight text-white">
            Login
          </h1>

          <form onSubmit={handleSubmit} className="mt-5 space-y-3">
            <div>
              <label htmlFor="login-email" className="sr-only">
                Email
              </label>
              <input
                id="login-email"
                type="email"
                value={email}
                placeholder="Email"
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-full border border-white/25 bg-panel-dark/45 px-5 py-3 text-sm text-white outline-none transition placeholder:text-white/75 focus:border-white focus:bg-panel-dark/65"
              />
            </div>

            <div>
              <label htmlFor="login-password" className="sr-only">
                Password
              </label>
              <input
                id="login-password"
                type="password"
                value={password}
                placeholder="Password"
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-full border border-white/25 bg-panel-dark/45 px-5 py-3 text-sm text-white outline-none transition placeholder:text-white/75 focus:border-white focus:bg-panel-dark/65"
              />
            </div>

            {error && (
              <p className="rounded-xl bg-panel-dark/60 px-4 py-2 text-center text-xs font-medium text-white">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full cursor-pointer rounded-full bg-white px-6 py-3 text-sm font-semibold text-foreground transition hover:bg-panel-dark hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Logging in..." : "Login →"}
            </button>
          </form>

          {/* Future Reader Registration (Inactive until REGISTRATION_OPEN = true) */}
          <div className="mt-8 border-t border-white/20 pt-6">
            <div className="text-center">
              <h2 className="font-display text-lg font-bold tracking-tight text-white/95">
                Register to join the shelf
              </h2>
              {!REGISTRATION_OPEN && (
                <p className="mt-1 font-mono text-[11px] text-white/70">
                  Reader signups are paused for now.
                </p>
              )}
            </div>

            <fieldset
              disabled={!REGISTRATION_OPEN}
              className="mt-4 space-y-3 disabled:opacity-55"
            >
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3">
                <input
                  type="text"
                  placeholder="*First name"
                  className="w-full rounded-full border border-white/25 bg-panel-dark/30 px-4 py-2.5 text-xs text-white outline-none placeholder:text-white/70 disabled:cursor-not-allowed"
                />
                <input
                  type="text"
                  placeholder="Last name"
                  className="w-full rounded-full border border-white/25 bg-panel-dark/30 px-4 py-2.5 text-xs text-white outline-none placeholder:text-white/70 disabled:cursor-not-allowed"
                />
                <input
                  type="text"
                  placeholder="*@Handle"
                  className="w-full rounded-full border border-white/25 bg-panel-dark/30 px-4 py-2.5 text-xs text-white outline-none placeholder:text-white/70 disabled:cursor-not-allowed"
                />
                <input
                  type="email"
                  placeholder="*Email"
                  className="w-full rounded-full border border-white/25 bg-panel-dark/30 px-4 py-2.5 text-xs text-white outline-none placeholder:text-white/70 disabled:cursor-not-allowed"
                />
                <input
                  type="password"
                  placeholder="*Password"
                  className="w-full rounded-full border border-white/25 bg-panel-dark/30 px-4 py-2.5 text-xs text-white outline-none placeholder:text-white/70 disabled:cursor-not-allowed"
                />
                <input
                  type="text"
                  placeholder="Avatar URL (optional)"
                  className="w-full rounded-full border border-white/25 bg-panel-dark/30 px-4 py-2.5 text-xs text-white outline-none placeholder:text-white/70 disabled:cursor-not-allowed"
                />
              </div>

              <div className="space-y-2 pt-1 text-[11px] text-white/85">
                <label className="flex items-start gap-2">
                  <input
                    type="checkbox"
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-panel-dark"
                  />
                  <span>
                    *I agree to the{" "}
                    <span className="underline underline-offset-2">
                      Terms of Service
                    </span>{" "}
                    and{" "}
                    <span className="underline underline-offset-2">
                      Privacy Policy
                    </span>
                  </span>
                </label>
                <label className="flex items-start gap-2">
                  <input
                    type="checkbox"
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-panel-dark"
                  />
                  <span>
                    I agree to receive review updates and notifications from
                    pubooks
                  </span>
                </label>
              </div>

              <button
                type="button"
                className="mt-2 w-full rounded-full border border-white/60 px-6 py-2.5 text-xs font-semibold text-white transition disabled:cursor-not-allowed"
              >
                Sign up →
              </button>
            </fieldset>
          </div>
        </div>
      </div>
    </div>
  );
}
