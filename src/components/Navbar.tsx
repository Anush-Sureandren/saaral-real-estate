"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

import { links } from "@/links";
const sectionHref = (id: string) =>
  (process.env.NEXT_PUBLIC_PREVIEW_PATH || "") + "/#" + id;
export function Logo() {
  return (
    <a className="flex items-center gap-3 w-fit" href={sectionHref("home")}>
      <svg
        width="28"
        height="28"
        viewBox="0 0 28 28"
        fill="none"
        aria-hidden="true"
      >
        <rect
          x="2"
          y="2"
          width="24"
          height="24"
          stroke="currentColor"
          strokeWidth="1.25"
        />
        <path
          d="M9 26V12C9 9.24 11.24 7 14 7C16.76 7 19 9.24 19 12V26"
          stroke="#B59A68"
          strokeWidth="1.25"
        />
      </svg>

      <div className="flex flex-col">
        <span className="font-display text-[24px] uppercase leading-none tracking-[0.18em]">
          Saaral
        </span>

        <span className="text-[10px] uppercase tracking-[0.22em] lg:block">
          Real Estate
        </span>
      </div>
    </a>
  );
}
export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("home");
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
      setActive(
        links
          .filter(
            ([id]) =>
              (document.getElementById(id)?.getBoundingClientRect().top ??
                Infinity) <= 100,
          )
          .at(-1)?.[0] ?? "home",
      );
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const solidHeader = menuOpen || scrolled || pathname !== "/";

  return (
    <header
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          setMenuOpen(false);
          e.currentTarget.querySelector("button")?.focus();
        }
      }}
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        solidHeader
          ? "bg-ivory text-primary border-b border-beige"
          : "text-ivory border-b border-white/20"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-5 lg:h-20 lg:px-16">
        <div onClick={() => setMenuOpen(false)}>
          <Logo />
        </div>

        {/* Desktop Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-8 lg:flex"
        >
          {links.map(([id, name]) => (
            <a
              key={sectionHref(id)}
              href={sectionHref(id)}
              aria-current={
                pathname === "/" && active === id ? "location" : undefined
              }
              className={`border-b pb-1 text-sm transition-colors duration-200 hover:border-gold ${
                pathname === "/" && active === id
                  ? "border-gold"
                  : "border-transparent"
              }`}
            >
              {name}
            </a>
          ))}
        </nav>

        {/* Desktop Enquiry Button */}
        <a
          href={sectionHref("contact")}
          className="hidden border border-gold/50 bg-primary px-6 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-ivory transition-colors hover:bg-[#344C40] lg:inline-flex"
        >
          Enquire Now
        </a>

        {/* Mobile Menu Button */}
        <button
          type="button"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMenuOpen(!menuOpen)}
          className="flex h-11 w-11 items-center justify-center lg:hidden"
        >
          <svg
            width="26"
            height="26"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden="true"
          >
            {menuOpen ? (
              <path d="M6 6L18 18M18 6L6 18" />
            ) : (
              <path d="M3 6H21M3 12H21M3 18H21" />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile Navigation */}
      {menuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="flex overflow-auto h-[calc(100dvh-64px)] flex-col bg-primary px-6 py-10 text-ivory lg:hidden"
        >
          {links.map(([id, name]) => (
            <a
              key={sectionHref(id)}
              href={sectionHref(id)}
              onClick={() => setMenuOpen(false)}
              aria-current={
                active === id && pathname === "/" ? "location" : undefined
              }
              className="font-display border-b border-white/15 py-5 text-3xl"
            >
              {name}
            </a>
          ))}

          <a
            href={sectionHref("contact")}
            onClick={() => setMenuOpen(false)}
            className="mt-10 bg-ivory px-6 py-4 text-center text-xs font-semibold uppercase tracking-widest text-primary"
          >
            Enquire Now
          </a>

          <p className="font-display mt-12 text-xl italic text-gold">
            Exceptional Spaces. Timeless Investments.
          </p>
        </nav>
      )}
    </header>
  );
}
