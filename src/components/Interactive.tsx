"use client";
import { useState, useActionState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search, ArrowUpRight } from "lucide-react";
import { useSyncExternalStore } from "react";
const subscribe = () => () => {};
function useReady() {
  return useSyncExternalStore(subscribe, () => true, () => false);
}
import type { Property } from "@/data";
import { submit } from "@/actions";
export function Form({ children }: { children: React.ReactNode }) {
  const [result, action, pending] = useActionState(submit, "");
  return (
    <form action={action}>
      {children}
      <button className="btn" disabled={pending}>
        {pending ? "Please wait…" : "Submit"}
      </button>
      <p role="status">{result}</p>
    </form>
  );
}
export function Picture({
  src,
  alt,
  priority = false,
}: {
  src: string;
  alt: string;
  priority?: boolean;
}) {
  return src ? (
    <Image
      fill
      sizes="(max-width: 760px) 100vw, 70vw"
      unoptimized={src.startsWith("https")}
      src={src}
      alt={alt}
      preload={priority}
    />
  ) : (
    <span>Photograph pending</span>
  );
}
export function Gallery({ p }: { p: Property }) {
  const pics = p.images.filter((i) => !i.plan);
  const [index, set] = useState(0);
  return (
    <div className="gallery">
      <div className="frame">
        <Picture
          src={pics[index]?.url}
          alt={p.title + " view " + (index + 1)}
          priority
        />
      </div>
      <div>
        {pics.map((im, i) => (
          <button
            key={i}
            className="frame"
            aria-pressed={index === i}
            onClick={() => set(i)}
          >
            <Picture src={im.url} alt={"Show view " + (i + 1)} />
          </button>
        ))}
      </div>
    </div>
  );
}
const money = (v: number) =>
  "₹ " + (v >= 1e7 ? (v / 1e7).toFixed(2) + " Cr" : v.toLocaleString("en-IN"));
export function Cards({ items }: { items: Property[] }) {
  return (
    <div className="cards">
      {items.map((p) => (
        <Link key={p.id} href={"/" + p.kind + "/" + p.slug}>
          <div className="frame">
            <Picture
              src={p.images.find((i) => !i.plan)?.url || ""}
              alt={p.title}
            />
          </div>
          <small>
            {p.kind === "villas" ? "Luxury villa" : "Residential land"} ·{" "}
            {p.status}
          </small>
          <h3>{p.title}</h3>
          {p.location}
          <hr />
          <b>{money(p.price)}</b>
          <p>
            {p.built_area || p.land_area} sq ft{" "}
            {p.bedrooms
              ? " · " + p.bedrooms + " beds · " + p.bathrooms + " baths"
              : p.rate
                ? " · " + money(p.rate) + "/sq ft"
                : ""}
          </p>
          {p.approval}
          <ArrowUpRight size={19} />
        </Link>
      ))}
    </div>
  );
}
export function Finder({
  items,
  kind,
  query,
}: {
  items: Property[];
  kind: string;
  query: Record<string, string>;
}) {
  const [f, set] = useState<Record<string, string>>(query),
    [limit, more] = useState(6);
  const fields =
    kind === "villas"
      ? {
          bedrooms: "Min bedrooms",
          bathrooms: "Min bathrooms",
          built_area: "Min built-up sq ft",
        }
      : { land_area: "Min plot sq ft", rate: "Max ₹ per sq ft" };
  const rows = items
    .filter(
      (p) =>
        (p.title + " " + p.location + " " + p.address)
          .toLowerCase()
          .includes((f.q || "").trim().toLowerCase()) &&
        p.price >= Number(f.min || 0) &&
        (!f.max || p.price <= +f.max) &&
        (!f.approval || p.approval) &&
        Object.keys(fields).every(
          (k) =>
            !f[k] ||
            (k === "rate"
              ? p.rate && p.rate <= +f[k]
              : Number(p[k as keyof Property]) >= +f[k]),
        ),
    )
    .sort((a, b) =>
      f.sort === "low"
        ? a.price - b.price
        : f.sort === "high"
          ? b.price - a.price
          : 0,
    );
  return (
    <>
      <form
        className="filters"
        inert={!useReady()}
        key={JSON.stringify(query)}
        onSubmit={(e) => e.preventDefault()}
        onInput={(e) => {
          set(
            Object.fromEntries(new FormData(e.currentTarget)) as Record<
              string,
              string
            >,
          );
          more(6);
        }}
      >
        <label>
          Location or name
          <input
            type="search"
            name="q"
            defaultValue={query.q}
            placeholder="All locations"
          />
        </label>
        {Object.entries({ min: "Min ₹", max: "Max ₹", ...fields }).map(
          ([k, v]) => (
            <label key={k}>
              {v}
              <input
                name={k}
                min="0"
                type="number"
                defaultValue={query[k]}
                placeholder="Any"
              />
            </label>
          ),
        )}
        {kind === "lands" && (
          <label>
            Approval
            <select name="approval">
              <option value="">Any</option>
              <option>Documented</option>
            </select>
          </label>
        )}
        <label>
          Sort by
          <select name="sort">
            <option>Newest</option>
            <option value="low">Price ↑</option>
            <option value="high">Price ↓</option>
          </select>
        </label>
        <a href={"/" + kind}>Reset</a>
      </form>
      <p aria-live="polite">
        {rows.length
          ? rows.length + " properties"
          : "No matches. Try a wider search."}
      </p>
      <Cards items={rows.slice(0, limit)} />
      {limit < rows.length && (
        <button className="btn" onClick={() => more(limit + 6)}>
          Load more
        </button>
      )}
    </>
  );
}
export function SearchBar() {
  const [kind, set] = useState("villas");
  return (
    <form className="search" inert={!useReady()} action={"/" + kind}>
      <label>
        Property type
        <select value={kind} onChange={(e) => set(e.target.value)}>
          <option value="villas">Luxury Villas</option>
          <option value="lands">Premium Lands</option>
        </select>
      </label>
      <label>
        Location
        <input name="q" placeholder="All locations" />
      </label>
      <label>
        Budget
        <select name="max">
          <option value="">Any budget</option>
          {[1, 3, 5, 10].map((n) => (
            <option key={n} value={n * 1e7}>
              Up to ₹{n} Cr
            </option>
          ))}
        </select>
      </label>
      <button className="btn">
        <Search size={16} />
        Search
      </button>
    </form>
  );
}
