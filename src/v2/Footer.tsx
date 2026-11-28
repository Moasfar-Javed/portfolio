import { V1_BASE } from "../lib/base-path";
import { identity } from "./content";

export function Footer() {
  return (
    // The office cat (Cat.tsx) sits in the bottom-right corner; the row stops short of it.
    <footer className="v2-pad">
      <div className="v2-label flex flex-wrap justify-between gap-x-6 gap-y-1 border-t-[3px] border-double border-ink pt-4 pb-[22px] text-ink-soft pr-[clamp(64px,5vw,80px)]">
        <span>
          © {new Date().getFullYear()} {identity.name}
        </span>
        {/* A full page load on purpose: the archived site is a separate bundle. */}
        <a href={V1_BASE} className="hover:text-spot">
          Previous edition (v1)
        </a>
      </div>
    </footer>
  );
}
