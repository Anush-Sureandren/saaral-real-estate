
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

const links = [
  { name: "Home", href: "/" },
  { name: "Villas", href: "/villas" },
  { name: "Lands & Plots", href: "/lands" },
  { name: "About Us", href: "/about" },
  { name: "Contact", href: "/contact" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const solidHeader = scrolled || pathname !== "/";

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        solidHeader
          ? "bg-ivory text-primary border-b border-beige"
          : "bg-ivory text-primary border-b border-beige lg:bg-black/45 lg:text-ivory lg:border-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-5 lg:h-20 lg:px-16">

        {/* Saaral Logo */}
        <Link
          href="/"
          className="flex items-center gap-3"
          onClick={() => setMenuOpen(false)}
        >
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

            <span className="hidden text-[10px] uppercase tracking-[0.22em] lg:block">
              Real Estate
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-8 lg:flex"
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={
                pathname === link.href ? "page" : undefined
              }
              className={`border-b pb-1 text-sm transition-colors duration-200 hover:border-gold ${
                pathname === link.href
                  ? "border-gold"
                  : "border-transparent"
              }`}
            >
              {link.name}
            </Link>
          ))}
        </nav>

        {/* Desktop Enquiry Button */}
        <Link
          href="/contact"
          className="hidden border border-gold/50 bg-primary px-6 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-ivory transition-colors hover:bg-[#344C40] lg:inline-flex"
        >
          Enquire Now
        </Link>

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
          className="flex min-h-[calc(100dvh-64px)] flex-col bg-primary px-6 py-10 text-ivory lg:hidden"
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="font-display border-b border-white/15 py-5 text-3xl"
            >
              {link.name}
            </Link>
          ))}

          <Link
            href="/contact"
            onClick={() => setMenuOpen(false)}
            className="mt-10 bg-ivory px-6 py-4 text-center text-xs font-semibold uppercase tracking-widest text-primary"
          >
            Enquire Now
          </Link>

          <p className="font-display mt-12 text-xl italic text-gold">
            Exceptional Spaces. Timeless Investments.
          </p>
        </nav>
      )}
    </header>
  );
}
