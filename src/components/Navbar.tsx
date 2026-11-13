import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X } from "lucide-react";
import { NAV_LINKS } from "../data";
import { usePrefersReducedMotion, useScrollProgress } from "../hooks";
import ThemeToggle from "./ThemeToggle";
import ProfileSwitch from "./ProfileSwitch";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("home");
  const progress = useScrollProgress();
  const reducedMotion = usePrefersReducedMotion();
  const scrollFrame = useRef<number | null>(null);

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { threshold: 0.4 },
    );
    NAV_LINKS.forEach((l) => {
      const el = document.getElementById(l.href);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, []);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const target = document.getElementById(id);
    if (!target) return;

    setActive(id);
    if (scrollFrame.current !== null) cancelAnimationFrame(scrollFrame.current);

    const startY = window.scrollY;
    const targetY = target.getBoundingClientRect().top + window.scrollY - 80;
    const distance = targetY - startY;
    if (reducedMotion) {
      window.scrollTo(0, targetY);
      setOpen(false);
      return;
    }

    const duration = Math.min(1600, Math.max(500, Math.abs(distance) / 1.8));
    let startTime: number | null = null;

    const easeInOutCubic = (t: number) => {
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    };

    const scroll = (currentTime: number) => {
      if (startTime === null) startTime = currentTime;
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const ease = easeInOutCubic(progress);

      window.scrollTo(0, startY + distance * ease);

      if (progress < 1) {
        scrollFrame.current = requestAnimationFrame(scroll);
      }
    };

    scrollFrame.current = requestAnimationFrame(scroll);
    setOpen(false);
  };

  return (
    <>
      {/* Scroll progress */}
      <div className="fixed top-0 left-0 right-0 z-[60] h-[2px] bg-transparent">
        <div
          className="h-full bg-gradient-to-r from-primary via-accent to-secondary dark:from-dark-primary dark:via-dark-accent dark:to-dark-secondary"
          style={{ width: `${progress * 100}%` }}
        />
      </div>

      <header className="fixed top-4 left-1/2 z-50 w-[92vw] max-w-[1024px] -translate-x-1/2">
        <motion.nav
          layout
          className="glass grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 rounded-full px-3 py-3 transition-colors duration-300 md:gap-3 md:px-4"
          style={{ contain: "layout" }}
        >
          <a
            href="#home"
            onClick={(e) => handleNavClick(e, "home")}
            className="flex items-center gap-2 rounded-full px-2 py-1 font-mono text-sm font-semibold tracking-[-0.02em] text-primary transition-opacity hover:opacity-80 dark:text-dark-primary"
          >
            arcticquests.dev
          </a>

          {/* Desktop links */}
          <ul className="hidden min-w-0 flex-1 items-center justify-center gap-0.5 lg:flex">
            {NAV_LINKS.map((l) => (
              <li key={l.href} className="relative">
                <a
                  href={`#${l.href}`}
                  onClick={(e) => handleNavClick(e, l.href)}
                  className={`relative z-10 inline-block overflow-hidden rounded-full px-3.5 py-1.5 font-mono text-[11px] leading-5 tracking-[0.04em] capitalize transition-colors ${
                    active === l.href
                      ? "text-text-primary dark:text-dark-text-primary"
                      : "text-text-dim hover:text-text-primary dark:text-dark-text-dim dark:hover:text-dark-text-primary"
                  }`}
                >
                  {active === l.href && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 -z-10 rounded-full bg-surface-2 dark:bg-dark-surface-2 pointer-events-none"
                      transition={{ type: "tween", duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
                    />
                  )}
                  {l.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="hidden items-center gap-2 lg:flex">
            <ProfileSwitch />
            <ThemeToggle />
          </div>

          <button
            className="col-start-3 flex h-8 w-8 items-center justify-center text-text-dim hover:text-text-primary dark:text-dark-text-dim dark:hover:text-dark-text-primary lg:hidden"
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </motion.nav>

        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className="glass mt-2 flex flex-col gap-1 rounded-2xl p-3 lg:hidden"
            >
              {NAV_LINKS.map((l) => (
                <a
                  key={l.href}
                  href={`#${l.href}`}
                  onClick={(e) => handleNavClick(e, l.href)}
                  className={`block rounded-lg px-3 py-2 text-left font-mono text-sm leading-6 tracking-[0.02em] capitalize ${
                    active === l.href
                      ? "text-primary dark:text-dark-primary"
                      : "text-text-dim dark:text-dark-text-dim"
                  }`}
                >
                  {l.label}
                </a>
              ))}
              <div className="mt-2 flex items-center justify-between border-t border-border px-1 pt-3 dark:border-dark-border">
                <ProfileSwitch />
                <ThemeToggle />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
