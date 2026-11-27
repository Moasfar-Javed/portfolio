import { tools } from "../content";

export function Tools() {
  return (
    <section id="tools" data-analytics-section="tools" className="v2-pad">
      <div className="border-t border-ink pt-[18px] pb-[clamp(48px,6.1vw,88px)]">
        <h2 className="v2-kicker mb-7">Tools of the trade</h2>
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {tools.map((group) => (
            <div key={group.title}>
              <h3 className="mb-2.5 text-[28px] leading-[1.1] font-normal italic">
                {group.title}
              </h3>
              <p className="text-pretty">{group.items.join(", ")}.</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
