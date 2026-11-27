import { V1_BASE } from "../lib/base-path";
import { identity } from "./content";
import { Link } from "./Router";

export function Footer() {
  return (
    <footer className="v2-pad">
      <div className="v2-label flex flex-wrap justify-between gap-x-6 gap-y-1 border-t-[3px] border-double border-ink pt-4 pb-[22px] text-ink-soft">
        <span>
          © {new Date().getFullYear()} {identity.name}
        </span>
        <span>Set in Helvetica &amp; Newsreader</span>
        {/* A full page load on purpose: the archived site is a separate bundle. */}
        <a href={V1_BASE} className="hover:text-spot">
          Previous edition (v1)
        </a>
        <Link to="/" className="hover:text-spot">
          Back to the top
        </Link>
      </div>
    </footer>
  );
}
