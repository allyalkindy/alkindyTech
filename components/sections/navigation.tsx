"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { Morph } from "@/components/site/morph";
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
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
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

  // Lock page scroll behind the open mobile menu, and close it if the
  // viewport grows to desktop size.
  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const mq = window.matchMedia("(min-width: 1024px)");
    const onWide = () => mq.matches && setIsOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setIsOpen(false);
    document.addEventListener("keydown", onKey);
    mq.addEventListener("change", onWide);
    return () => {
      document.body.style.overflow = prev;
      mq.removeEventListener("change", onWide);
      document.removeEventListener("keydown", onKey);
    };
  }, [isOpen]);

  const close = () => setIsOpen(false);

  return (
    // The glass bar and the mobile panel are siblings: a backdrop filter
    // nested inside another one fails to render on many phones.
    <Morph name="site-header">
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6 print:hidden">
      {/* Once scrolled, the bar turns solid: it passes over light and dark sections. */}
      <nav
        className={cn(
          "mx-auto flex h-16 max-w-[84rem] items-center justify-between rounded-full border pl-5 pr-2.5 transition-[background-color,border-color,box-shadow] duration-300",
          scrolled ? "border-white/10 bg-[#0A0B10] shadow-[0_12px_40px_-12px_rgba(0,0,0,0.6)]" : "border-transparent",
        )}
      >
        <Link href="/" onClick={() => setIsOpen(false)} className="flex min-h-11 items-center gap-0.5 drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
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
              onClick={close}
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
              onClick={close}
            className="hidden min-h-11 sm:inline-flex items-center gap-1.5 rounded-full bg-moss py-2.5 pl-5 pr-4 text-sm font-semibold text-moss-foreground transition-opacity hover:opacity-90"
          >
            Start a project
            <ArrowUpRight className="h-4 w-4" />
          </Link>
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="lg:hidden flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-[rgba(12,14,24,0.7)] text-foreground"
            aria-label={isOpen ? "Close menu" : "Open menu"}
            aria-expanded={isOpen}
            aria-controls="mobile-menu"
          >
            {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

        {isOpen && (
          <div
            id="mobile-menu"
            data-lenis-prevent
            className="glass menu-drop lg:hidden mx-auto mt-2 max-h-[calc(100dvh-6rem)] max-w-[96rem] overflow-y-auto overscroll-contain rounded-[2rem] p-4 !bg-[rgba(12,14,24,0.92)]"
          >
            {navItems.map((item) => (
              <Link
                key={item.name}
                href={item.href}
              onClick={close}
                aria-current={isActive(item.href) ? "page" : undefined}
                className="block w-full rounded-2xl px-4 py-3.5 text-left font-serif text-xl text-foreground hover:bg-white/10 aria-[current=page]:bg-white/[0.13]"
              >
                {item.name}
              </Link>
            ))}
            <Link
              href="/contact"
              onClick={close}
              className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-full bg-moss py-3.5 text-sm font-semibold text-moss-foreground"
            >
              Start a project
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        )}
    </header>
    </Morph>
  );
}
