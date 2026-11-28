import { Fragment, useRef, type CSSProperties } from "react";
import { intro, type StatementTone } from "../content";
import { useSeenOnce } from "../hooks";

const toneClass: Record<StatementTone, string> = {
  caps: "v2-caps text-[0.92em] tracking-[-0.045em]",
  italic: "italic",
  mark: "v2-hl italic",
  plain: "",
};

/** Copies of the run laid end to end. Must match the `-50%` in `v2-marquee` (v2.css). */
const COPIES = 2;

/** A strip of tape running sideways forever, items alternating heavy caps and italic serif. */
function Banner({
  items,
  className,
  style,
}: {
  items: string[];
  className: string;
  style: CSSProperties;
}) {
  // Repeat short lists so one copy is always wider than the screen.
  const run = items.length < 8 ? [...items, ...items] : items;
  return (
    <div
      aria-hidden
      className={`v2-banner w-[calc(100%+80px)] -ml-10 overflow-hidden border-y-2 border-ink py-[clamp(10px,1.4vw,18px)] ${className}`}
      style={style}
    >
      <div className="v2-marquee flex w-max">
        {Array.from({ length: COPIES }, (_, copy) => (
          <ul key={copy} className="flex shrink-0 items-center">
            {run.map((item, index) => (
              <li
                key={`${item}-${index}`}
                className="flex items-center whitespace-nowrap"
              >
                <span
                  className={`px-[clamp(14px,1.8vw,28px)] text-[length:clamp(30px,4.4vw,64px)] leading-none ${
                    index % 2 === 0
                      ? "v2-caps tracking-[-0.045em]"
                      : "font-light italic tracking-[-0.02em]"
                  }`}
                >
                  {item}
                </span>
                <span className="size-[clamp(8px,0.9vw,14px)] shrink-0 bg-current" />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

export function Intro() {
  const ref = useRef<HTMLElement>(null);
  const seen = useSeenOnce(ref);

  return (
    <section
      ref={ref}
      id="about"
      data-analytics-section="about"
      data-seen={seen}
      className="v2-pad pt-[clamp(56px,7vw,104px)] pb-[clamp(40px,5vw,72px)]"
    >
      <p className="v2-kicker mb-6">{intro.kicker}</p>

      <p className="max-w-[1240px] text-[length:clamp(30px,4.3vw,64px)] leading-[1.08] font-light tracking-[-0.02em] text-pretty">
        {intro.statement.map((part, index) => (
          <Fragment key={index}>
            {index > 0 ? " " : null}
            <span className={toneClass[part.tone]}>{part.text}</span>
          </Fragment>
        ))}
      </p>

      <ol className="mt-[clamp(48px,6vw,88px)] grid gap-x-16 gap-y-6 md:grid-cols-2">
        {intro.notes.map((note, index) => (
          <li key={note} className="flex gap-4">
            <span className="v2-label w-6 shrink-0 pt-1 text-spot">
              {String(index + 1).padStart(2, "0")}
            </span>
            <p className="text-[17px] leading-[1.55] text-pretty text-ink-soft">
              {note}
            </p>
          </li>
        ))}
      </ol>

      {/* Full-bleed: undo the section's side padding so the tape runs edge to edge. */}
      <div className="relative -mx-[clamp(16px,2.8vw,40px)] mt-[clamp(56px,7vw,104px)] pb-6">
        <h2 className="sr-only">What I bring</h2>
        <p className="sr-only">{intro.banners.flat().join(", ")}</p>
        <Banner
          items={intro.banners[0] ?? []}
          className="bg-ink text-paper -rotate-[1.6deg]"
          style={{ "--speed": "46s" } as CSSProperties}
        />
        <Banner
          items={intro.banners[1] ?? []}
          className="relative z-10 -mt-3 bg-spot text-paper rotate-[1.2deg]"
          style={
            { "--speed": "38s", "--direction": "reverse" } as CSSProperties
          }
        />
        <Banner
          items={intro.banners[2] ?? []}
          className="-mt-2 bg-paper text-ink -rotate-[0.8deg]"
          style={{ "--speed": "52s" } as CSSProperties}
        />
      </div>
    </section>
  );
}
