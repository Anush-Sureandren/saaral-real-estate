import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
export const demo =
  !process.env.SUPABASE_URL || !process.env.SUPABASE_PUBLISHABLE_KEY;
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
export const photo = (name: string) =>
  (process.env.NEXT_PUBLIC_PREVIEW_PATH || "") + "/images/" + name + ".webp";
export function check<T>(r: { data: T; error: unknown }) {
  if (r.error) throw Error("Data unavailable");
  return r.data!;
}
export const settings = cache(async () =>
  demo ? null : check(await db().from("settings").select("*").maybeSingle()),
);
