import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/shop", "/produto/"],
        disallow: ["/admin", "/api/", "/checkout", "/minha-conta"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
