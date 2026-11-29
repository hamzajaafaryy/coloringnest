"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ArrowRight, ChevronDown, Menu, Printer, Search, Sparkles, X } from "lucide-react";
import SearchBar from "@/components/SearchBar";

const categoryLinks = [
  { href: "/coloring-pages/animals/", label: "Animals" },
  { href: "/coloring-pages/anime-coloring-pages/", label: "Anime" },
  { href: "/coloring-pages/dinosaurs/", label: "Dinosaurs" },
  { href: "/coloring-pages/food/", label: "Food & Sweet Treats" },
  { href: "/coloring-pages/fantasy/", label: "Fantasy & Fairy Tales" },
  { href: "/coloring-pages/princesses/", label: "Princesses" },
  { href: "/coloring-pages/christmas/", label: "Christmas" },
  { href: "/coloring-pages/halloween/", label: "Halloween" },
  { href: "/coloring-pages/flowers/", label: "Flowers & Garden" },
  { href: "/coloring-pages/mandala/", label: "Mandala" },
  { href: "/coloring-pages/ocean/", label: "Ocean & Sea Life" },
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const pathname = usePathname();
  const onColoringPages = pathname === "/coloring-pages" || pathname.startsWith("/coloring-pages/");
  const active = (href: string) => {
    const path = href.replace(/\/$/, "");
    return href === "/" ? pathname === "/" : pathname === path || pathname.startsWith(`${path}/`);
  };
  const closeMenus = () => {
    setMenuOpen(false);
    setCategoriesOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 border-b-2 border-[#2b2140] bg-[#fffaf0]/95 shadow-[0_4px_0_rgba(43,33,64,0.12)] backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex min-h-[76px] items-center justify-between gap-3 xl:min-h-[88px]">
          <Link
            href="/"
            onClick={() => { closeMenus(); setSearchOpen(false); }}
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
            <Link
              href="/"
              aria-current={active("/") ? "page" : undefined}
              className={"inline-flex min-h-11 items-center rounded-full px-4 py-2.5 text-sm font-extrabold transition " + (active("/") ? "bg-[#ffd23f] text-[#2b2140]" : "text-[#514461] hover:bg-[#fff3d6] hover:text-[#2b2140]")}
            >
              Home
            </Link>

            <div className="relative">
              <div className={"flex min-h-11 items-center rounded-full transition " + (onColoringPages ? "bg-[#ffd23f] text-[#2b2140]" : "text-[#514461] hover:bg-[#fff3d6] hover:text-[#2b2140]")}>
                <Link href="/coloring-pages/" aria-current={pathname === "/coloring-pages" ? "page" : undefined} className="rounded-l-full py-2.5 pl-4 pr-1 text-sm font-extrabold">
                  Coloring Pages
                </Link>
                <button
                  type="button"
                  aria-label="Browse coloring page categories"
                  aria-expanded={categoriesOpen}
                  aria-controls="desktop-category-menu"
                  onClick={() => setCategoriesOpen((open) => !open)}
                  className="flex h-11 items-center rounded-r-full px-2.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-500"
                >
                  <ChevronDown className={"h-4 w-4 transition-transform " + (categoriesOpen ? "rotate-180" : "")} />
                </button>
              </div>
              {categoriesOpen && (
                <div id="desktop-category-menu" className="absolute left-0 top-full z-50 mt-3 w-[min(28rem,90vw)] rounded-2xl border-2 border-[#2b2140] bg-white p-4 shadow-[5px_5px_0_rgba(43,33,64,0.18)]">
                  <Link href="/coloring-pages/" onClick={closeMenus} className="mb-3 flex items-center justify-between rounded-xl bg-[#fff3d6] px-3 py-2.5 text-sm font-black text-[#392653] hover:bg-[#ffe8a5]">
                    Explore all coloring pages <ArrowRight className="h-4 w-4" />
                  </Link>
                  <div className="grid grid-cols-2 gap-1">
                    {categoryLinks.map((category) => (
                      <Link key={category.href} href={category.href} onClick={closeMenus} className="rounded-lg px-3 py-2.5 text-sm font-bold text-[#514461] hover:bg-[#f5effb] hover:text-[#392653]">
                        {category.label}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/name-coloring/"
              aria-current={active("/name-coloring/") ? "page" : undefined}
              className={"inline-flex min-h-11 items-center rounded-full px-4 py-2.5 text-sm font-extrabold transition " + (active("/name-coloring/") ? "bg-[#ffd23f] text-[#2b2140]" : "text-[#514461] hover:bg-[#fff3d6] hover:text-[#2b2140]")}
            >
              Name Coloring
            </Link>
            <Link
              href="/blog/"
              aria-current={active("/blog/") ? "page" : undefined}
              className={"inline-flex min-h-11 items-center rounded-full px-4 py-2.5 text-sm font-extrabold transition " + (active("/blog/") ? "bg-[#ffd23f] text-[#2b2140]" : "text-[#514461] hover:bg-[#fff3d6] hover:text-[#2b2140]")}
            >
              Coloring Tips
            </Link>
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <div className="hidden w-56 2xl:block">
              <SearchBar size="sm" placeholder="Search a picture..." />
            </div>
            <div className="hidden xl:block">
              <Link href="/printable-coloring-pages/" className="cc-sticker cc-sticker-red">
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
            <Link href="/" aria-current={active("/") ? "page" : undefined} onClick={closeMenus} className={"rounded-xl px-4 py-3.5 text-sm font-extrabold " + (active("/") ? "bg-[#ffd23f] text-[#2b2140]" : "text-[#514461] hover:bg-[#fff3d6]")}>
              Home
            </Link>
            <div className="rounded-xl bg-white">
              <div className="flex items-center">
                <Link href="/coloring-pages/" onClick={closeMenus} aria-current={pathname === "/coloring-pages" ? "page" : undefined} className={"flex-1 rounded-l-xl px-4 py-3.5 text-sm font-extrabold " + (onColoringPages ? "text-[#392653]" : "text-[#514461]")}>
                  Coloring Pages
                </Link>
                <button type="button" aria-label="Show coloring page categories" aria-expanded={categoriesOpen} aria-controls="mobile-category-menu" onClick={() => setCategoriesOpen((open) => !open)} className="flex h-12 items-center px-4 text-[#514461]">
                  <ChevronDown className={"h-4 w-4 transition-transform " + (categoriesOpen ? "rotate-180" : "")} />
                </button>
              </div>
              {categoriesOpen && (
                <div id="mobile-category-menu" className="grid grid-cols-2 gap-1 border-t border-[#eee5f4] p-2">
                  {categoryLinks.map((category) => (
                    <Link key={category.href} href={category.href} onClick={closeMenus} className="rounded-lg px-3 py-2.5 text-xs font-bold text-[#514461] hover:bg-[#f5effb]">
                      {category.label}
                    </Link>
                  ))}
                  <Link href="/coloring-pages/" onClick={closeMenus} className="col-span-2 rounded-lg bg-[#fff3d6] px-3 py-2.5 text-center text-xs font-black text-[#392653]">
                    View all coloring pages
                  </Link>
                </div>
              )}
            </div>
            <Link href="/name-coloring/" aria-current={active("/name-coloring/") ? "page" : undefined} onClick={closeMenus} className={"rounded-xl px-4 py-3.5 text-sm font-extrabold " + (active("/name-coloring/") ? "bg-[#ffd23f] text-[#2b2140]" : "text-[#514461] hover:bg-[#fff3d6]")}>
              Name Coloring
            </Link>
            <Link href="/blog/" aria-current={active("/blog/") ? "page" : undefined} onClick={closeMenus} className={"rounded-xl px-4 py-3.5 text-sm font-extrabold " + (active("/blog/") ? "bg-[#ffd23f] text-[#2b2140]" : "text-[#514461] hover:bg-[#fff3d6]")}>
              Coloring Tips
            </Link>
            <Link href="/printable-coloring-pages/" onClick={closeMenus} className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl border-2 border-[#2b2140] bg-[#ffd9d0] px-4 py-3.5 text-sm font-black text-[#2b2140]">
              <Printer className="h-4 w-4" /> Print &amp; color <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/coloring-pages/" onClick={closeMenus} className="cc-sticker cc-sticker-green mt-1 w-full">
              <Sparkles className="h-4 w-4" /> Start coloring <ArrowRight className="h-4 w-4" />
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
