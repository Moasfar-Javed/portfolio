import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { useRouter } from "./router-context";

/**
 * The office cat: a blocky, ink-only cat parked in the bottom-right corner (v2.css: `.v2-cat`).
 *
 * - Its pupils follow the cursor, and widen when the cursor comes close.
 * - It blinks now and then, and falls asleep if the cursor sits still for a while.
 * - Hover twitches its ears; keep hovering (petting) and it purrs.
 * - It's the back-to-top button: click it and it puts on a cape and flies up off the screen
 *   as the page scrolls to the top. Scroll hard and it startles.
 * - It isn't there on the hero: it walks in once you scroll past it, and back out when you return.
 * - The first time each section comes into view, it has something to say about it.
 *
 * On touch screens there's no cursor to watch or pet with, so it looks ahead and doesn't purr;
 * the rest works the same.
 */

/** Eye centres in the SVG's own units (viewBox 0 0 100 110). */
const EYES = [
  { x: 37, y: 43 },
  { x: 63, y: 43 },
];
const VIEW = { width: 100, height: 110 };
/** How far a pupil can travel inside its eye, in SVG units. */
const REACH = { x: 3.5, y: 3 };
const SLEEP_AFTER = 15000;
const CLOSE = 160;

/** Said once per visit, the first time each section (`data-analytics-section`) is reached. */
const sectionLines: Record<string, string> = {
  about: "Hi. I’m the office cat. I proofread all this.",
  work: "All shipped. I checked every pixel.",
  record: "Intern to full stack. I was there.",
  clients: "Hire him. My treats depend on it.",
  contact: "Write to him. I’ll make sure he replies.",
};
/** Gone while the hero's bottom edge is below this share of the viewport height. */
const HERO_EXIT = 0.35;
/** How long the walk in or out takes (v2.css: `.v2-cat` transition). */
const WALK_MS = 1100;
/** Said the first time a case study is opened. */
const caseStudyLine = "Good pick. I napped on this one.";

/** The flight (v2.css: `v2-cat-fly`): crouch, launch, gone off the top. */
const FLIGHT_MS = 1200;
/** Start scrolling once it has left the ground. */
const LIFTOFF_MS = 220;

/** "off": on the ground. "up": flying. "gone": flown away, waiting to walk back in. */
type Flight = "off" | "up" | "gone";

type Mood = "idle" | "alert" | "sleep" | "purr" | "startled";

export function Cat() {
  const rootRef = useRef<HTMLButtonElement>(null);
  const pupilRefs = useRef<(SVGRectElement | null)[]>([]);
  /** Last gaze per eye, so pupils redrawn after a blink look the same way at once. */
  const gaze = useRef<string[]>([]);
  const [mood, setMood] = useState<Mood>("idle");
  const [blink, setBlink] = useState(false);
  // Bumped on every click so the same line can be said twice and still clear on time.
  const [talk, setTalk] = useState(0);
  const [line, setLine] = useState<string | null>(null);
  const [flight, setFlight] = useState<Flight>("off");
  const flightRef = useRef<Flight>("off");
  const fly = (next: Flight) => {
    flightRef.current = next;
    setFlight(next);
  };
  const moodRef = useRef(mood);
  useEffect(() => {
    moodRef.current = mood;
  }, [mood]);

  // Eyes follow the pointer; drift to sleep when it stops.
  useEffect(() => {
    let frame = 0;
    let pointer: { x: number; y: number } | null = null;
    let lastMove = Date.now();

    const track = () => {
      frame = 0;
      const root = rootRef.current;
      if (!root || !pointer) return;
      const rect = root.getBoundingClientRect();
      const scaleX = rect.width / VIEW.width;
      const scaleY = rect.height / VIEW.height;
      let nearest = Infinity;
      EYES.forEach((eye, index) => {
        const cx = rect.left + eye.x * scaleX;
        const cy = rect.top + eye.y * scaleY;
        const dx = pointer!.x - cx;
        const dy = pointer!.y - cy;
        const distance = Math.hypot(dx, dy) || 1;
        nearest = Math.min(nearest, distance);
        // Full reach once the pointer is a little way off; centred when it's right on the eye.
        const pull = Math.min(1, distance / 120);
        const x = (dx / distance) * REACH.x * pull;
        const y = (dy / distance) * REACH.y * pull;
        const transform = `translate(${x.toFixed(2)} ${y.toFixed(2)})`;
        gaze.current[index] = transform;
        pupilRefs.current[index]?.setAttribute("transform", transform);
      });
      const current = moodRef.current;
      if (current === "purr" || current === "startled") return;

      const next: Mood = nearest < CLOSE ? "alert" : "idle";
      if (next !== current) setMood(next);
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointer = { x: event.clientX, y: event.clientY };
      lastMove = Date.now();
      if (!frame) frame = requestAnimationFrame(track);
    };

    const sleepCheck = window.setInterval(() => {
      if (Date.now() - lastMove > SLEEP_AFTER && moodRef.current !== "purr") {
        setMood("sleep");
      }
    }, 1000);

    // Scrolling counts as being around, even if the pointer doesn't move.
    const onScroll = () => {
      lastMove = Date.now();
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      window.clearInterval(sleepCheck);
      cancelAnimationFrame(frame);
    };
  }, []);

  // Blink every few seconds, at uneven intervals, while awake.
  useEffect(() => {
    if (mood === "sleep") return;
    let timer = 0;
    const schedule = () => {
      timer = window.setTimeout(
        () => {
          setBlink(true);
          timer = window.setTimeout(() => {
            setBlink(false);
            schedule();
          }, 140);
        },
        2200 + Math.random() * 3800,
      );
    };
    schedule();
    return () => window.clearTimeout(timer);
  }, [mood]);

  // A hard scroll startles it.
  useEffect(() => {
    let lastY = window.scrollY;
    let lastTime = performance.now();
    let calm = 0;
    const onScroll = () => {
      const now = performance.now();
      const speed =
        Math.abs(window.scrollY - lastY) / Math.max(1, now - lastTime);
      lastY = window.scrollY;
      lastTime = now;
      if (speed < 4 || moodRef.current === "purr") return;
      setMood("startled");
      window.clearTimeout(calm);
      calm = window.setTimeout(() => setMood("idle"), 900);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(calm);
    };
  }, []);

  // Walk in once the hero is scrolled past, out again on the way back up; and say
  // something the first time each section, or a case study, comes into view.
  const { route } = useRouter();
  const spoken = useRef(new Set<string>());
  const [present, setPresent] = useState(false);
  const [walking, setWalking] = useState(false);
  const presentRef = useRef(false);
  useEffect(() => {
    let walkTimer = 0;
    const say = (key: string, text: string) => {
      if (spoken.current.has(key)) return;
      spoken.current.add(key);
      setMood((current) => (current === "sleep" ? "idle" : current));
      setLine(text);
      setTalk((count) => count + 1);
    };
    // Checked on scroll rather than with IntersectionObservers, so sections that remount
    // after this runs are still found.
    let frame = 0;
    const check = () => {
      frame = 0;
      const hero = document.querySelector('[data-analytics-section="hero"]');
      const here =
        route.name !== "home" ||
        !hero ||
        hero.getBoundingClientRect().bottom < window.innerHeight * HERO_EXIT;
      const arrived = here && !presentRef.current;
      if (here !== presentRef.current) {
        presentRef.current = here;
        setPresent(here);
        setWalking(true);
        // Arrives awake; leaves without finishing its sentence.
        if (here)
          setMood((current) => (current === "sleep" ? "idle" : current));
        else setLine(null);
        window.clearTimeout(walkTimer);
        walkTimer = window.setTimeout(() => setWalking(false), WALK_MS);
      }
      // Back from a flight: on the home page once you scroll down again; elsewhere (where
      // it never leaves) once the page has reached the top.
      if (
        flightRef.current === "gone" &&
        here &&
        (arrived || (route.name !== "home" && window.scrollY < 10))
      ) {
        flightRef.current = "off";
        setFlight("off");
        setWalking(true);
        window.clearTimeout(walkTimer);
        walkTimer = window.setTimeout(() => setWalking(false), WALK_MS);
      }
      if (!here || flightRef.current !== "off") return;
      if (route.name === "work") {
        say("case-study", caseStudyLine);
        return;
      }
      // Whichever section crosses the middle of the screen.
      const middle = window.innerHeight / 2;
      for (const node of document.querySelectorAll(
        "[data-analytics-section]",
      )) {
        const rect = node.getBoundingClientRect();
        if (rect.top > middle || rect.bottom < middle) continue;
        const id = node.getAttribute("data-analytics-section") ?? "";
        const text = sectionLines[id];
        if (text) say(id, text);
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    const first = window.setTimeout(check, 300);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.clearTimeout(first);
      window.clearTimeout(walkTimer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [route.name]);

  // Petting: hover for a beat and it purrs.
  const purrTimer = useRef(0);
  const startPetting = (event: ReactPointerEvent<HTMLButtonElement>) => {
    // A tap is not petting.
    if (event.pointerType !== "mouse") return;
    if (moodRef.current === "sleep") setMood("idle");
    window.clearTimeout(purrTimer.current);
    purrTimer.current = window.setTimeout(() => setMood("purr"), 1200);
  };
  const stopPetting = () => {
    window.clearTimeout(purrTimer.current);
    if (moodRef.current === "purr") setMood("idle");
  };

  // Speech clears itself after a moment.
  useEffect(() => {
    if (!line) return;
    // Longer lines stay up longer.
    const timer = window.setTimeout(
      () => setLine(null),
      Math.max(1800, 1200 + line.length * 55),
    );
    return () => window.clearTimeout(timer);
  }, [line, talk]);

  useEffect(() => () => window.clearTimeout(purrTimer.current), []);

  // Back to the top, by air.
  const flightTimers = useRef<number[]>([]);
  useEffect(() => () => flightTimers.current.forEach(window.clearTimeout), []);
  const onClick = () => {
    if (flightRef.current !== "off") return;
    // Already at the top (a case study opens there with the cat in place): nowhere to fly.
    if (window.scrollY < 8) return;
    window.clearTimeout(purrTimer.current);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }
    setMood("idle");
    setLine("To the top!");
    setTalk((count) => count + 1);
    fly("up");
    flightTimers.current = [
      window.setTimeout(
        () => window.scrollTo({ top: 0, behavior: "smooth" }),
        LIFTOFF_MS,
      ),
      window.setTimeout(() => {
        setLine(null);
        fly("gone");
        // Nudge the scroll check, in case the page is already at the top.
        window.dispatchEvent(new Event("scroll"));
      }, FLIGHT_MS),
    ];
  };

  const asleep = mood === "sleep";
  const eyesShut = asleep || blink || mood === "purr";
  const speech = line ?? (mood === "purr" ? "Prrrrr." : asleep ? "Zzz" : null);

  return (
    <div
      className="v2-cat fixed right-1.5 bottom-[env(safe-area-inset-bottom)] z-50"
      data-mood={mood}
      data-present={present}
      data-walking={walking}
      data-flight={flight}
    >
      {speech ? (
        <p
          role="status"
          className={`v2-label absolute right-0 bottom-[calc(100%+10px)] border-2 border-ink bg-paper px-2.5 py-1.5 w-max max-w-[230px] text-ink shadow-[3px_3px_0_var(--color-ink)] ${
            asleep ? "v2-cat-zzz" : ""
          }`}
        >
          {speech}
        </p>
      ) : null}
      <button
        ref={rootRef}
        type="button"
        onClick={onClick}
        onPointerEnter={startPetting}
        onPointerLeave={stopPetting}
        aria-label="Back to top"
        title="Back to top"
        className="v2-cat-body block w-[clamp(52px,4.2vw,64px)] cursor-pointer text-ink"
      >
        <svg
          viewBox={`0 0 ${VIEW.width} ${VIEW.height}`}
          className="block h-auto w-full overflow-visible"
          aria-hidden
        >
          {/* Cape, only in flight: hangs from the shoulders and trails below. */}
          <polygon
            className="v2-cat-cape"
            points="24,64 76,64 98,128 80,120 64,132 50,120 36,132 20,120 2,128"
            fill="var(--color-spot)"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinejoin="bevel"
          />
          {/* Tail, behind everything, swishing from its base. */}
          <g className="v2-cat-tail">
            <rect x="74" y="58" width="9" height="48" fill="currentColor" />
            <rect x="74" y="50" width="20" height="9" fill="currentColor" />
          </g>
          {/* Body: a hard trapezoid. */}
          <polygon points="18,110 28,64 72,64 82,110" fill="currentColor" />
          {/* Paws. */}
          <rect
            className="v2-cat-paw-l"
            x="30"
            y="100"
            width="14"
            height="10"
            fill="var(--color-paper)"
            stroke="currentColor"
            strokeWidth="3"
          />
          <rect
            className="v2-cat-paw-r"
            x="56"
            y="100"
            width="14"
            height="10"
            fill="var(--color-paper)"
            stroke="currentColor"
            strokeWidth="3"
          />

          {/* Raised fist, only in flight. */}
          <g className="v2-cat-fist">
            <rect x="72" y="2" width="10" height="66" fill="currentColor" />
            <rect
              x="69"
              y="-12"
              width="16"
              height="15"
              fill="var(--color-paper)"
              stroke="currentColor"
              strokeWidth="3"
            />
          </g>

          <g className="v2-cat-head">
            {/* Ears. */}
            <g className="v2-cat-ears">
              <polygon
                className="v2-cat-ear-l"
                points="18,26 18,0 42,22"
                fill="currentColor"
              />
              <polygon
                className="v2-cat-ear-r"
                points="82,26 82,0 58,22"
                fill="currentColor"
              />
            </g>
            {/* Head. */}
            <rect
              x="18"
              y="20"
              width="64"
              height="48"
              fill="var(--color-paper)"
              stroke="currentColor"
              strokeWidth="4"
            />

            {/* Eyes. */}
            {EYES.map((eye, index) => (
              <g key={eye.x}>
                {eyesShut ? (
                  <rect
                    x={eye.x - 7}
                    y={eye.y - 1.5}
                    width="14"
                    height="3"
                    fill="currentColor"
                  />
                ) : (
                  <>
                    <rect
                      x={eye.x - 7}
                      y={eye.y - 7}
                      width="14"
                      height="14"
                      fill="var(--color-paper)"
                      stroke="currentColor"
                      strokeWidth="3"
                    />
                    <rect
                      ref={(node) => {
                        pupilRefs.current[index] = node;
                        const look = gaze.current[index];
                        if (node && look) node.setAttribute("transform", look);
                      }}
                      className="v2-cat-pupil"
                      x={eye.x - 2.5}
                      y={eye.y - 4.5}
                      width="5"
                      height="9"
                      fill="currentColor"
                    />
                  </>
                )}
              </g>
            ))}

            {/* Nose and mouth. */}
            <polygon points="46,54 54,54 50,59" fill="currentColor" />
            <path
              d="M50 59 V62 M44 63 H56"
              stroke="currentColor"
              strokeWidth="2.5"
              fill="none"
            />
            {/* Whiskers. */}
            <path
              className="v2-cat-whiskers"
              d="M30 56 H4 M30 61 H8 M70 56 H96 M70 61 H92"
              stroke="currentColor"
              strokeWidth="2"
            />
          </g>
        </svg>
      </button>
    </div>
  );
}
