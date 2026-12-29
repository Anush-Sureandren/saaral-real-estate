"use server";
import { db, demo, admin, check } from "./data";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import sharp from "sharp";
import { z } from "zod";
const phone = z.string().regex(/^\+?\d{7,15}$/);
const email = z.union([z.literal(""), z.email().max(200)]);
export async function submit(_: string, f: FormData) {
  const get = (key: string) => String(f.get(key) || "").trim();
  const a = get("action");
  if (a === "visits" || a === "enquiries") {
    const parsed = z
      .object({
        name: z.string().trim().min(2).max(100),
        phone,
        email,
        message: z.string().max(1500),
        ...(a === "visits"
          ? {
              preferred: z.iso
                .date()
                .min(10)
                .refine(
                  (d) =>
                    d >=
                    new Date(Date.now() + 19800000).toISOString().slice(0, 10),
                ),
            }
          : {}),
      })
      .safeParse(Object.fromEntries(f));
    if (!parsed.success)
      return "Check your name, phone, email and form details.";
    if (a === "enquiries") {
      const interest = z
        .enum(["Properties", "Lands & Plots", "General Enquiry"])
        .safeParse(get("interest"));
      if (
        !interest.success ||
        !parsed.data.email ||
        !parsed.data.message.trim() ||
        parsed.data.message.length > 1450
      )
        return "Choose an interest and enter your email and message.";
      parsed.data.message = interest.data + ": " + parsed.data.message.trim();
    }
    if (demo) return "Demo only. Nothing was sent.";
    try {
      check(
        await db()
          .from(a)
          .insert({ ...parsed.data, property_id: get("property_id") || null }),
      );
      return "Thank you. Your request was received.";
    } catch {
      return "Unable to send. Please try again.";
    }
  }
  const jar = await cookies();
  if (a === "login") {
    if (demo) return "Demo mode. Admin sign-in is unavailable.";
    try {
      const c = db(),
        { data, error } = await c.auth.signInWithPassword({
          email: get("email"),
          password: String(f.get("password")),
        });
      if (
        error ||
        !data.session ||
        !(
          await c
            .from("profiles")
            .select("id")
            .eq("id", data.user.id)
            .eq("role", "admin")
            .maybeSingle()
        ).data
      )
        return "Sign-in denied.";
      jar.set("saaral", data.session.access_token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: data.session.expires_in,
      });
    } catch {
      return "Sign-in unavailable.";
    }
    redirect("/admin/dashboard");
  }
  const c = await admin();
  if (a === "logout") {
    jar.delete("saaral");
    redirect("/admin/login");
  }
  const id = get("id") || crypto.randomUUID();
  try {
    if (a === "settings")
      check(
        await c.from(a).upsert({
          id: 1,
          phone: phone.or(z.literal("")).parse(get("phone")),
          whatsapp: phone.or(z.literal("")).parse(get("whatsapp")),
          email: email.parse(get("email")),
          address: get("address"),
        }),
      );
    else if (a === "testimonials")
      check(
        await c.from(a).upsert({
          id,
          author: get("author"),
          quote: get("quote"),
          published: f.has("published"),
        }),
      );
    else if (a === "lead")
      check(
        await c
          .from(get("table") === "visits" ? "visits" : "enquiries")
          .update({ status: get("status") })
          .eq("id", id)
          .select("id")
          .single(),
      );
    else if (a === "properties") {
      const payload: Record<string, unknown> = {
        id,
        published: f.has("published") && get("status") !== "archived",
        featured: f.has("featured"),
      };
      for (const k of "title slug kind description location address status documents landmarks approval".split(
        " ",
      ))
        payload[k] = get(k);
      for (const k of "price rate land_area built_area bedrooms bathrooms latitude longitude".split(
        " ",
      ))
        payload[k] = get(k) ? Number(get(k)) : null;
      const photos = f
        .getAll("path")
        .map(String)
        .filter((path) => !f.has("remove" + path))
        .map((path) => ({
          path,
          position: Number(get("pos" + path)),
          plan: f.has("plan" + path),
        }));
      const bucket = c.storage.from("estate");
      for (const key of ["pictures", "plans"])
        for (const file of f.getAll(key)) {
          if (!(file instanceof File) || !file.size) continue;
          if (
            file.size > 5242880 ||
            !["image/png", "image/jpeg", "image/webp"].includes(file.type)
          )
            return "Use JPEG, PNG or WebP up to 5 MB each.";
          const path = id + "/" + crypto.randomUUID() + ".webp";
          const buffer = await sharp(Buffer.from(await file.arrayBuffer()), {
            limitInputPixels: 40000000,
          })
            .rotate()
            .resize({ width: 2200, withoutEnlargement: true })
            .webp({ quality: 86 })
            .toBuffer();
          check(
            await bucket.upload(path, buffer, { contentType: "image/webp" }),
          );
          photos.push({
            path,
            position: photos.length + 100,
            plan: key === "plans",
          });
        }
      photos.sort((a, b) => a.position - b.position);
      if (payload.published && !photos.some((x) => !x.plan))
        return "Add a cover photograph before publishing.";
      check(
        await c.rpc("save_listing", {
          payload,
          features: get("amenities")
            .split(",")
            .map((x) => x.trim())
            .filter(Boolean),
          photos: photos.map((x, position) => ({ ...x, position })),
        }),
      );
    } else return "Unknown operation.";
    revalidatePath("/", "layout");
  } catch {
    return "Save failed. Check the fields, unique slug, image limits and connection.";
  }
  if (a === "properties") redirect("/admin/properties");
  return "Saved.";
}
