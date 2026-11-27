import { pullQuote } from "../content";

export function PullQuote() {
  return (
    <section aria-label="What a client said" className="v2-pad">
      <figure className="border-t border-ink pt-[clamp(44px,5vw,72px)] pb-[clamp(48px,5.6vw,80px)]">
        <blockquote className="max-w-[1240px] text-[length:clamp(30px,4.2vw,60px)] leading-[1.06] font-light tracking-[-.02em] text-balance italic">
          “{pullQuote.text}”
        </blockquote>
        <figcaption className="v2-label mt-7">
          {pullQuote.name}{" "}
          <span className="text-ink-soft">— {pullQuote.role}</span>
        </figcaption>
      </figure>
    </section>
  );
}
