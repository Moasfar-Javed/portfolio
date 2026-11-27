import { createContext, useContext } from "react";
import { findProject, legacySectionAliases } from "./content";

export type Route =
  | { name: "home"; section: string | null }
  | { name: "work"; slug: string };

type LocationParts = Pick<Location, "pathname" | "search" | "hash">;

/**
 * `/work/<slug>` is a case study; everything else is the home page, optionally
 * scrolled to a section. Old links keep working: `?work=<slug>` opens the case
 * study and `/about`, `/projects`, `/portfolio`… land on the matching section.
 */
export function parseLocation(location: LocationParts): Route {
  const segments = location.pathname.split("/").filter(Boolean);
  const legacySlug = new URLSearchParams(location.search).get("work");
  const slug = segments[0] === "work" && segments[1] ? segments[1] : legacySlug;
  if (slug && findProject(slug)) return { name: "work", slug };

  const hash = location.hash.replace(/^#/, "");
  const alias = segments[0] ? legacySectionAliases[segments[0]] : undefined;
  return { name: "home", section: hash || alias || null };
}

/** The address a route should show in the URL bar. */
export function routeUrl(route: Route) {
  if (route.name === "work") return `/work/${route.slug}`;
  return route.section && route.section !== "top" ? `/#${route.section}` : "/";
}

export type RouterValue = {
  route: Route;
  /** Client-side navigation to an in-site URL such as `/work/albi` or `/#contact`. */
  navigate: (to: string) => void;
};

export const RouterContext = createContext<RouterValue | null>(null);

export function useRouter() {
  const value = useContext(RouterContext);
  if (!value) throw new Error("useRouter must be used inside <RouterProvider>");
  return value;
}
