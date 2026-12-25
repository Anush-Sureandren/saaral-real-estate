import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
export const demo =
  !process.env.SUPABASE_URL && !process.env.SUPABASE_PUBLISHABLE_KEY;
export function db(token?: string) {
  return createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_PUBLISHABLE_KEY!,
    {
      auth: { persistSession: false, autoRefreshToken: false },
      global: token
        ? { headers: { Authorization: "Bearer " + token } }
        : undefined,
    },
  );
}
export async function admin() {
  const token = (await cookies()).get("saaral")?.value;
  if (!token || demo) redirect("/admin/login");
  const client = db(token);
  const {
    data: { user },
  } = await client.auth.getUser(token);
  if (
    !user ||
    !(
      await client
        .from("profiles")
        .select("id")
        .eq("id", user.id)
        .eq("role", "admin")
        .maybeSingle()
    ).data
  )
    redirect("/admin/login?error=1");
  return client;
}
export const photo = (name: string) => "/images/" + name + ".webp";
const samples = [
  "The Courtyard Residence",
  "Vana Avenue Enclave",
  "Aurelia Coastal Pavilion",
  "Mariner’s Palm Parcel",
  "The Grove House",
  "Valley Orchard",
].map((title, i) => {
  const villa = i % 2 === 0,
    land_area = [7200, 4800, 8000, 6200, 5000, 9200][i],
    price = [680, 360, 925, 245, 520, 185][i] * 100000;
  return {
    id: String(i),
    slug: title.toLowerCase().replace(/[^a-z]+/g, "-"),
    title,
    kind: villa ? "villas" : "lands",
    location: [
      "ECR, Chennai",
      "Sholinganallur, Chennai",
      "Neelankarai, Chennai",
      "Mahabalipuram, ECR",
      "Kovalam, ECR",
      "Coimbatore",
    ][i],
    land_area,
    price,
    rate: villa ? null : Math.round(price / land_area),
    built_area: villa ? 5400 + i * 200 : 0,
    bedrooms: villa ? 4 + i / 2 : 0,
    bathrooms: villa ? 5 + i / 2 : 0,
    featured: i < 3,
    status: "Sample only",
    address: "",
    approval: "",
    documents: "",
    landmarks: "",
    latitude: null as number | null,
    longitude: null as number | null,
    description: villa
      ? "A central courtyard brings light into the living spaces. Deep verandas open onto a private garden."
      : "A residential parcel framed by mature trees, with space to plan a home around the landscape.",
    amenities: (villa
      ? ["Garden", "Open courtyard"]
      : ["Road access", "Tree-lined avenue"]
    ).map((name) => ({ name })),
    images: [
      i < 3
        ? "homepage" + (i + 2)
        : (villa ? "villas_listing" : "lands_plots_listing") + (i - 2),
      ...(villa
        ? ["villa_details2", "villa_details3"]
        : ["land_details2", "land_details3"]),
    ].map((x, position) => ({ url: photo(x), position, plan: false })),
  };
});
export type Property = (typeof samples)[number];
export function check<T>(r: { data: T; error: unknown }) {
  if (r.error) throw Error("Data unavailable");
  return r.data!;
}
export const catalogue = cache(async () => {
  if (demo) return samples;
  const client = db();
  const rows = check(
    await client
      .from("properties")
      .select("*,amenities(name),images(*)")
      .eq("published", true)
      .order("created_at", { ascending: false }),
  );
  return Promise.all(
    rows.map(async (row) => ({
      ...row,
      images: await Promise.all(
        row.images
          .sort(
            (a: { position: number }, b: { position: number }) =>
              a.position - b.position,
          )
          .map(async (im: { path: string }) => ({
            ...im,
            url: check(
              await client.storage
                .from("estate")
                .createSignedUrl(im.path, 3600),
            ).signedUrl,
          })),
      ),
    })),
  ) as Promise<Property[]>;
});
export const settings = cache(async () =>
  demo ? null : check(await db().from("settings").select("*").maybeSingle()),
);
export async function reviews() {
  return demo
    ? []
    : check(await db().from("testimonials").select("*").eq("published", true));
}
