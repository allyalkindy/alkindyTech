"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSiteNavigate } from "@/lib/useSiteNavigate";

const navItems = [
  { name: "Services", href: "/#services" },
  { name: "Work", href: "/#work" },
  { name: "Solutions", href: "/solutions" },
  { name: "About", href: "/#about" },
];

export function Navigation() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useSiteNavigate();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Lock page scroll behind the open mobile menu, and close it if the
  // viewport grows to desktop size.
  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const mq = window.matchMedia("(min-width: 1024px)");
    const close = () => mq.matches && setIsOpen(false);
    mq.addEventListener("change", close);
    return () => {
      document.body.style.overflow = prev;
      mq.removeEventListener("change", close);
    };
  }, [isOpen]);

  const handleNavigation = (href: string) => {
    setIsOpen(false);
    navigate(href);
  };

  return (
    // The glass bar and the mobile panel are siblings: a backdrop filter
    // nested inside another one fails to render on many phones.
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6 print:hidden">
      <nav
        className={cn(
          "glass mx-auto flex h-16 max-w-6xl items-center justify-between rounded-full pl-6 pr-2.5 transition-[background-color]",
          scrolled && "glass-deep",
        )}
      >
        <Link href="/" onClick={() => setIsOpen(false)} className="flex items-baseline gap-0.5">
          <span className="font-serif italic text-2xl text-primary">kindy</span>
          <span className="font-sans font-bold text-2xl text-foreground tracking-tight">Tech</span>
        </Link>

        <div className="hidden lg:flex items-center gap-1">
          {navItems.map((item) => (
            <button
              key={item.name}
              onClick={() => handleNavigation(item.href)}
              className="rounded-full px-4 py-2 text-sm font-medium text-foreground/80 transition-all hover:bg-white/10 hover:text-foreground hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]"
            >
              {item.name}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => handleNavigation("/#contact")}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-moss py-2.5 pl-5 pr-4 text-sm font-semibold text-moss-foreground transition-opacity hover:opacity-90"
          >
            Start a project
            <ArrowUpRight className="h-4 w-4" />
          </button>
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="lg:hidden flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-foreground"
            aria-label="Toggle menu"
            aria-expanded={isOpen}
          >
            {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            data-lenis-prevent
            className="glass lg:hidden mx-auto mt-2 max-h-[calc(100dvh-6rem)] max-w-6xl overflow-y-auto overscroll-contain rounded-[2rem] p-4 !bg-[rgba(12,14,24,0.92)]"
          >
            {navItems.map((item) => (
              <button
                key={item.name}
                onClick={() => handleNavigation(item.href)}
                className="block w-full rounded-2xl px-4 py-3.5 text-left font-serif text-xl text-foreground hover:bg-white/10"
              >
                {item.name}
              </button>
            ))}
            <button
              onClick={() => handleNavigation("/#contact")}
              className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-full bg-moss py-3.5 text-sm font-semibold text-moss-foreground"
            >
              Start a project
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
