import type { CSSProperties } from "react";
import { heroGlyphs } from "../hero-glyphs";

/**
 * Room around the glyphs for the highlight block, in em: flush with the tops of the
 * ascenders, a little wider than the word, and clear of the descender on the "g".
 */
const pad = { left: 0.03, right: 0.05, top: 0.005, bottom: 0.04 };

/** Sets the italic line a touch left of the caps above it, so the "w" overhangs the "I". */
const shiftLeft = -0.025;

/**
 * Pulls the block up so its top edge meets the caps line's baseline. The caps line sits
 * above it (`relative z-10` in Hero.tsx), so a hair of overlap never hides a letter.
 */
const tuckUnderCaps = -0.054;

type Props = {
  text: string;
  /** Timing for the plain wipe reveal used when no outlines match `text` (`--d`, `--wipe`). */
  revealStyle: CSSProperties;
  /** Inline style carrying `--mark` (highlight sweep) and `--ink` (first glyph written). */
  inkStyle: CSSProperties;
};

/**
 * The italic headline line drawn from its real outlines, so it can be written by hand:
 * a spot-colored block sweeps in, then the words are traced over it in paper, glyph by
 * glyph, and inked in.
 */
export function HandwrittenLine({ text, revealStyle, inkStyle }: Props) {
  // Outlines are generated for one exact string (scripts/hero-glyphs.mjs). Until they are
  // regenerated for new copy, show the text plainly with just the first reveal.
  if (heroGlyphs.text !== text) {
    return (
      <span className="v2-wipe" style={revealStyle}>
        <span className="v2-wipe-in">{text}</span>
      </span>
    );
  }

  const em = heroGlyphs.unitsPerEm;
  const x0 = heroGlyphs.bbox.xMin - pad.left * em;
  const x1 = heroGlyphs.bbox.xMax + pad.right * em;
  const y0 = heroGlyphs.bbox.top - pad.top * em;
  const y1 = heroGlyphs.bbox.bottom + pad.bottom * em;
  const width = x1 - x0;
  const height = y1 - y0;

  return (
    <>
      <span className="sr-only">{text}</span>
      <span
        aria-hidden
        className="block w-fit"
        style={{
          marginLeft: `${x0 / em + shiftLeft}em`,
          marginTop: `${tuckUnderCaps}em`,
        }}
      >
        <svg
          viewBox={`${x0} ${y0} ${width} ${height}`}
          className="block overflow-visible"
          style={{ ...inkStyle, width: `${width / em}em`, height: `${height / em}em` }}
        >
          <rect
            className="v2-mark fill-spot"
            x={x0}
            y={y0}
            width={width}
            height={height}
          />
          <g className="v2-ink">
            {heroGlyphs.glyphs.map((d, i) => (
              <path
                key={i}
                d={d}
                pathLength={1}
                style={{ "--i": i } as CSSProperties}
              />
            ))}
          </g>
        </svg>
      </span>
    </>
  );
}
