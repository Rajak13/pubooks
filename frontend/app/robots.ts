import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://pubooks.vercel.app";

  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/reviews/"],
      disallow: ["/login", "/dashboard", "/write/"],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
