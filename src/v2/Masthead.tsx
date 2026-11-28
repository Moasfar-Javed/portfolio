import { useEffect, useRef } from "react";
import { homeSectionIds, identity, sections } from "./content";
import { useSectionInView } from "./hooks";
import { useTheme } from "./theme";
import { Link } from "./Router";
import { useRouter } from "./router-context";

/** Contact gets its own button at the right of the bar, so it leaves the nav cells. */
const navSections = sections.filter((section) => section.id !== "contact");

const themeLabels = { system: "Auto", light: "Light", dark: "Dark" } as const;

/** Cycles System → Light → Dark. The glyph shows the choice: half, empty or full moon. */
function ThemeToggle() {
  const { preference, cycle } = useTheme();
  return (
    <button
      type="button"
      onClick={cycle}
      aria-label={`Theme: ${themeLabels[preference]}. Change theme`}
      title="Change theme"
      className="flex items-center gap-2 border-l border-ink px-4 hover:bg-ink hover:text-paper"
    >
      <span aria-hidden className="text-[15px] leading-none">
        {preference === "system" ? "◐" : preference === "light" ? "○" : "●"}
      </span>
      <span className="max-sm:hidden">{themeLabels[preference]}</span>
    </button>
  );
}

/** A rule under the bar that draws itself across as the page is read. */
function ScrollProgress() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress =
        max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      bar.style.setProperty("--v2-progress", progress.toFixed(4));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <div
      ref={barRef}
      aria-hidden
      className="absolute top-full left-0 h-1 w-full origin-left [transform:scaleX(var(--v2-progress,0))] bg-spot max-md:hidden"
    />
  );
}

export function Masthead() {
  const { route } = useRouter();
  const inView = useSectionInView(homeSectionIds, route.name === "home");
  // On a case study the reader is, in effect, still inside Work.
  const active = route.name === "work" ? "work" : inView;

  return (
    <>
      <header className="relative z-40 border-b-2 border-ink bg-paper md:sticky md:top-0">
        <div className="v2-label flex flex-wrap items-stretch">
          <Link
            to="/"
            className="v2-caps flex items-center py-3 pr-5 md:border-r md:border-ink pl-[clamp(16px,2.8vw,40px)] text-[17px] leading-none tracking-[-.04em] hover:bg-ink hover:text-paper"
          >
            {identity.name}
          </Link>

          <nav
            aria-label="Sections"
            className="order-last flex basis-full border-t border-ink md:order-none md:basis-auto md:border-t-0"
          >
            {navSections.map((section) => {
              const current = active === section.id;
              return (
                <Link
                  key={section.id}
                  to={`/#${section.id}`}
                  aria-current={current ? "true" : undefined}
                  className={`flex flex-1 items-center justify-center border-r border-ink px-1 py-[15px] last:border-r-0 md:flex-none md:px-5 md:last:border-r ${
                    current
                      ? "bg-ink text-paper"
                      : "hover:bg-spot hover:text-paper"
                  }`}
                >
                  {section.label}
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto flex">
            <ThemeToggle />
            <Link
              to="/#contact"
              aria-current={active === "contact" ? "true" : undefined}
              className={`group flex items-center gap-3 border-l border-ink pr-[clamp(16px,2.8vw,40px)] pl-6 text-paper ${
                active === "contact" ? "bg-spot" : "bg-ink hover:bg-spot"
              }`}
            >
              Contact
              <span
                aria-hidden
                className="transition-transform duration-150 group-hover:translate-x-1"
              >
                →
              </span>
            </Link>
          </div>
        </div>
        <ScrollProgress />
      </header>
    </>
  );
}
