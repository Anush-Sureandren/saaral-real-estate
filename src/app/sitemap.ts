import { catalogue, demo } from "@/data";
export const dynamic = "force-dynamic";
export default async function sitemap() {
  return demo
    ? []
    : [
        "",
        "about",
        "contact",
        "villas",
        "lands",
        "privacy",
        "terms",
        ...(await catalogue()).map((p) => p.kind + "/" + p.slug),
      ].map((path) => ({
        url: (process.env.SITE_URL || "http://localhost:3000") + "/" + path,
      }));
}
