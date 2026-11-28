import { useEffect, type MouseEvent } from "react";
import {
  initAnalytics,
  trackEvent,
  trackExternalLinkClick,
  trackPageView,
  trackSectionView,
} from "../lib/analytics";
import { CaseStudy } from "./CaseStudy";
import { Cat } from "./Cat";
import { findProject, identity } from "./content";
import { Footer } from "./Footer";
import { Home } from "./Home";
import { Masthead } from "./Masthead";
import { RouterProvider } from "./Router";
import { useRouter } from "./router-context";

/** Report outbound and mailto clicks without wiring every link by hand. */
function trackLinkClick(event: MouseEvent<HTMLDivElement>) {
  if (!(event.target instanceof Element)) return;
  const anchor = event.target.closest("a[href]");
  if (!(anchor instanceof HTMLAnchorElement)) return;
  const external =
    anchor.protocol === "mailto:" || anchor.origin !== window.location.origin;
  if (!external) return;
  trackExternalLinkClick(anchor.textContent?.trim() ?? "", anchor.href, "v2");
}

function Shell() {
  const { route } = useRouter();
  const project = route.name === "work" ? findProject(route.slug) : null;
  const pageKey = project ? project.slug : "home";

  useEffect(() => {
    document.title = project
      ? `${project.name} — ${identity.name}`
      : identity.title;
    void initAnalytics().then(() => {
      trackPageView(`${window.location.pathname}${window.location.search}`);
      if (project) {
        trackEvent("project_detail_open", {
          project_slug: project.slug,
          project_name: project.name,
        });
      }
    });
  }, [project]);

  // First time each home section crosses the middle of the viewport.
  useEffect(() => {
    if (pageKey !== "home") return;
    const nodes = document.querySelectorAll<HTMLElement>(
      "[data-analytics-section]",
    );
    if (!nodes.length) return;
    const seen = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const id = entry.target.getAttribute("data-analytics-section");
          if (!id || seen.has(id)) continue;
          seen.add(id);
          trackSectionView(id);
        }
      },
      { rootMargin: "-40% 0px -40% 0px" },
    );
    for (const node of nodes) observer.observe(node);
    return () => observer.disconnect();
  }, [pageKey]);

  return (
    <div
      className="min-h-screen overflow-x-clip bg-paper font-news text-lg leading-normal text-ink antialiased"
      onClick={trackLinkClick}
    >
      <a href="#main" className="v2-label v2-skip">
        Skip to content
      </a>
      <Masthead />
      <main id="main">
        {project ? (
          <CaseStudy key={project.slug} project={project} />
        ) : (
          <Home />
        )}
      </main>
      <Footer />
      <Cat />
    </div>
  );
}

/** The current site. The archived one is `src/App.tsx`, served under /v1. */
export default function V2App() {
  return (
    <RouterProvider>
      <Shell />
    </RouterProvider>
  );
}
