import { useRef } from "react";
import { useSeenOnce } from "../hooks";
import { ClientsTicket } from "./ClientsTicket";

export function Clients() {
  const ref = useRef<HTMLElement>(null);
  const seen = useSeenOnce(ref);

  return (
    <section
      ref={ref}
      id="clients"
      data-analytics-section="clients"
      data-seen={seen}
      className="v2-dark overflow-hidden bg-ink text-paper"
    >
      <div className="v2-pad py-[clamp(48px,6.1vw,88px)]">
        <ClientsTicket />
      </div>
    </section>
  );
}
