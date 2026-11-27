/**
 * The archived v1 site is served under this prefix; the current site owns "/".
 * v1 keeps its own URL scheme (`/about`, `/portfolio`, `?work=slug`) below it.
 */
export const V1_BASE = "/v1";

export function isV1Path(pathname: string) {
  return pathname === V1_BASE || pathname.startsWith(`${V1_BASE}/`);
}

/** `/v1/projects` → `/projects`, `/v1` → `/`. Paths outside v1 pass through. */
export function stripV1Base(pathname: string) {
  if (!isV1Path(pathname)) return pathname;
  return pathname.slice(V1_BASE.length) || "/";
}

/** `/projects` → `/v1/projects`, `/` → `/v1`. */
export function withV1Base(path: string) {
  return path === "/" ? V1_BASE : `${V1_BASE}${path}`;
}
