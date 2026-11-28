import { useRef, type CSSProperties } from "react";
import { pullQuote } from "../content";
import { useSeenOnce } from "../hooks";

/** Each word cuts in this long after the one before, once the band is in view. */
const WORD_STEP = 45;

/** The quote as words, each flagged when it belongs to the emphasised phrase. */
function quoteWords() {
  const { text, emphasis } = pullQuote;
  const at = emphasis ? text.indexOf(emphasis) : -1;
  const parts =
    at < 0
      ? [{ text, strong: false }]
      : [
          { text: text.slice(0, at), strong: false },
          { text: emphasis, strong: true },
          { text: text.slice(at + emphasis.length), strong: false },
        ];
  return parts.flatMap((part) =>
    part.text
      .split(/\s+/)
      .filter(Boolean)
      .map((word) => ({ word, strong: part.strong })),
  );
}

export function PullQuote() {
  const ref = useRef<HTMLElement>(null);
  const seen = useSeenOnce(ref);
  const words = quoteWords();
  // Plain words stay separate so they cut in one by one; the emphasised phrase is one piece.
  const groups: { text: string; strong: boolean; at: number }[] = [];
  words.forEach(({ word, strong }, at) => {
    const last = groups[groups.length - 1];
    if (strong && last?.strong) last.text += ` ${word}`;
    else groups.push({ text: word, strong, at });
  });

  return (
    <section
      ref={ref}
      aria-label="What a client said"
      data-seen={seen}
      className="relative overflow-hidden border-y-2 border-ink bg-spot text-paper"
    >
      <span
        aria-hidden
        className="pointer-events-none absolute -top-[0.12em] left-[clamp(4px,1vw,16px)] font-news text-[length:clamp(260px,34vw,520px)] leading-none text-ink select-none"
      >
        “
      </span>

      <figure className="v2-pad relative pt-[clamp(120px,15vw,220px)] pb-[clamp(48px,6vw,88px)]">
        <blockquote className="max-w-[1320px] text-[length:clamp(34px,5.2vw,80px)] leading-[1.02] font-light tracking-[-.02em] text-balance italic">
          <span className="sr-only">{pullQuote.text}</span>
          <span aria-hidden>
            {groups.map((group, index) => {
              const delay = `${group.at * WORD_STEP}ms`;
              return (
                <span key={index}>
                  {index > 0 ? " " : null}
                  {group.strong ? (
                    // The emphasised phrase gets the hero's highlight: a black block
                    // sweeps in and the words appear on it in paper.
                    <span
                      className="v2-hl v2-caps text-[0.9em] tracking-[-0.045em] not-italic"
                      style={
                        {
                          "--hl-bg": "var(--color-ink)",
                          "--hl-before": "transparent",
                          "--hl-delay": delay,
                        } as CSSProperties
                      }
                    >
                      {group.text}
                    </span>
                  ) : (
                    <span
                      className={seen ? "v2-cut" : "opacity-0"}
                      style={{ "--d": delay } as CSSProperties}
                    >
                      {group.text}
                    </span>
                  )}
                </span>
              );
            })}
          </span>
        </blockquote>
        <figcaption className="v2-label mt-[clamp(28px,3vw,44px)] inline-flex border-2 border-paper">
          <span className="bg-paper px-3 py-2 text-spot">{pullQuote.name}</span>
          <span className="px-3 py-2">{pullQuote.role}</span>
        </figcaption>
      </figure>
    </section>
  );
}
