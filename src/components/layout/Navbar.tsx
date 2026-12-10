"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { NAV_ITEMS } from "@/lib/data";
import { useActiveSection } from "@/hooks/use-active-section";
import { cn } from "@/lib/utils";

const sectionIds = NAV_ITEMS.map((item) => item.href.replace("#", ""));

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [compactWidth, setCompactWidth] = useState<number | null>(null);
  const [expandedWidth, setExpandedWidth] = useState<number | null>(null);
  const activeSection = useActiveSection(sectionIds);
  const reduceMotion = useReducedMotion();
  const navRef = useRef<HTMLElement | null>(null);
  const compactButtonRef = useRef<HTMLButtonElement | null>(null);
  const linksRef = useRef<HTMLDivElement | null>(null);
  const firstLinkRef = useRef<HTMLButtonElement | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const activeItem =
    NAV_ITEMS.find((item) => item.href.replace("#", "") === activeSection) ??
    NAV_ITEMS[0];

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
      if (window.scrollY > 24) {
        setOpen(false);
      }
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (
        navRef.current &&
        !navRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [open]);

  useEffect(() => {
    return () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
    };
  }, []);

  useEffect(() => {
    const compact = compactButtonRef.current;
    const links = linksRef.current;
    if (!compact || !links) return;

    const updateWidths = () => {
      const chrome = 12 + 36 + 8 + 12 + 2;
      const compactContent = compact.getBoundingClientRect().width;
      const linksContent = links.getBoundingClientRect().width;
      setCompactWidth(Math.ceil(chrome + compactContent));
      setExpandedWidth(Math.ceil(chrome + linksContent));
    };

    updateWidths();
    const observer = new ResizeObserver(updateWidths);
    observer.observe(compact);
    observer.observe(links);
    return () => observer.disconnect();
  }, []);

  const openNav = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpen(true);
  };

  const openFromControl = () => {
    openNav();
    requestAnimationFrame(() => firstLinkRef.current?.focus());
  };

  const closeNav = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => {
      const focused = document.activeElement;
      if (!navRef.current?.contains(focused)) {
        setOpen(false);
      }
    }, 140);
  };

  const handleBlur = (event: React.FocusEvent<HTMLElement>) => {
    if (
      !event.currentTarget.contains(event.relatedTarget as Node | null)
    ) {
      setOpen(false);
    }
  };

  const handleClick = (href: string) => {
    const el = document.getElementById(href.replace("#", ""));
    el?.scrollIntoView({ behavior: "smooth" });
    setOpen(false);
  };

  const pillTransition = reduceMotion
    ? { duration: 0.01 }
    : { type: "spring" as const, stiffness: 380, damping: 32 };

  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 top-4 z-50 hidden justify-center px-4 md:flex">
        <motion.nav
          ref={navRef}
          initial={{ y: -70, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{
            duration: reduceMotion ? 0.01 : 0.7,
            delay: reduceMotion ? 0 : 0.2,
            ease: [0.16, 1, 0.3, 1],
          }}
          onMouseEnter={openNav}
          onMouseLeave={closeNav}
          onBlur={handleBlur}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              setOpen(false);
              requestAnimationFrame(() => compactButtonRef.current?.focus());
            }
          }}
          aria-label="Primary navigation"
          style={
            open
              ? expandedWidth
                ? { width: expandedWidth }
                : undefined
              : compactWidth
                ? { width: compactWidth }
                : undefined
          }
          className={cn(
            "pointer-events-auto relative flex h-14 max-w-[calc(100vw-2rem)] items-center overflow-hidden rounded-[28px] border backdrop-blur-2xl transition-[width,border-radius,background-color,border-color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
            open
              ? "w-[26rem] border-white/15 bg-black/90 shadow-[0_18px_60px_rgba(0,0,0,0.6)] lg:w-[32rem] xl:w-[56rem]"
              : compactWidth
                ? "border-white/10 bg-[#050505]/90 shadow-[0_10px_35px_rgba(0,0,0,0.45)]"
                : "w-64 border-white/10 bg-[#050505]/90 shadow-[0_10px_35px_rgba(0,0,0,0.45)]",
            scrolled && "bg-black/95"
          )}
        >
          <div className="flex h-full w-full items-center gap-2 px-3">
            <motion.a
              href="#hero"
              onClick={(event) => {
                event.preventDefault();
                handleClick("#hero");
              }}
              className="relative z-10 flex shrink-0 items-center"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              aria-label="Go to home section"
            >
              <Image
                src="/images/stark-logo.png"
                alt="Logo"
                width={36}
                height={36}
                className="h-9 w-9 rounded-full"
              />
            </motion.a>

            <div className="relative h-full min-w-0 flex-1">
              <button
                ref={compactButtonRef}
                type="button"
                onClick={openFromControl}
                aria-expanded={open}
                aria-controls="desktop-nav-links"
                aria-hidden={open}
                tabIndex={open ? -1 : 0}
                className={cn(
                  "absolute inset-y-0 left-0 flex items-center gap-2 pr-2 text-left transition-opacity duration-200",
                  open
                    ? "pointer-events-none opacity-0"
                    : "pointer-events-auto opacity-100"
                )}
              >
                <span className="flex items-center gap-2 whitespace-nowrap">
                  <span className="material-symbols-rounded text-[16px] leading-none text-[#FFFFFF]">
                    {activeItem.icon}
                  </span>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#FFFFFF]/80">
                    {activeItem.label}
                  </span>
                </span>
              </button>

              <div
                ref={linksRef}
                id="desktop-nav-links"
                aria-hidden={!open}
                className={cn(
                  "absolute inset-y-0 right-0 flex items-center justify-end gap-0.5 transition-opacity duration-200",
                  open
                    ? "pointer-events-auto opacity-100 delay-100"
                    : "pointer-events-none opacity-0"
                )}
              >
                {NAV_ITEMS.map((item) => {
                  const isActive =
                    activeSection === item.href.replace("#", "");

                  return (
                    <button
                      key={item.href}
                      ref={isActive ? firstLinkRef : undefined}
                      type="button"
                      onClick={() => handleClick(item.href)}
                      aria-label={item.label}
                      aria-current={isActive ? "page" : undefined}
                      tabIndex={open ? 0 : -1}
                      className={cn(
                        "relative flex h-9 items-center gap-1 rounded-full px-2.5 text-xs font-medium transition-colors",
                        isActive
                          ? "text-[#FFFFFF]"
                          : "text-[#A3A3A3] hover:text-[#FFFFFF]"
                      )}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="activeNavPill"
                          className="absolute inset-0 rounded-full bg-[#FFFFFF]/10"
                          transition={pillTransition}
                        />
                      )}
                      <span className="material-symbols-rounded relative text-[16px] leading-none">
                        {item.icon}
                      </span>
                      <span className="relative hidden whitespace-nowrap xl:inline">
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </motion.nav>
      </div>

      <motion.nav
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.4, ease: "easeOut" }}
        className={cn(
          "fixed bottom-0 left-0 right-0 z-50 md:hidden transition-all duration-300",
          scrolled ? "liquid-glass-scrolled" : "liquid-glass"
        )}
      >
        <div className="flex items-center justify-around px-1 py-1 safe-area-bottom">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.href.replace("#", "");
            return (
              <button
                key={item.href}
                onClick={() => handleClick(item.href)}
                aria-label={item.label}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex flex-col items-center justify-center gap-0.5 py-2 px-1 rounded-xl transition-colors min-w-[44px] min-h-[44px]",
                  isActive ? "text-[#FFFFFF]" : "text-[#A3A3A3]"
                )}
              >
                <span
                  className={cn(
                    "material-symbols-rounded text-[20px] leading-none transition-all",
                    isActive && "text-[#FFFFFF]"
                  )}
                >
                  {item.icon}
                </span>
                {isActive && (
                  <motion.div
                    layoutId="mobileActiveNav"
                    className="w-1 h-1 rounded-full bg-[#FFFFFF]"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </motion.nav>
    </>
  );
}
