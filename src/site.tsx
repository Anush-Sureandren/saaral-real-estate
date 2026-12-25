import Navbar from "@/components/Navbar";
import {
  Cards,
  Finder,
  SearchBar,
  Gallery,
  Picture,
  Form,
} from "@/components/Interactive";
import { catalogue, settings, reviews, demo, photo, Property } from "./data";
import Link from "next/link";
import { notFound } from "next/navigation";
const titles: Record<string, string> = {
  home: "Luxury Villas & Premium Lands",
  about: "About Us",
  contact: "Contact",
  villas: "Luxury Villas",
  lands: "Lands & Plots",
  privacy: "Privacy Policy",
  terms: "Terms and Conditions",
};
type Props = {
  params: Promise<{ section?: string; slug?: string[] }>;
  searchParams: Promise<Record<string, string | string[]>>;
};
async function resolve(params: Props["params"]) {
  const { section: s = "home", slug } = await params;
  if (
    !Object.hasOwn(titles, s) ||
    (s === "home" && (await params).section) ||
    (slug && slug.length !== 1)
  )
    notFound();
  const p = slug
    ? (await catalogue()).find((x) => x.kind === s && x.slug === slug[0])
    : undefined;
  if (slug && !p) notFound();
  return { s, p };
}
export async function generateMetadata({ params }: Props) {
  const { s, p } = await resolve(params),
    title = (p?.title || titles[s]) + " | Saaral Real Estate";
  return {
    title,
    description:
      p?.description ||
      titles[s] + " · Exceptional Spaces. Timeless Investments.",
    robots: demo ? { index: false } : undefined,
    openGraph: { title, images: [p?.images[0]?.url || photo("homepage1")] },
  };
}
function Lead({ visit = false, p }: { visit?: boolean; p?: Property }) {
  return (
    <div id={visit ? "visit" : "enquire"}>
      <h2>{visit ? "Schedule a Visit" : "Send an Enquiry"}</h2>
      {demo && <p>Demo only. Requests are not sent or saved.</p>}
      <Form>
        <input
          type="hidden"
          name="action"
          value={visit ? "visits" : "enquiries"}
        />
        <input type="hidden" name="property_id" value={p?.id || ""} />
        <label>
          Full name
          <input name="name" required minLength={2} maxLength={100} />
        </label>
        <label>
          Phone
          <input
            name="phone"
            type="tel"
            pattern="[+]?[0-9]{7,15}"
            placeholder="+91…"
            required
          />
        </label>
        <label>
          Email
          <input name="email" type="email" maxLength={200} />
        </label>
        {visit && (
          <label>
            Preferred date
            <input
              type="date"
              name="preferred"
              min={new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" })}
              required
            />
          </label>
        )}
        <label>
          Message
          <textarea
            name="message"
            maxLength={1500}
            placeholder="Property, location or questions"
          />
        </label>
      </Form>
    </div>
  );
}
function MapView({ place }: { place: string }) {
  return place ? (
    <iframe
      loading="lazy"
      title="Location map"
      src={
        "https://maps.google.com/maps?output=embed&q=" +
        encodeURIComponent(place)
      }
    />
  ) : (
    <p>Map pending location details.</p>
  );
}
async function Contact({ p }: { p?: Property }) {
  const c = await settings();
  return (
    <>
      <div className={p ? "actions stickyActions" : "actions"}>
        {c?.phone ? (
          <a href={"tel:" + c.phone}>Call {p ? "" : c.phone}</a>
        ) : (
          !p && "Phone pending"
        )}
        {c?.whatsapp ? (
          <a
            href={
              "https://wa.me/" +
              c.whatsapp.replace(/\D/g, "") +
              "?text=" +
              encodeURIComponent(
                "I am interested in " + (p?.title || "Saaral properties"),
              )
            }
          >
            WhatsApp
          </a>
        ) : (
          "WhatsApp pending"
        )}
        <a className="btn" href="#enquire">
          Enquire
        </a>
        <a className="btn" href="#visit">
          Schedule a Visit
        </a>
      </div>
      {!p && (
        <>
          <p>{c?.address || "Office address pending"}</p>
          {c?.email ? (
            <a href={"mailto:" + c.email}>{c.email}</a>
          ) : (
            "Email pending"
          )}
          <MapView place={c?.address} />
        </>
      )}
    </>
  );
}
function About() {
  return (
    <>
      <section className="split">
        <div>
          <small>About Saaral Real Estate</small>
          <h1>A Quiet Standard in Luxury Real Estate.</h1>
          <p>
            Buying a home begins with the way you want to live. We start with
            your daily routine, the places you need to reach and the space you
            hope to grow into.
          </p>
        </div>
        <div className="frame">
          <Picture
            src={photo("about_us1")}
            alt="Illustrative advisory meeting"
          />
        </div>
      </section>
      <section>
        <h2>Vision & Mission</h2>
        <p>
          Our aim is to make choosing a home or a parcel of land a clear,
          personal process. Our values are discretion, transparency and
          patience.
        </p>
        <h2>Our Approach</h2>
        <div className="cards">
          {[
            "Selection — Define a budget and shortlist locations.",
            "Diligence — Review records with independent advisers.",
            "Viewing — Walk the site and compare your options.",
          ].map((x) => (
            <p key={x}>{x}</p>
          ))}
        </div>
        <h2>Meet the Team</h2>
        <p>Advisor profiles pending.</p>
        <Link className="btn" href="/contact">
          Arrange a consultation
        </Link>
      </section>
    </>
  );
}
async function Home({ items }: { items: Property[] }) {
  const quotes = await reviews();
  return (
    <>
      <div className="hero">
        <Picture
          src={photo("homepage1")}
          alt="Contemporary villa at twilight"
          priority
        />
        <div>
          <small>Exceptional Spaces. Timeless Investments.</small>
          <h1>
            Find Your Place.
            <br />
            Define Your Legacy.
          </h1>
          <div className="actions">
            <a className="btn" href="#explore">
              Explore Properties
            </a>
            <Link className="btn outlineBtn" href="/contact#visit">
              Schedule a Visit
            </Link>
          </div>
        </div>
      </div>
      <SearchBar />
      <section id="explore">
        <small>Property collections</small>
        <h2>Explore Our Segments</h2>
        <div className="split">
          {["villas", "lands"].map((k, i) => (
            <Link className="frame segment" href={"/" + k} key={k}>
              <Picture src={photo("homepage" + (i + 2))} alt={titles[k]} />
              <h3>{i ? "Premium Lands" : "Luxury Villas"} ↗</h3>
            </Link>
          ))}
        </div>
      </section>
      <section>
        <small>Selected by Saaral {demo && "· Demo listings"}</small>
        <h2>Featured Properties</h2>
        {items.some((x) => x.featured) ? (
          <Cards items={items.filter((x) => x.featured)} />
        ) : (
          <p>No featured listings at present.</p>
        )}
      </section>
      <section className="split">
        <div className="frame">
          <Picture
            src={photo("homepage5")}
            alt="Teak screens in natural light"
          />
        </div>
        <div>
          <small>About Saaral</small>
          <h2>
            More Than Property.
            <br />A Place to Belong.
          </h2>
          <p>
            We help you consider the details that shape daily life, from the
            light in a courtyard to the streets around a future home.
          </p>
          <Link href="/about">Our story →</Link>
        </div>
      </section>
      <section>
        <h2>Why Choose Saaral</h2>
        <div className="cards">
          {[
            "Shortlists shaped by your needs",
            "Clear pricing and property details",
            "Personal site visits",
          ].map((t) => (
            <h3 key={t}>{t}</h3>
          ))}
        </div>
      </section>
      <div className="frame lifestyle">
        <Picture src={photo("homepage6")} alt="Shaded garden path" />
      </div>
      <section className="text-center">
        <small>Client perspectives</small>
        {quotes.length ? (
          quotes.map((q) => (
            <h3 key={q.id}>
              “{q.quote}” — {q.author}
            </h3>
          ))
        ) : (
          <p>Placeholder · Client testimonials pending.</p>
        )}
      </section>
      <div className="dark">
        <section className="split">
          <h2>Let’s Find Something Exceptional.</h2>
          <Lead />
        </section>
      </div>
    </>
  );
}
function Details({ p, items }: { p: Property; items: Property[] }) {
  return (
    <section>
      <Gallery p={p} />
      <small>
        {p.location} · {p.status}
      </small>
      <h1>{p.title}</h1>
      <h3>₹ {p.price.toLocaleString("en-IN")}</h3>
      <Contact p={p} />
      <hr />
      <div className="split">
        <div>
          <h2>Overview</h2>
          <p>{p.description}</p>
          <p>
            {p.land_area} sq ft plot{" "}
            {p.built_area
              ? " · " +
                p.built_area +
                " sq ft built-up · " +
                p.bedrooms +
                " beds · " +
                p.bathrooms +
                " baths"
              : ""}{" "}
            {p.rate ? "₹ " + p.rate + "/sq ft" : ""}
          </p>
          <h3>Amenities</h3>
          {p.amenities.map((a) => a.name).join(" · ") || "Pending"}
          <h3>Documentation</h3>
          {p.approval || "Approval unconfirmed"} {p.documents}
          <h3>Plans & layouts</h3>
          {p.images.some((i) => i.plan)
            ? p.images
                .filter((i) => i.plan)
                .map((i, n) => (
                  <a key={n} href={i.url}>
                    View plan {n + 1}{" "}
                  </a>
                ))
            : "Pending"}
        </div>
        <div>
          <h3>Location</h3>
          {p.address || p.location}
          <MapView
            place={
              p.latitude != null && p.longitude != null
                ? p.latitude + "," + p.longitude
                : p.address || p.location
            }
          />
          Nearby landmarks · {p.landmarks || "Pending"}
        </div>
      </div>
      <hr />
      <div className="split">
        <Lead p={p} />
        <Lead visit p={p} />
      </div>
      <hr />
      <h2>Related Properties</h2>
      <Cards
        items={items
          .filter((x) => x.kind === p.kind && p.id !== x.id)
          .slice(0, 3)}
      />
    </section>
  );
}
export default async function Site({ params, searchParams }: Props) {
  const { s, p } = await resolve(params),
    home = s === "home",
    listing = ["lands", "villas"].includes(s);
  const items = listing || home ? await catalogue() : [];
  const query: Record<string, string> = {};
  for (const [k, v] of Object.entries(await searchParams))
    if (typeof v === "string" && ["q", "max", "min"].includes(k)) query[k] = v;
  return (
    <>
      <Navbar />
      <main className={home ? "" : "inner"}>
        {demo && listing && (
          <div className="notice">
            Demo listings · Illustrative prices, locations and photos only
          </div>
        )}
        {home ? (
          <Home items={items} />
        ) : p ? (
          <Details p={p} items={items} />
        ) : listing ? (
          <>
            <div className="hero banner">
              <Picture
                src={photo(s === "lands" ? "land_details1" : "villas_listing2")}
                alt={titles[s]}
                priority
              />
              <div>
                <small>Explore Saaral</small>
                <h1>{titles[s]}</h1>
              </div>
            </div>
            <section>
              <Finder
                key={JSON.stringify(query)}
                query={query}
                kind={s}
                items={items.filter((x) => x.kind === s)}
              />
            </section>
          </>
        ) : s === "about" ? (
          <About />
        ) : s === "contact" ? (
          <>
            <section className="split">
              <div>
                <small>Private concierge</small>
                <h1>Begin a Conversation.</h1>
                <Contact />
              </div>
              <Lead />
            </section>
            <section>
              <Lead visit />
            </section>
          </>
        ) : (
          <section>
            <small>Draft · Pending business review</small>
            <h1>{titles[s]}</h1>
            <p>
              {s === "privacy"
                ? "When connected, enquiry forms store your contact details, message and visit preferences in Supabase for follow-up by authorised staff. Maps load from Google. Admin sign-in uses a session cookie. Contact us for access or deletion requests. Retention period and privacy contact pending."
                : "Listings are informational. Confirm prices, availability, boundaries and documents independently before committing. A visit request does not reserve a property. Business identity and jurisdiction pending."}
            </p>
          </section>
        )}
      </main>
      <footer>
        <h3>Saaral Real Estate</h3>
        <div className="actions">
          {Object.entries(titles).map(([k, v]) => (
            <Link href={k === "home" ? "/" : "/" + k} key={k}>
              {k === "home" ? "Home" : v}
            </Link>
          ))}
        </div>
      </footer>
    </>
  );
}
