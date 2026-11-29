"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ArrowRight, Menu, Printer, Search, Sparkles, X } from "lucide-react";
import SearchBar from "@/components/SearchBar";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/coloring-pages/", label: "Coloring Pages" },
  { href: "/printable-coloring-pages/", label: "Printables" },
  { href: "/name-coloring/", label: "Name Coloring" },
  { href: "/coloring-pages/food/", label: "Food & Sweet Treats" },
  { href: "/blog/", label: "Coloring Tips" },
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const pathname = usePathname();
  const active = (href: string) => {
    const path = href.replace(/\/$/, "");
    return href === "/" ? pathname === "/" : pathname === path || pathname.startsWith(`${path}/`);
  };

  return (
    <header className="sticky top-0 z-50 border-b-2 border-[#2b2140] bg-[#fffaf0]/95 shadow-[0_4px_0_rgba(43,33,64,0.12)] backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex min-h-[76px] items-center justify-between gap-3 xl:min-h-[88px]">
          <Link
            href="/"
            onClick={() => { setMenuOpen(false); setSearchOpen(false); }}
            className="group flex min-w-0 shrink-0 items-center gap-2.5 rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-500"
            aria-label="CraftColoring home"
          >
            <Image
              src="/icons/craftcoloring-192.png"
              alt=""
              width={48}
              height={48}
              priority
              className="h-11 w-11 shrink-0 object-contain transition group-hover:-rotate-6 sm:h-12 sm:w-12"
            />
            <span className="block leading-none">
              <span className="block text-[1.22rem] font-black tracking-tight text-[#392653] sm:text-[1.5rem]">
                Craft<span className="text-[#9255cb]">Coloring</span>
              </span>
              <span className="mt-1 hidden text-[9px] font-extrabold uppercase tracking-[0.16em] text-[#8b789d] sm:block">
                Little art, big smiles
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 xl:flex" aria-label="Main navigation">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active(link.href) ? "page" : undefined}
                className={
                  "inline-flex min-h-11 items-center rounded-full px-4 py-2.5 text-sm font-extrabold transition " +
                  (active(link.href)
                    ? "bg-[#ffd23f] text-[#2b2140]"
                    : "text-[#514461] hover:bg-[#fff3d6] hover:text-[#2b2140]")
                }
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <div className="hidden w-56 2xl:block">
              <SearchBar size="sm" placeholder="Search a picture..." />
            </div>
            <div className="hidden xl:block">
              <Link
                href="/printable-coloring-pages/"
                className="cc-sticker cc-sticker-red"
              >
                <Printer className="h-4 w-4" /> Print &amp; color <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <button
              type="button"
              aria-label="Search coloring pages"
              aria-controls="header-search-panel"
              aria-expanded={searchOpen}
              onClick={() => { setSearchOpen((old) => !old); setMenuOpen(false); }}
              className="flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-[#2b2140] bg-white text-[#2b2140] shadow-[3px_3px_0_#2b2140] transition hover:-translate-y-0.5 hover:bg-[#fff3d6] 2xl:hidden"
            >
              {searchOpen ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
            </button>
            <button
              type="button"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-controls="mobile-site-navigation"
              aria-expanded={menuOpen}
              onClick={() => { setMenuOpen((old) => !old); setSearchOpen(false); }}
              className="flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-[#2b2140] bg-[#c9f2dc] text-[#2b2140] shadow-[3px_3px_0_#2b2140] transition hover:-translate-y-0.5 hover:bg-[#a8e8c5] xl:hidden"
            >
              {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {searchOpen && (
          <div id="header-search-panel" className="border-t-2 border-[#2b2140]/15 pb-4 pt-3 2xl:hidden">
            <SearchBar size="md" placeholder="Search unicorns, cats, dinosaurs..." />
          </div>
        )}
      </div>

      {menuOpen && (
        <div id="mobile-site-navigation" className="max-h-[calc(100dvh-76px)] overflow-y-auto border-t-2 border-[#2b2140]/15 bg-[#fffaf0] px-4 pb-6 pt-3 shadow-xl sm:px-6 xl:hidden">
          <nav aria-label="Mobile navigation" className="mx-auto grid max-w-7xl gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active(link.href) ? "page" : undefined}
                onClick={() => setMenuOpen(false)}
                className={
                  "rounded-xl px-4 py-3.5 text-sm font-extrabold " +
                  (active(link.href) ? "bg-[#ffd23f] text-[#2b2140]" : "text-[#514461] hover:bg-[#fff3d6]")
                }
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/coloring-pages/"
              onClick={() => setMenuOpen(false)}
              className="cc-sticker cc-sticker-green mt-2 w-full"
            >
              <Sparkles className="h-4 w-4" /> Start coloring <ArrowRight className="h-4 w-4" />
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
