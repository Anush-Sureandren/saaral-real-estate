import { demo } from "@/data";
export default function robots() {
  return {
    rules: { userAgent: "*", disallow: demo ? "/" : "/admin" },
    sitemap: process.env.SITE_URL
      ? process.env.SITE_URL + "/sitemap.xml"
      : undefined,
  };
}
