import { demo } from "@/data";
export const dynamic = "force-dynamic";
export default function sitemap() {
  const origin = process.env.SITE_URL;
  return demo || !origin ? [] : [{ url: new URL("/", origin).href }];
}
