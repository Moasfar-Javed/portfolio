import { Fragment, type CSSProperties } from "react";
import { hero } from "../content";
import { Link } from "../Router";
import { HandwrittenLine } from "./HandwrittenLine";

/** Start times for the load-in sequence (v2.css: `.v2-wipe`, `.v2-snap`, `.v2-draw`, `.v2-cut`). */
const timing = {
  /** First headline word; each next word follows `wordStep` later. */
  word: 80,
  wordStep: 100,
  /**
   * "whole thing.": a block sweeps in under the line, then the words are written over it
   * by hand, first glyph `inkDelay` after the sweep starts, each next one `inkStep` later.
   */
  italic: 430,
  inkDelay: 160,
  inkStep: 90,
  dek: 1000,
  /** First ruled row; each next row follows `rowStep` later, its text `rowText` after the line. */
  row: 1050,
  rowStep: 80,
  rowText: 260,
  /**
   * The photo is taken alongside the headline: viewfinder from the first word, shutter at
   * +420ms, flash, and about 1.8s of developing. The caption cuts in once it has mostly come up.
   */
  portrait: 80,
  caption: 1700,
};

/** CSS custom properties for one animated element. */
function motion(vars: Record<string, string | number>): CSSProperties {
  const style: Record<string, string> = {};
  for (const [key, value] of Object.entries(vars)) {
    style[`--${key}`] = typeof value === "number" ? `${value}ms` : value;
  }
  return style as CSSProperties;
}

function rowMotion(index: number, rule?: string) {
  const d = timing.row + index * timing.rowStep;
  return motion({ d, cut: d + timing.rowText, ...(rule ? { rule } : {}) });
}

export function Hero() {
  const { portrait } = hero;
  const words = hero.headlineCaps.split(" ");

  return (
    <section
      id="top"
      data-analytics-section="hero"
      className="v2-pad pt-8 pb-[clamp(32px,3.4vw,48px)]"
    >
      <h1>
        <span className="v2-caps relative z-10 -ml-[.03em] block text-[length:clamp(52px,11.6vw,168px)] leading-[.86]">
          {words.map((word, index) => (
            <Fragment key={`${word}-${index}`}>
              {index > 0 ? " " : null}
              <span
                className="v2-wipe"
                style={motion({ d: timing.word + index * timing.wordStep })}
              >
                <span className="v2-wipe-in">{word}</span>
              </span>
            </Fragment>
          ))}
        </span>
        <span className="-ml-[.02em] block text-[length:clamp(60px,13vw,188px)] leading-[.9] font-normal tracking-[-.035em] text-spot italic">
          <HandwrittenLine
            text={hero.headlineItalic}
            revealStyle={motion({
              d: timing.italic,
              wipe: "var(--color-spot)",
            })}
            inkStyle={motion({
              mark: timing.italic,
              ink: timing.italic + timing.inkDelay,
              "ink-step": timing.inkStep,
            })}
          />
        </span>
      </h1>

      <div className="mt-[clamp(28px,2.8vw,40px)] flex flex-wrap items-end justify-between gap-x-16 gap-y-10">
        <div className="max-w-[560px] flex-[1_1_340px]">
          <p
            className="v2-cut text-[length:clamp(21px,1.95vw,28px)] leading-[1.22] font-light text-pretty italic"
            style={motion({ d: timing.dek })}
          >
            {hero.dek}
          </p>

          <dl className="v2-label mt-7">
            {hero.facts.map((fact, index) => (
              <div
                key={fact.label}
                className="v2-draw flex gap-4 py-3"
                style={rowMotion(
                  index,
                  index === 0 ? "var(--color-ink)" : undefined,
                )}
              >
                <dt className="v2-cut w-24 shrink-0 text-ink-soft">
                  {fact.label}
                </dt>
                <dd className="v2-cut">{fact.value}</dd>
              </div>
            ))}
          </dl>

          <div
            className="v2-draw v2-label flex flex-wrap gap-x-7"
            style={rowMotion(hero.facts.length)}
          >
            <Link to="/#contact" className="v2-cut v2-link py-[15px]">
              Start a conversation
            </Link>
            <Link to="/#work" className="v2-cut v2-link py-[15px]">
              Read the work
            </Link>
          </div>
        </div>

        {portrait ? (
          <figure className="min-w-0">
            <div
              className="v2-snap flex aspect-[7/8] w-44 max-w-full items-end justify-center bg-ink/7 md:w-80"
              style={motion({ d: timing.portrait })}
            >
              <span aria-hidden className="v2-finder" />
              <img
                src={portrait.src}
                alt={portrait.alt}
                width={517}
                height={568}
                className="v2-snap-in block h-auto w-[94%] mix-blend-multiply contrast-[1.05] grayscale night:mix-blend-normal"
              />
            </div>
            <figcaption
              className="v2-cut mt-2.5 text-sm leading-snug text-ink-soft italic"
              style={motion({ d: timing.caption })}
            >
              {portrait.caption}
            </figcaption>
          </figure>
        ) : null}
      </div>
    </section>
  );
}
