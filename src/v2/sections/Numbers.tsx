import { metrics } from "../content";

/** Hairline rules between cells: every cell but the first on desktop, right column on mobile. */
function cellBorders(index: number) {
  const classes = [];
  if (index % 2 === 1) classes.push("border-l border-hair pl-6");
  else if (index > 0) classes.push("md:border-l md:border-hair md:pl-6");
  if (index >= 2) classes.push("max-md:border-t max-md:border-hair");
  return classes.join(" ");
}

export function Numbers() {
  const last = metrics.length - 1;

  return (
    <section aria-label="By the numbers" className="v2-pad">
      <dl className="grid grid-cols-2 border-y border-ink md:grid-cols-4">
        {metrics.map((metric, index) => (
          <div
            key={metric.label}
            className={`flex flex-col-reverse justify-end pt-[22px] pr-6 pb-5 ${cellBorders(index)}`}
          >
            <dt className="v2-label mt-2 text-ink-soft">{metric.label}</dt>
            <dd
              className={`text-[length:clamp(48px,5vw,72px)] leading-none tracking-[-.03em] ${
                index === last ? "text-spot italic" : ""
              }`}
            >
              {metric.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
