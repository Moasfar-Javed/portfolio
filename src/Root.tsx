import { lazy, Suspense } from "react";
import { isV1Path } from "./lib/base-path";
import V2App from "./v2/V2App.tsx";

// The archived site (three.js, framer-motion, lenis) only loads when someone asks for /v1.
const V1App = lazy(() => import("./App.tsx"));

/** Picks the site for this page load: the archive under /v1, the current site everywhere else. */
export default function Root() {
  if (isV1Path(window.location.pathname)) {
    return (
      <Suspense fallback={null}>
        <V1App />
      </Suspense>
    );
  }
  return <V2App />;
}
