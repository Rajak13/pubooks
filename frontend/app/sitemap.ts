import type { MetadataRoute } from "next";

interface SitemapReview {
  slug: string;
  published_at: string | null;
  updated_at?: string | null;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://pubooks.vercel.app";
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

  const entries: MetadataRoute.Sitemap = [
    {
      url: siteUrl,
      changeFrequency: "weekly",
      priority: 1,
    },
  ];

  try {
    const res = await fetch(`${apiUrl}/reviews`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      const reviews: SitemapReview[] = Array.isArray(data.reviews)
        ? data.reviews
        : [];
      for (const review of reviews) {
        entries.push({
          url: `${siteUrl}/reviews/${review.slug}`,
          lastModified: review.updated_at || review.published_at || undefined,
          changeFrequency: "monthly",
          priority: 0.8,
        });
      }
    }
  } catch {
    // Return base URL if backend is unreachable during build
  }

  return entries;
}
