import Link from "next/link";
import Navbar, { Logo } from "@/components/Navbar";
import { links } from "./links";
import { Enquiry } from "@/components/Interactive";
import { settings, photo, demo } from "./data";
import Image from "next/image";
import {
  ArrowDown,
  ArrowUpRight,
  Phone,
  Mail,
  MessageCircle,
  MapPin,
} from "lucide-react";

const offerings = [
  [
    "Premium Properties",
    "From courtyard villas to family homes, we help you find a layout, neighbourhood and setting that suit your daily life.",
    "Villa surrounding a sunlit courtyard pool",
  ],
  [
    "Lands & Plots",
    "Explore residential plots and land for investment with guidance on location, access and how you plan to use the land.",
    "Tree-lined road through landscaped plots",
  ],
];
const principles = [
  [
    "Personalised Guidance",
    "We start with your priorities, from the school run to plans for a future home.",
  ],
  [
    "Carefully Selected Opportunities",
    "We narrow the choices to homes and plots that fit your brief and budget.",
  ],
  [
    "Transparent Communication",
    "We explain the costs and next steps, including what still needs verification.",
  ],
  [
    "Customer-Focused Approach",
    "We make time for second visits and questions so you can decide at your own pace.",
  ],
];

export default async function Site() {
  const c = await settings().catch(() => null);
  const contacts = (
    <address className="flex flex-col items-start not-italic">
      {c?.phone && (
        <a href={"tel:" + c.phone}>
          <Phone />
          {c.phone}
        </a>
      )}
      {c?.email && (
        <a href={"mailto:" + c.email}>
          <Mail />
          {c.email}
        </a>
      )}
      {c?.whatsapp && (
        <a
          href={
            "https://wa.me/" +
            c.whatsapp.replace(/\D/g, "") +
            "?text=I%20would%20like%20to%20enquire%20about%20Saaral%20Real%20Estate"
          }
        >
          <MessageCircle />
          Enquire on WhatsApp
        </a>
      )}
      {c?.address && (
        <span>
          <MapPin />
          {c.address}
        </span>
      )}
    </address>
  );
  return (
    <>
      <Navbar />
      <main>
        <section id="home" className="scene">
          <Image
            src={photo("homepage1")}
            alt="Contemporary villa and reflecting pool at twilight"
            fill
            sizes="100vw"
            preload
          />
          <div>
            <h1>
              Exceptional Spaces.
              <br />
              <em>Timeless Investments.</em>
            </h1>
            <p>
              Discover exceptional properties and premium lands, thoughtfully
              selected for the life you envision.
            </p>
            <div className="flex flex-wrap gap-3">
              <a href="#offerings" className="btn">
                Explore Our Offerings <ArrowDown size={16} />
              </a>
              <a href="#contact" className="btn outlineBtn">
                Get in Touch
              </a>
            </div>
          </div>
        </section>
        <section id="offerings">
          <small>Our Offerings</small>
          <h2>Spaces for Every Aspiration.</h2>
          <div className="split">
            {offerings.map(([title, copy, alt], i) => (
              <article key={title}>
                <div className="frame">
                  <Image
                    src={photo("homepage" + (i + 2))}
                    alt={alt}
                    fill
                    sizes="(max-width:760px) 90vw, 44vw"
                  />
                </div>
                <h3>{title}</h3>
                <p>{copy}</p>
                <a className="ask" href="#contact">
                  Enquire Now <ArrowUpRight size={17} />
                </a>
              </article>
            ))}
          </div>
        </section>
        <section id="about" className="split">
          <div className="frame">
            <Image
              src={photo("homepage5")}
              alt="Sunlight on a timber entrance"
              fill
              sizes="(max-width:760px) 90vw, 40vw"
            />
          </div>
          <div>
            <small>About Saaral</small>
            <h2>
              More Than Property.
              <br />
              <em>A Foundation for Your Future.</em>
            </h2>
            <p>
              At Saaral Real Estate, we begin by asking how you want to live.
              Perhaps you need room for a growing family, or a plot where you
              can build in a few years.
            </p>
            <p>
              We work with you from the first conversation through visits and
              negotiations. Together we weigh everyday needs against your
              longer-term investment goals, with clear answers at each step.
            </p>
          </div>
        </section>
        <section id="why">
          <h2>Why Choose Saaral</h2>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {principles.map(([title, copy], i) => (
              <article key={title}>
                <small>0{i + 1}</small>
                <h3>{title}</h3>
                <p>{copy}</p>
              </article>
            ))}
          </div>
        </section>
        <div className="scene">
          <Image
            src={photo("homepage4")}
            alt="Pool terrace overlooking the coast at sunset"
            fill
            sizes="100vw"
          />
          <h2>
            Every Great Journey
            <br />
            <em>Begins with the Right Place.</em>
          </h2>
        </div>
        <section id="contact" className="split">
          <div>
            <small>Contact</small>
            <h2>Your Future Starts Here.</h2>
            {contacts}
            {process.env.NEXT_PUBLIC_PREVIEW_PATH ? (
              <p>Website preview. Enquiries are currently disabled.</p>
            ) : (
              demo && (
                <p>
                  Preview only. Enquiries cannot be sent until Supabase is
                  connected.
                </p>
              )
            )}
            {!process.env.NEXT_PUBLIC_PREVIEW_PATH &&
              (!c?.phone || !c?.email || !c?.whatsapp) && (
                <p>
                  Pending configuration —{" "}
                  {["phone", "email", "WhatsApp"]
                    .filter((k) => !c?.[k.toLowerCase()])
                    .join(", ")}
                  .
                </p>
              )}
          </div>
          <Enquiry />
        </section>
      </main>
      <footer>
        <div className="grid gap-8 md:grid-cols-[2fr_1fr_2fr]">
          <div>
            <Logo />
            <p className="max-w-xs">
              Personal guidance for buying villas, homes and residential land.
            </p>
          </div>
          <nav aria-label="Footer">
            {links.map(([id, name]) => (
              <a className="block" key={id} href={"#" + id}>
                {name}
              </a>
            ))}
          </nav>
          {contacts}
        </div>
        <div className="mt-10 flex flex-wrap items-center gap-x-6 border-t border-white/20 pt-5 text-sm">
          <span className="mr-auto">
            © {new Date().getFullYear()} Saaral Real Estate
          </span>
          <Link href="/privacy">Privacy Policy</Link>
          <Link href="/terms">Terms</Link>
        </div>
      </footer>
    </>
  );
}
