"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { Morph } from "@/components/site/morph";
import { MobileMenu } from "./mobile-menu";
import { cn } from "@/lib/utils";

const navItems = [
  { name: "Services", href: "/services" },
  { name: "Work", href: "/work" },
  { name: "Solutions", href: "/solutions" },
  { name: "Blog", href: "/blog" },
  { name: "About", href: "/about" },
];

// Where the active pill last was. Kept outside the component because every page
// mounts its own navigation.
let lastPill: DOMRect | null = null;

export function Navigation() {
  const pill = useRef<HTMLSpanElement>(null);
  // "closing" keeps the menu on the page while it folds back into its button.
  const [menu, setMenu] = useState<"shut" | "open" | "closing">("shut");
  const isOpen = menu === "open";
  const button = useRef<HTMLButtonElement>(null);
  const [away, setAway] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  // The bar steps aside while someone reads down the page and returns as soon
  // as they scroll back up.
  useEffect(() => {
    let last = window.scrollY;
    const handleScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      if (y < 160) setAway(false);
      else if (Math.abs(y - last) > 8) setAway(y > last);
      else return;
      last = y;
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // The pill slides from the previous page's item to this one.
  useEffect(() => {
    const el = pill.current;
    const box = el?.getBoundingClientRect() ?? null;
    if (el && box?.width && lastPill?.width && lastPill.left !== box.left) {
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        el.animate(
          [
            { transform: `translateX(${lastPill.left - box.left}px)`, width: `${lastPill.width}px` },
            { transform: "none", width: `${box.width}px` },
          ],
          { duration: 380, easing: "cubic-bezier(0.2, 0.9, 0.25, 1)" },
        );
      }
    }
    lastPill = box;
  }, [pathname]);

  const close = () => setMenu((m) => (m === "open" ? "closing" : m));

  // Escape closes the menu, and so does growing to desktop size.
  useEffect(() => {
    if (!isOpen) return;
    const mq = window.matchMedia("(min-width: 1024px)");
    const onWide = () => mq.matches && setMenu("shut");
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      close();
      button.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    mq.addEventListener("change", onWide);
    return () => {
      mq.removeEventListener("change", onWide);
      document.removeEventListener("keydown", onKey);
    };
  }, [isOpen]);

  useEffect(() => setMenu("shut"), [pathname]);

  // Going to another page leaves the menu up: the new page slides over it.
  const pick = (href: string) => {
    if (href === pathname) close();
  };

  return (
    <>
    <Morph name="site-header">
    <header
      data-away={(away && menu === "shut") || undefined}
      className={cn("fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6 print:hidden", isOpen && "lime")}
    >
      {/* Once scrolled, the bar turns solid: it passes over light and dark sections. */}
      <nav
        className={cn(
          "mx-auto flex h-16 max-w-[84rem] items-center justify-between rounded-full border pl-5 pr-2.5 transition-[background-color,border-color,box-shadow] duration-300",
          scrolled && menu === "shut" ? "border-white/10 bg-[#0A0B10] shadow-[0_12px_40px_-12px_rgba(0,0,0,0.6)]" : "border-transparent",
        )}
      >
        <Link href="/" onClick={() => pick("/")} className={cn("flex min-h-11 items-center gap-0.5", !isOpen && "drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]")}>
          <span className="font-serif italic text-[1.9rem] leading-none text-primary">kindy</span>
          <span className="font-sans font-bold text-[1.9rem] leading-none text-foreground tracking-tight">Tech</span>
        </Link>

        <div
          className={cn("hidden items-center gap-1 rounded-full p-1.5 lg:flex", !scrolled && "bg-[#0A0B10]/70")}
        >
          {navItems.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className="relative rounded-full px-5 py-2 text-sm font-medium text-foreground/80 transition-colors hover:text-foreground aria-[current=page]:text-foreground"
            >
              {/* One soft pill that slides to whichever item is active. */}
              {isActive(item.href) && (
                <span
                  ref={pill}
                  aria-hidden
                  className="absolute inset-0 rounded-full bg-white/[0.13] shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]"
                />
              )}
              <span className="relative">{item.name}</span>
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/contact"
            className="hidden min-h-11 lg:inline-flex items-center gap-1.5 rounded-full bg-moss py-2.5 pl-5 pr-4 text-sm font-semibold text-moss-foreground transition-opacity hover:opacity-90"
          >
            Start a project
            <ArrowUpRight className="h-4 w-4" />
          </Link>
          <button
            ref={button}
            onClick={() => (isOpen ? close() : setMenu("open"))}
            className={cn(
              "lg:hidden flex h-12 items-center gap-2.5 rounded-full px-4 text-[15px] min-[360px]:pl-5 font-semibold transition-colors",
              isOpen ? "bg-[#0A0B10] text-white" : "border border-white/20 bg-[rgba(12,14,24,0.7)] text-foreground",
            )}
            aria-label={isOpen ? "Close menu" : "Open menu"}
            aria-expanded={isOpen}
            aria-controls="mobile-menu"
          >
            <span className="hidden min-w-[2.7rem] text-left min-[360px]:block">{isOpen ? "Close" : "Menu"}</span>
            <span aria-hidden className="menu-bars" data-open={isOpen || undefined} />
          </button>
        </div>
      </nav>
    </header>
    </Morph>
    {menu !== "shut" && (
      <MobileMenu items={navItems} isActive={isActive} closing={menu === "closing"} onClosed={() => setMenu("shut")} onPick={pick} />
    )}
    </>
  );
}
