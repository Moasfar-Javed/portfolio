import { record } from "../content";

export function Record() {
  return (
    <section id="record" data-analytics-section="record" className="v2-pad">
      <div className="flex flex-wrap gap-x-16 gap-y-8 border-t border-ink py-[clamp(48px,6.1vw,88px)]">
        <div className="max-w-[400px] flex-[1_1_300px]">
          <p className="v2-kicker mb-3.5">Experience</p>
          <h2 className="-ml-[.02em] text-[length:clamp(34px,3.2vw,46px)] leading-none font-normal">
            <span className="v2-caps text-[.88em] tracking-[-.05em]">The</span>{" "}
            <em className="tracking-[-.025em]">record.</em>
          </h2>
          <p className="mt-3.5 text-ink-soft italic">
            Intern to full stack engineer, with freelance clients throughout.
          </p>
        </div>

        <ol className="min-w-0 flex-[999_1_520px]">
          {record.map((item, index) => (
            <li
              key={`${item.org}-${item.title}`}
              className={`flex flex-wrap gap-x-6 gap-y-1.5 pb-[18px] ${
                index === 0 ? "" : "border-t border-hair pt-4"
              }`}
            >
              <p className="v2-label mt-1.5 w-[150px] shrink-0">{item.period}</p>
              <div className="min-w-0 flex-[1_1_380px]">
                <h3 className="text-[22px] leading-tight font-normal">
                  <span className="v2-caps text-[.9em] tracking-[-.035em]">
                    {item.title}
                  </span>{" "}
                  <em>{item.org}</em>
                </h3>
                <p className="mt-1.5 max-w-[640px] text-base text-pretty text-ink-soft">
                  {item.description}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
