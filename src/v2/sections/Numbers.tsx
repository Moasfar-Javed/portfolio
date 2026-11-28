import { useEffect, useRef, useState, type CSSProperties } from "react";
import { careerStart, metrics } from "../content";
import { useSeenOnce } from "../hooks";
import { monthsSince } from "../timeline";

const monthFormat = new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric" });

const dayCount = new Intl.NumberFormat("en-GB");
const DAY_MS = 24 * 60 * 60 * 1000;

/** Whole days from `start` to `now`, counted by calendar date (daylight saving can't skew it). */
function daysSince(start: Date, now: Date) {
  const from = Date.UTC(start.getFullYear(), start.getMonth(), start.getDate());
  const to = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.max(0, Math.round((to - from) / DAY_MS));
}

/** "Building since": the start year set huge, then a ruler with a tick for every month since. */
function SinceRuler({ seen }: { seen: boolean }) {
  const now = new Date();
  const months = monthsSince(careerStart, now);
  const lastIndex = months.length - 1;

  return (
    <div className="pt-5 pb-14">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
        <p className="v2-caps -ml-[.04em] text-[length:clamp(88px,15vw,224px)] leading-[.8]">
          {careerStart.getFullYear()}
        </p>
        <p className="v2-label pb-2 text-ink-soft">
          Building since · {dayCount.format(daysSince(careerStart, now))} days and counting
        </p>
      </div>

      <div
        aria-hidden
        className="relative mt-6 flex h-12 items-start border-t-2 border-ink"
      >
        {months.map((point, i) => {
          const january = point.month === 0;
          const first = i === 0;
          const current = i === lastIndex;
          return (
            <span
              key={`${point.year}-${point.month}`}
              className={`relative flex-1 ${seen ? "v2-cut" : "opacity-0"}`}
              style={{ "--d": `${i * 16}ms` } as CSSProperties}
            >
              <span
                className={`absolute top-0 left-0 w-0.5 ${
                  current ? "h-11 bg-spot" : january ? "h-7 bg-ink" : "h-2.5 bg-ink"
                }`}
              />
              {(january || first) && !current ? (
                <span
                  className={`v2-label absolute top-8 left-1.5 text-ink-soft ${
                    first ? "" : "max-md:hidden"
                  }`}
                >
                  {point.year}
                </span>
              ) : null}
              {current ? (
                <span className="v2-label absolute top-8 right-full mr-1.5 whitespace-nowrap text-spot">
                  Now · {monthFormat.format(now)}
                </span>
              ) : null}
            </span>
          );
        })}
      </div>
    </div>
  );
}

const STEP = 10;
const STEP_MS = 90;

/** "Job success rate" as a loading bar that runs all the way to full, in hard steps. */
function SuccessBar({ seen, value }: { seen: boolean; value: number }) {
  // Visitors who see it before it animates (or with reduced motion) get the full bar at once.
  const [count, setCount] = useState(() => (seen ? value : 0));

  useEffect(() => {
    if (!seen || count >= value) return;
    const id = window.setTimeout(
      () => setCount((c) => Math.min(value, c + STEP)),
      STEP_MS,
    );
    return () => window.clearTimeout(id);
  }, [seen, count, value]);

  const label = (
    <div className="flex h-full items-end justify-between gap-6 px-[clamp(14px,2vw,28px)] pb-[clamp(12px,1.6vw,22px)]">
      <span className="v2-label pb-1">Job success rate</span>
      <span className="v2-caps -mr-[.02em] text-right text-[length:clamp(72px,11vw,168px)] leading-[.78] tabular-nums">
        {count}%
      </span>
    </div>
  );

  return (
    <div className="pb-[clamp(40px,5vw,64px)]">
      <div
        role="meter"
        aria-label="Job success rate"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
        className="relative h-[clamp(120px,15vw,212px)] border-2 border-ink"
      >
        {label}
        {/* The same row again in paper on spot, clipped to the filled part of the bar. */}
        <div
          aria-hidden
          className="absolute inset-0 bg-spot text-paper"
          style={{ clipPath: `inset(0 ${100 - count}% 0 0)` }}
        >
          {label}
        </div>
      </div>
      <div aria-hidden className="v2-label mt-2 flex justify-between text-ink-soft">
        <span>0</span>
        <span>50</span>
        <span>100</span>
      </div>
    </div>
  );
}

export function Numbers() {
  const ref = useRef<HTMLElement>(null);
  const seen = useSeenOnce(ref);
  const success = metrics.find((metric) => /success/i.test(metric.label));
  const successValue = success ? Number.parseInt(success.value, 10) : NaN;

  return (
    <section ref={ref} aria-label="Track record" className="v2-pad">
      <div className="border-t-2 border-ink">
        <SinceRuler seen={seen} />
        {Number.isFinite(successValue) ? (
          <SuccessBar seen={seen} value={successValue} />
        ) : null}
      </div>
    </section>
  );
}
