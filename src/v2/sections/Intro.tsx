import { intro } from "../content";

export function Intro() {
  return (
    <section
      id="about"
      data-analytics-section="about"
      className="v2-pad py-[clamp(48px,6.1vw,88px)]"
    >
      <div className="flex flex-wrap gap-x-16 gap-y-8">
        <div className="max-w-[400px] flex-[1_1_300px]">
          <p className="v2-kicker mb-3.5">{intro.kicker}</p>
          <h2>
            <span className="v2-caps -ml-[.02em] block text-[length:clamp(30px,2.8vw,40px)] leading-[.95] tracking-[-.05em]">
              {intro.headlineCaps}
            </span>
            <span className="mt-1 block text-[length:clamp(34px,3.2vw,46px)] leading-none font-normal tracking-[-.025em] italic">
              {intro.headlineItalic}
            </span>
          </h2>
        </div>

        <div className="min-w-0 flex-[999_1_520px]">
          <div className="columns-[260px] gap-x-8 text-pretty [column-rule:1px_solid_var(--color-hair)]">
            {intro.paragraphs.map((paragraph, index) => (
              <p
                key={paragraph}
                className={index === 0 ? "v2-lede" : "indent-[1.4em]"}
              >
                {paragraph}
              </p>
            ))}
          </div>

          <ul className="v2-label mt-8 columns-[260px] gap-x-8 border-t border-hair pt-3.5 leading-[2.1]">
            {intro.specialities.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
