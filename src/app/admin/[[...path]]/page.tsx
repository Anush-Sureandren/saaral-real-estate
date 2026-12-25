import { admin, check, demo } from "@/data";
import { Form, Picture } from "@/components/Interactive";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
export const metadata = {
  title: "Administration | Saaral",
  robots: { index: false, follow: false },
};
const links = [
  "dashboard",
  "properties",
  "enquiries",
  "site-visits",
  "testimonials",
  "settings",
];
type Row = Record<string, string>;
function field(k: string, row: Row = {}, type = "text", required = false) {
  return (
    <label key={k}>
      {k.replaceAll("_", " ")}
      {type === "textarea" ? (
        <textarea name={k} defaultValue={row[k]} required={required} />
      ) : (
        <input
          name={k}
          type={type}
          step={type === "number" ? "any" : undefined}
          required={required}
          defaultValue={type === "checkbox" ? undefined : row[k]}
          defaultChecked={type === "checkbox" ? !!row[k] : undefined}
        />
      )}
    </label>
  );
}
function select(k: string, list: string[], r: Row) {
  return (
    <label>
      {k}
      <select name={k} defaultValue={r[k]}>
        {list.map((x) => (
          <option key={x}>{x}</option>
        ))}
      </select>
    </label>
  );
}
function hidden(action: string, id = "") {
  return (
    <>
      <input type="hidden" name="action" value={action} />
      <input type="hidden" name="id" value={id} />
    </>
  );
}
export default async function Admin({
  params,
  searchParams,
}: {
  params: Promise<{ path?: string[] }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const path = (await params).path || [],
    [page, id, edit] = path;
  if (page === "login")
    return (
      <section className="admin">
        <small>Saaral / Administration</small>
        <h1>Sign in</h1>
        {demo && <p>Demo mode · Admin access requires Supabase.</p>}
        {(await searchParams).error && <p>Session expired or access denied.</p>}
        <Form>
          {hidden("login")}
          {field("email", {}, "email", true)}
          {field("password", {}, "password", true)}
        </Form>
      </section>
    );
  const c = await admin();
  if (!page) redirect("/admin/dashboard");
  if (!links.includes(page) || (id && page !== "properties")) notFound();
  const table = page === "site-visits" ? "visits" : page;
  let body;
  if (page === "dashboard") {
    body = (
      <div className="cards">
        {await Promise.all(
          ["properties", "enquiries", "visits"].map(async (t) => {
            const r = await c
              .from(t)
              .select("id", { count: "exact", head: true });
            check(r);
            return (
              <article key={t}>
                {t}
                <h2>{r.count}</h2>
              </article>
            );
          }),
        )}
      </div>
    );
  } else if (page === "properties" && id) {
    if (id !== "new" && edit !== "edit") notFound();
    const r =
      id === "new"
        ? {}
        : check(
            await c
              .from(page)
              .select("*,images(*),amenities(name)")
              .eq("id", id)
              .maybeSingle(),
          );
    if (!r) notFound();
    body = (
      <Form>
        {hidden(page, r.id)}
        {select("kind", ["villas", "lands"], r)}
        {["title", "slug", "location", "address", "description"].map((k) =>
          field(
            k,
            r,
            k === "description" ? "textarea" : "text",
            k !== "address",
          ),
        )}
        <p>
          Use lowercase words separated by hyphens for the slug. Enter INR and
          square feet. Villas require bedrooms, bathrooms and built area.
        </p>
        {[
          "price",
          "rate",
          "land_area",
          "built_area",
          "bedrooms",
          "bathrooms",
          "latitude",
          "longitude",
        ].map((k) => field(k, r, "number", ["price", "land_area"].includes(k)))}
        <p>
          Enter verified approval details only. Separate amenities with commas.
        </p>
        {field("amenities", {
          amenities: r.amenities?.map((a: Row) => a.name).join(", "),
        })}
        {["approval", "documents", "landmarks"].map((k) => field(k, r))}
        {select("status", ["available", "reserved", "sold", "archived"], r)}
        <p>
          Lowest photo position becomes the cover. Check Plan to display as a
          layout.
        </p>
        <div className="cards">
          {await Promise.all(
            (r.images || []).map(async (i: Row) => (
              <article key={i.path}>
                <div className="frame">
                  <Picture
                    src={
                      check(
                        await c.storage
                          .from("estate")
                          .createSignedUrl(i.path, 900),
                      ).signedUrl
                    }
                    alt="Listing preview"
                  />
                </div>
                <input type="hidden" name="path" value={i.path} />
                <label>
                  Position
                  <input
                    type="number"
                    name={"pos" + i.path}
                    defaultValue={i.position}
                  />
                </label>
                <label>
                  Plan
                  <input
                    type="checkbox"
                    name={"plan" + i.path}
                    defaultChecked={!!i.plan}
                  />
                </label>
                <label>
                  Remove
                  <input type="checkbox" name={"remove" + i.path} />
                </label>
              </article>
            )),
          )}
        </div>
        {["pictures", "plans"].map((k) => (
          <label key={k}>
            {k} · 5 MB each, 20 MB total
            <input
              name={k}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              multiple
            />
          </label>
        ))}
        {field("featured", r, "checkbox")}
        {field("published", r, "checkbox")}
      </Form>
    );
  } else {
    const rows = check(
      await c
        .from(table)
        .select("*")
        .order(
          ["settings", "testimonials"].includes(table) ? "id" : "created_at",
          { ascending: false },
        ),
    );
    body =
      page === "settings" ? (
        <Form>
          {hidden(page)}
          <p>Include country codes for phone and WhatsApp.</p>
          {["address", "phone", "email", "whatsapp"].map((k) =>
            field(k, rows[0]),
          )}
        </Form>
      ) : page === "testimonials" ? (
        [{}, ...rows].map((r: Row) => (
          <article key={r.id || "new"}>
            <Form>
              {hidden(page, r.id)}
              {field("author", r, "text", true)}
              {field("quote", r, "textarea", true)}
              {field("published", r, "checkbox")}
            </Form>
          </article>
        ))
      ) : (
        <>
          {page === "properties" && (
            <Link className="btn" href="/admin/properties/new">
              Add property
            </Link>
          )}
          {page === "enquiries" && (
            <a className="btn" download href="/admin/export">
              Export CSV
            </a>
          )}
          {!rows.length && <p>No records yet.</p>}
          {rows.map((r) => (
            <article key={r.id}>
              {page === "properties" ? (
                <Link href={"/admin/properties/" + r.id + "/edit"}>
                  {r.title} · ₹ {r.price} · {r.status} ·{" "}
                  {r.published ? "Published" : "Draft"} → Edit
                </Link>
              ) : (
                <>
                  <h3>{r.name}</h3>
                  {r.phone} · {r.email}
                  <p>{r.message}</p>
                  {r.created_at} · {r.preferred}{" "}
                  {r.property_id && (
                    <Link href={"/admin/properties/" + r.property_id + "/edit"}>
                      View property
                    </Link>
                  )}
                  <Form>
                    {hidden("lead", r.id)}
                    <input type="hidden" name="table" value={table} />
                    {select(
                      "status",
                      ["new", "contacted", "scheduled", "closed"],
                      r,
                    )}
                  </Form>
                </>
              )}
            </article>
          ))}
        </>
      );
  }
  return (
    <main>
      <section className="admin">
        <small>Saaral / Administration</small>
        <nav className="actions">
          {links.map((k) => (
            <Link key={k} href={"/admin/" + k}>
              {k}
            </Link>
          ))}
          <form
            action={async () => {
              "use server";
              const { cookies } = await import("next/headers");
              (await cookies()).delete("saaral");
              redirect("/admin/login");
            }}
          >
            <button className="btn">Log out</button>
          </form>
        </nav>
        <h1>{page.replace("-", " ")}</h1>
        {body}
      </section>
    </main>
  );
}
