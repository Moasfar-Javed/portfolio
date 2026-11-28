import { useRef, type CSSProperties } from "react";
import { careerStart, record } from "../content";
import { useSeenOnce } from "../hooks";
import { monthsSince, periodSpan } from "../timeline";

const monthFormat = new Intl.DateTimeFormat("en-GB", {
  month: "short",
  year: "numeric",
});

/** Each bar starts growing this long after the one before, oldest first. */
const BAR_STEP = 160;

/**
 * Experience as a chart on a month scale from the first role to now. Each role is a bar
 * spanning its dates, newest at the top, so the roles step down to the left like a
 * staircase. Roles with no dates ("Ongoing") run the whole width as a hatched bar.
 */
export function Record() {
  const ref = useRef<HTMLElement>(null);
  const seen = useSeenOnce(ref);
  const now = new Date();
  const months = monthsSince(careerStart, now);
  const total = months.length;

  const rows = record.map((item) => {
    const span = periodSpan(
      item.period === "Ongoing" ? "" : item.period,
      careerStart,
      now,
    );
    const start = span.first / total;
    const end = (span.last + 1) / total;
    return { item, span, start, end, rightAnchored: start > 0.5 };
  });
  // Bars grow oldest first, whatever order the rows are listed in.
  const growOrder = [...rows]
    .sort((a, b) => a.span.first - b.span.first)
    .map((row) => row.item);

  return (
    <section
      ref={ref}
      id="record"
      data-analytics-section="record"
      className="v2-pad py-[clamp(48px,6.1vw,88px)]"
    >
      <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-4 border-t-2 border-ink pt-[18px]">
        <div>
          <p className="v2-kicker mb-3">Experience</p>
          <h2 className="-ml-[.03em] text-[length:clamp(48px,7vw,104px)] leading-[.9] font-normal">
            <span className="v2-caps">The</span>{" "}
            <em className="text-[1.12em] tracking-[-.035em]">record.</em>
          </h2>
        </div>
      </div>

      <div className="relative mt-[clamp(32px,4vw,56px)]">
        {/* Year lines behind the chart, and the oxblood "now" line at its right edge. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 max-md:hidden"
        >
          {months.map((point, index) =>
            point.month === 0 ? (
              <span
                key={`${point.year}`}
                className="absolute inset-y-0 w-px bg-hair"
                style={{ left: `${(index / total) * 100}%` }}
              />
            ) : null,
          )}
          <span className="absolute inset-y-0 right-0 w-0.5 bg-spot" />
        </div>

        {/* Axis along the top: a tick per month, year labels on January, "now" at the end. */}
        <div
          aria-hidden
          className="relative grid h-10"
          style={{ gridTemplateColumns: `repeat(${total}, minmax(0, 1fr))` }}
        >
          {months.map((point, index) => (
            <span key={`${point.year}-${point.month}`} className="relative">
              <span
                className={`absolute bottom-0 left-0 w-0.5 ${
                  point.month === 0 || index === 0 ? "h-4 bg-ink" : "h-2 bg-ink"
                }`}
              />
              {(point.month === 0 || index === 0) && index < total - 3 ? (
                <span className="v2-label absolute top-0 left-1.5 text-ink-soft">
                  {point.year}
                </span>
              ) : null}
            </span>
          ))}
          <span className="v2-label absolute top-0 right-2.5 text-spot">
            Now
          </span>
        </div>

        <ol className="relative border-b-2 border-ink">
          {rows.map(({ item, span, start, end, rightAnchored }) => {
            const order = growOrder.indexOf(item);
            const style = {
              "--start": `${start * 100}%`,
              "--rest": `${(1 - end) * 100}%`,
            } as CSSProperties;
            // Lines up the dates and description with the bar: from its start, or for bars in
            // the right half, ending at its end so the text never runs off the page.
            const anchor = rightAnchored
              ? "md:ml-auto md:mr-[var(--rest)]"
              : "md:ml-[var(--start)]";
            const throughout = item.period === "Ongoing";
            const current = !throughout && span.ongoing;
            const length = span.last - span.first + 1;
            const [from = "", to = ""] = item.period.split(/\s+[—–-]\s+/);

            return (
              <li
                key={`${item.org}-${item.title}`}
                className="border-t-2 border-ink py-[clamp(16px,2vw,28px)]"
                style={style}
              >
                <p
                  className={`v2-label mb-2 w-fit ${throughout ? "" : anchor}`}
                >
                  {throughout ? (
                    <>Throughout · {monthFormat.format(careerStart)} — now</>
                  ) : (
                    <>
                      {from} —{" "}
                      {current ? (
                        <span className="text-spot">Present</span>
                      ) : (
                        to
                      )}
                      <span className="text-ink-soft">
                        {" "}
                        · {length} {length === 1 ? "month" : "months"}
                      </span>
                    </>
                  )}
                </p>

                <div className="relative">
                  <div
                    className="grid h-[clamp(40px,4.4vw,64px)]"
                    style={{
                      gridTemplateColumns: `repeat(${total}, minmax(0, 1fr))`,
                    }}
                  >
                    <span
                      className={`origin-left transition-transform duration-700 ease-[cubic-bezier(0.77,0,0.18,1)] motion-reduce:transition-none ${
                        seen ? "scale-x-100" : "scale-x-0"
                      } ${
                        throughout
                          ? "border-2 border-ink bg-[repeating-linear-gradient(135deg,var(--color-ink)_0_2px,transparent_2px_10px)]"
                          : "bg-ink"
                      }`}
                      style={{
                        gridColumn: `${span.first + 1} / ${span.last + 2}`,
                        transitionDelay: `${order * BAR_STEP}ms`,
                      }}
                    >
                      {/* The live end of the current role, in the spot color. */}
                      {current ? (
                        <span
                          aria-hidden
                          className="float-right block h-full w-[clamp(8px,0.9vw,14px)] bg-spot"
                        />
                      ) : null}
                    </span>
                  </div>

                  {/*
                    The title sits on the bar and runs off it where the bar is short. Set in
                    the lighter color with a difference blend, it reads light on the bar and
                    dark on the page, flipping exactly at the bar's edge (in either theme).
                  */}
                  <h3
                    className={`mt-2 text-[length:clamp(20px,2.2vw,32px)] leading-tight font-normal md:absolute md:inset-y-0 md:mt-0 md:flex md:items-center md:px-3 md:whitespace-nowrap ${
                      throughout
                        ? "md:inset-x-0"
                        : rightAnchored
                          ? `md:right-[var(--rest)] ${current ? "md:mr-[clamp(8px,0.9vw,14px)]" : ""}`
                          : "md:left-[var(--start)]"
                    } ${
                      throughout
                        ? ""
                        : "md:text-paper md:mix-blend-difference md:night:text-ink"
                    }`}
                  >
                    {/* On the hatched freelance bar the label is a black band the full
                        length of the bar, with a strip of hatching showing above and below. */}
                    <span
                      className={
                        throughout
                          ? "md:block md:w-full md:bg-ink md:px-2 md:py-1 md:text-paper"
                          : ""
                      }
                    >
                      <span className="v2-caps tracking-[-.04em]">
                        {item.title}
                      </span>{" "}
                      <em>{item.org}</em>
                    </span>
                  </h3>
                </div>

                <p
                  className={`mt-3 max-w-[600px] text-base text-pretty text-ink-soft ${throughout ? "" : anchor}`}
                >
                  {item.description}
                </p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
