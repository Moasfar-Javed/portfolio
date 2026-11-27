import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type AnchorHTMLAttributes,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import {
  parseLocation,
  RouterContext,
  routeUrl,
  useRouter,
  type Route,
  type RouterValue,
} from "./router-context";

function scrollToRoute(route: Route, behavior: ScrollBehavior) {
  const target =
    route.name === "home" && route.section && route.section !== "top"
      ? document.getElementById(route.section)
      : null;
  if (target) target.scrollIntoView({ behavior, block: "start" });
  else window.scrollTo({ top: 0, behavior });
}

export function RouterProvider({ children }: { children: ReactNode }) {
  const [route, setRoute] = useState<Route>(() => parseLocation(window.location));

  useEffect(() => {
    // First load: rewrite old-scheme URLs to the current one, then honour a section deep link.
    const initial = parseLocation(window.location);
    const canonical = routeUrl(initial);
    const current = `${window.location.pathname}${window.location.hash}`;
    if (canonical !== current || window.location.search.includes("work=")) {
      window.history.replaceState(null, "", canonical);
    }
    // Jump rather than glide: the page has only just appeared, there is nothing to animate from.
    if (initial.name === "home" && initial.section) {
      scrollToRoute(initial, "instant");
    }

    // Back/Forward: render synchronously so the browser can restore the scroll position.
    const onPopState = () => {
      flushSync(() => setRoute(parseLocation(window.location)));
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const navigate = useCallback((to: string) => {
    const url = new URL(to, window.location.origin);
    const next = parseLocation(url);
    const samePage =
      url.pathname === window.location.pathname && next.name === "home";
    window.history.pushState(null, "", `${url.pathname}${url.search}${url.hash}`);
    flushSync(() => setRoute(next));
    // Moving within the home page glides; changing pages starts at the top.
    scrollToRoute(next, samePage ? "smooth" : "instant");
  }, []);

  const value = useMemo<RouterValue>(() => ({ route, navigate }), [route, navigate]);

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  /** In-site URL, e.g. `/work/albi` or `/#contact`. */
  to: string;
};

/** An anchor that navigates client-side but still works with new-tab and copy-link. */
export function Link({ to, onClick, children, ...rest }: LinkProps) {
  const { navigate } = useRouter();
  return (
    <a
      {...rest}
      href={to}
      onClick={(event) => {
        onClick?.(event);
        if (
          event.defaultPrevented ||
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey
        ) {
          return;
        }
        event.preventDefault();
        navigate(to);
      }}
    >
      {children}
    </a>
  );
}
