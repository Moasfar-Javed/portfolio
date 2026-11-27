import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";
import { navItems, siteMeta } from "../../data/site";
import { useActiveSection } from "../../hooks/useActiveSection";
import { useLenisRef } from "../../hooks/useLenisRef";
import { useTheme } from "../../hooks/useTheme";
import {
  trackEvent,
  trackNavigationClick,
  trackSectionView,
} from "../../lib/analytics";
import {
  deepLinkIntroDelay,
  setSuppressPathSync,
  shouldSuppressPathSync,
  wait,
} from "../../lib/deep-link";
import { stripV1Base, withV1Base } from "../../lib/base-path";
import { easing } from "../../lib/motion";
import { Container } from "../ui/Container";

const sectionIds = navItems.map((n) => n.id);
const mainNavItems = navItems.filter((item) => item.id !== "contact");
const contactNavItem = navItems.find((item) => item.id === "contact");

export function SiteHeader() {
  const activeId = useActiveSection(sectionIds);
  const lenisRef = useLenisRef();
  const { theme, toggleTheme } = useTheme();
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const initialPathRef = useRef(stripV1Base(window.location.pathname));

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /** Deep-link in: show the site first, then animated-scroll to the section. */
  useEffect(() => {
    // Project overlays are owned by ProjectsSection (scroll + open pane).
    if (new URLSearchParams(window.location.search).has("work")) return;

    const id = initialPathRef.current.replace(/^\/+|\/+$/g, "");
    if (!id || id === "hero" || !sectionIds.includes(id)) return;
    const el = document.getElementById(id);
    if (!el) return;

    let cancelled = false;
    setSuppressPathSync(true);

    const run = async () => {
      await wait(deepLinkIntroDelay(Boolean(reduce)));
      if (cancelled) return;
      const duration = reduce ? 0 : 1.25;
      const lenis = lenisRef.current;
      if (lenis) lenis.scrollTo(el, { offset: -76, duration });
      else el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      await wait(duration * 1000 + 80);
      if (!cancelled) setSuppressPathSync(false);
    };

    void run();
    return () => {
      cancelled = true;
      setSuppressPathSync(false);
    };
  }, [lenisRef, reduce]);

  /** Keep the URL path in sync with the section in view, so any scroll position is copy-pasteable. */
  useEffect(() => {
    if (!activeId) return;
    if (shouldSuppressPathSync()) return;
    // While a project detail or portfolio panel owns the URL, don't fight it.
    if (new URLSearchParams(window.location.search).has("work")) return;
    const pathname =
      stripV1Base(window.location.pathname).replace(/\/+$/, "") || "/";
    if (pathname === "/portfolio") return;
    const path = activeId === sectionIds[0] ? "/" : `/${activeId}`;
    const next = `${withV1Base(path)}${window.location.search}`;
    const current = `${window.location.pathname}${window.location.search}`;
    if (next !== current) window.history.replaceState(null, "", next);
  }, [activeId]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const scrollTo = useCallback(
    (href: string) => {
      if (!href.startsWith("#")) return;
      const el = document.querySelector(href);
      const lenis = lenisRef.current;
      if (el instanceof HTMLElement && lenis) {
        lenis.scrollTo(el, { offset: -76, duration: 1.1 });
      } else if (el instanceof HTMLElement) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      const path = href === "#hero" ? "/" : `/${href.slice(1)}`;
      window.history.replaceState(
        null,
        "",
        `${withV1Base(path)}${window.location.search}`,
      );
      setOpen(false);
    },
    [lenisRef],
  );

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,border-color] duration-500 ${
          scrolled
            ? "border-b border-border bg-surface-0/80 shadow-soft backdrop-blur-xl dark:bg-surface-0/75"
            : "border-b border-transparent bg-transparent"
        }`}
      >
        <Container className="flex h-16 items-center justify-between gap-4 md:h-[4.5rem] lg:grid lg:grid-cols-[1fr_auto_1fr] lg:items-center">
          <a
            href="#hero"
            className="group flex flex-col rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent lg:justify-self-start"
            onClick={(e) => {
              e.preventDefault();
              trackNavigationClick("#hero", "header_logo");
              scrollTo("#hero");
            }}
          >
            <span className="text-sm font-medium tracking-tight text-fg">
              {siteMeta.shortTitle}
            </span>
            <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-fg-subtle">
              {siteMeta.tagline}
            </span>
          </a>

          <nav
            className="col-start-2 row-start-1 hidden items-center gap-1 justify-self-center lg:flex"
            aria-label="Primary"
          >
            {mainNavItems.map((item) => (
              <HeaderNavLink
                key={item.id}
                item={item}
                active={activeId === item.id}
                reduce={reduce}
                source="header_nav"
                onNavigate={scrollTo}
              />
            ))}
          </nav>

          {/* Reserve width on <lg; real controls are in MobileHeaderToolbar (above overlay when open). */}
          <div
            className="flex w-[calc(2.5rem*2+0.5rem)] shrink-0 items-center justify-end gap-2 lg:hidden"
            aria-hidden
          />
          <div className="col-start-3 row-start-1 hidden items-center justify-self-end gap-3 lg:flex">
            {contactNavItem ? (
              <HeaderContactCta
                item={contactNavItem}
                active={activeId === contactNavItem.id}
                onNavigate={scrollTo}
              />
            ) : null}
            <ThemeToggleButton
              theme={theme}
              reduce={reduce}
              onToggle={() => {
                toggleTheme();
                trackEvent("theme_toggle", {
                  next_theme: theme === "dark" ? "light" : "dark",
                });
              }}
            />
          </div>
        </Container>
      </header>

      <div
        className={`fixed right-0 top-0 flex h-16 items-center gap-2 pr-5 sm:pr-6 md:h-[4.5rem] lg:hidden ${
          open ? "z-[60]" : "z-50"
        }`}
      >
        <ThemeToggleButton
          theme={theme}
          reduce={reduce}
          onToggle={() => {
            toggleTheme();
            trackEvent("theme_toggle", {
              next_theme: theme === "dark" ? "light" : "dark",
            });
          }}
        />
        <MobileMenuButton open={open} setOpen={setOpen} />
      </div>

      <AnimatePresence>
        {open ? (
          <motion.div
            id="mobile-nav"
            className="fixed inset-0 z-[55] lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <button
              type="button"
              className="absolute inset-0 bg-surface-0/70 backdrop-blur-md dark:bg-black/60"
              aria-label="Close menu overlay"
              onClick={() => {
                setOpen(false);
                trackEvent("mobile_menu_toggle", { is_open: false, source: "overlay" });
              }}
            />
            <motion.nav
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 34 }}
              className="absolute right-0 top-0 flex h-full w-[min(100%,20rem)] flex-col border-l border-border bg-surface-1 px-6 pb-10 pt-24 shadow-soft"
              aria-label="Mobile primary"
            >
              <ul className="flex flex-1 flex-col gap-1">
                {mainNavItems.map((item, i) => (
                  <motion.li
                    key={item.id}
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.04 * i, ease: easing }}
                  >
                    <a
                      href={item.href}
                      className={`block rounded-xl px-4 py-3 text-base ${
                        activeId === item.id
                          ? "bg-surface-2 text-fg"
                          : "text-fg-muted hover:bg-surface-2/70 hover:text-fg"
                      }`}
                      onClick={(e) => {
                        e.preventDefault();
                        trackNavigationClick(item.href, "mobile_nav");
                        trackSectionView(item.id);
                        scrollTo(item.href);
                      }}
                    >
                      {item.label}
                    </a>
                  </motion.li>
                ))}
              </ul>
              {contactNavItem ? (
                <motion.div
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.04 * mainNavItems.length, ease: easing }}
                  className="mt-6 border-t border-border pt-6"
                >
                  <HeaderContactCta
                    item={contactNavItem}
                    active={activeId === contactNavItem.id}
                    onNavigate={scrollTo}
                    className="w-full justify-center px-5 py-3 text-base"
                  />
                </motion.div>
              ) : null}
            </motion.nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}

function HeaderContactCta({
  item,
  active,
  onNavigate,
  className = "",
}: {
  item: (typeof navItems)[number];
  active: boolean;
  onNavigate: (href: string) => void;
  className?: string;
}) {
  return (
    <a
      href={item.href}
      className={`inline-flex items-center justify-center rounded-full bg-fg px-4 py-2 text-sm font-medium text-surface-0 shadow-soft transition-[background-color,box-shadow] duration-300 hover:bg-fg/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
        active ? "ring-2 ring-accent/40 ring-offset-2 ring-offset-surface-0" : ""
      } ${className}`.trim()}
      onClick={(e) => {
        e.preventDefault();
        trackNavigationClick(item.href, "header_contact");
        onNavigate(item.href);
      }}
    >
      {item.label}
    </a>
  );
}

function HeaderNavLink({
  item,
  active,
  reduce,
  source,
  onNavigate,
}: {
  item: (typeof navItems)[number];
  active: boolean;
  reduce: boolean | null;
  source: string;
  onNavigate: (href: string) => void;
}) {
  return (
    <a
      href={item.href}
      className={`relative rounded-full px-3 py-1.5 text-sm transition-colors ${
        active ? "text-fg" : "text-fg-muted hover:text-fg"
      }`}
      onClick={(e) => {
        e.preventDefault();
        trackNavigationClick(item.href, source);
        onNavigate(item.href);
      }}
    >
      {active && !reduce ? (
        <motion.span
          layoutId="nav-pill"
          className="absolute inset-0 -z-10 rounded-full border border-border-strong bg-surface-1 shadow-soft"
          transition={{
            type: "spring",
            stiffness: 380,
            damping: 32,
          }}
        />
      ) : active ? (
        <span className="absolute inset-0 -z-10 rounded-full border border-border-strong bg-surface-1 shadow-soft" />
      ) : null}
      <span className="relative z-10">{item.label}</span>
    </a>
  );
}

function ThemeToggleButton({
  theme,
  reduce,
  onToggle,
}: {
  theme: "light" | "dark";
  reduce: boolean | null;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-border-strong bg-surface-1 text-fg shadow-soft transition-colors hover:border-accent/35 hover:bg-surface-2"
      aria-label={
        theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
      }
    >
      <ThemeToggleGlyph theme={theme} reduceMotion={Boolean(reduce)} />
    </button>
  );
}

function MobileMenuButton({
  open,
  setOpen,
}: {
  open: boolean;
  setOpen: Dispatch<SetStateAction<boolean>>;
}) {
  return (
    <button
      type="button"
      className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border-strong bg-surface-1 text-fg shadow-soft transition-colors hover:border-accent/35 hover:bg-surface-2"
      aria-expanded={open}
      aria-controls="mobile-nav"
      onClick={() =>
        setOpen((v) => {
          const next = !v;
          trackEvent("mobile_menu_toggle", { is_open: next });
          return next;
        })
      }
      aria-label={open ? "Close menu" : "Open menu"}
    >
      <span className="sr-only">Menu</span>
      <div className="flex w-5 flex-col gap-1">
        <motion.span
          animate={{
            rotate: open ? 45 : 0,
            y: open ? 6 : 0,
          }}
          className="h-0.5 w-full origin-center rounded-full bg-fg"
          transition={{ duration: 0.25, ease: easing }}
        />
        <motion.span
          animate={{ opacity: open ? 0 : 1 }}
          className="h-0.5 w-full rounded-full bg-fg"
          transition={{ duration: 0.2 }}
        />
        <motion.span
          animate={{
            rotate: open ? -45 : 0,
            y: open ? -6 : 0,
          }}
          className="h-0.5 w-full origin-center rounded-full bg-fg"
          transition={{ duration: 0.25, ease: easing }}
        />
      </div>
    </button>
  );
}

/** Shown in header: sun when dark (switch to light), moon when light (switch to dark). */
function ThemeToggleGlyph({
  theme,
  reduceMotion,
}: {
  theme: "light" | "dark";
  reduceMotion: boolean;
}) {
  const t = reduceMotion ? { duration: 0 } : { duration: 0.32, ease: easing };

  /* Match mobile menu: w-5 column + h-0.5 (2px) bars → stroke ≈ 2.35 in 24px viewBox at 20px size */
  const sw = 2.35;

  return (
    <span className="relative flex h-5 w-5 items-center justify-center">
      <AnimatePresence mode="wait" initial={false}>
        {theme === "dark" ? (
          <motion.span
            key="to-light"
            aria-hidden
            className="absolute inset-0 flex items-center justify-center"
            initial={
              reduceMotion ? false : { opacity: 0, scale: 0.45, rotate: -100 }
            }
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={
              reduceMotion ? undefined : { opacity: 0, scale: 0.55, rotate: 80 }
            }
            transition={t}
          >
            <svg
              className="h-full w-full"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={sw}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="3.65" />
              <path d="M12 2v1.65M12 20.35V22M4.22 4.22l1.24 1.24M18.54 18.54l1.24 1.24M2 12h1.65M20.35 12H22M4.22 19.78l1.24-1.24M18.54 5.46l1.24-1.24" />
            </svg>
          </motion.span>
        ) : (
          <motion.span
            key="to-dark"
            aria-hidden
            className="absolute inset-0 flex items-center justify-center"
            initial={
              reduceMotion ? false : { opacity: 0, scale: 0.45, rotate: 100 }
            }
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={
              reduceMotion
                ? undefined
                : { opacity: 0, scale: 0.55, rotate: -80 }
            }
            transition={t}
          >
            <svg
              className="h-full w-full"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={sw}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              <circle
                cx="17.25"
                cy="7.35"
                r="0.72"
                fill="currentColor"
                stroke="none"
              />
              <circle
                cx="19.35"
                cy="10.15"
                r="0.55"
                fill="currentColor"
                stroke="none"
              />
            </svg>
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}
