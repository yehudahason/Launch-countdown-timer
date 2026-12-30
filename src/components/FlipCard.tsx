import { useEffect, useRef, useState } from "react";

interface FlipCardProps {
  value: number;
  left: boolean;
  reducedMotion: boolean;
}

type FlipState = {
  from: number;
  to: number;
  phase: "top" | "bottom" | "idle";
};

const FLIP_HALF_DURATION = 400;

export default function FlipCard({ value, left, reducedMotion }: FlipCardProps) {
  const previous = useRef(value);
  const [flip, setFlip] = useState<FlipState>({
    from: value,
    to: value,
    phase: "idle",
  });

  useEffect(() => {
    const from = previous.current;
    previous.current = value;

    if (reducedMotion || from === value) {
      setFlip({ from: value, to: value, phase: "idle" });
      return;
    }

    setFlip({ from, to: value, phase: "top" });

    const topTimer = window.setTimeout(() => {
      setFlip({ from, to: value, phase: "bottom" });
    }, FLIP_HALF_DURATION);

    const bottomTimer = window.setTimeout(() => {
      setFlip({ from: value, to: value, phase: "idle" });
    }, 2 * FLIP_HALF_DURATION);

    return () => {
      window.clearTimeout(topTimer);
      window.clearTimeout(bottomTimer);
    };
  }, [value, reducedMotion]);

  const top = reducedMotion
    ? value
    : flip.phase === "top" ? flip.from : flip.to;
  const bottom = reducedMotion
    ? value
    : flip.phase === "idle" ? flip.to : flip.from;
  const flipTop = !reducedMotion && flip.phase === "top";
  const flipBottom = !reducedMotion && flip.phase === "bottom";

  return (
    <div
      className="relative aspect-5/9 sm:w-12  w-9 xs:w-10 ssm:w-11 md:w-17 lg:w-20"
      style={{ perspective: "1000px" }}
    >
      {/* Static Top */}
      <div
        className={`absolute border inset-x-0 top-0 z-12 flex h-1/2 items-end justify-center overflow-hidden ${left ? "sm:rounded-tl-xl rounded-tl  border-r-0 border-l-blue-900 border-t-blue-900" : "sm:rounded-tr-xl border-l-0 rounded-tr border-r-blue-900 border-t-blue-900"} bg-[#252530] shadow-inner`}
      >
        <span className="translate-y-[50%] text-[clamp(2rem,8vw,5rem)] leading-none font-bold text-[#FB5E84]">
          {top}
        </span>
      </div>

      {/* Static Bottom */}
      <div
        className={`absolute border inset-x-0 bottom-0 z-10 flex h-1/2 items-start justify-center overflow-hidden ${left ? "sm:rounded-bl-xl border-r-0 rounded-bl border-l-blue-900 border-b-blue-900" : "sm:rounded-br-xl border-l-0 rounded-br border-r-blue-900 border-b-blue-900"} bg-[#2C2E44]`}
      >
        <span className="translate-y-[-50%] text-[clamp(2rem,8vw,5rem)] leading-none font-bold text-[#FB5E84]">
          {bottom}
        </span>
      </div>

      {/* Animated Top */}
      {flipTop && (
        <div
          key={`top-${flip.from}-${flip.to}`}
          className={`animate-flip-top absolute inset-x-0 top-0 z-30 flex h-1/2 items-end justify-center overflow-hidden  bg-[#252530] border ${left ? "sm:rounded-tl-xl rounded-tl border-l-blue-900 border-r-0 border-t-blue-900" : "sm:rounded-tr-xl rounded-tr border-l-0 border-r-blue-900 border-t-blue-900"}`}
          style={{
            transformOrigin: "bottom",
            backfaceVisibility: "hidden",
          }}
        >
          <span className="translate-y-[50%] text-[clamp(2rem,8vw,5rem)] leading-none font-bold text-[#FB5E84]">
            {flip.from}
          </span>
        </div>
      )}

      {/* Animated Bottom */}
      {flipBottom && (
        <div
          key={`bottom-${flip.from}-${flip.to}`}
          className={`border animate-flip-bottom absolute inset-x-0 bottom-0 z-20 flex h-1/2 items-start justify-center overflow-hidden  bg-[#2C2E44]
            ${left ? "sm:rounded-bl-xl border-r-0 rounded-bl border-l-blue-900 border-b-blue-900" : "sm:rounded-br-xl rounded-br border-l-0 border-r-blue-900 border-b-blue-900"}`}
          style={{
            transformOrigin: "top",
            backfaceVisibility: "hidden",
          }}
        >
          <span className="translate-y-[-50%] text-[clamp(2rem,8vw,5rem)] leading-none font-bold text-[#FB5E84]">
            {flip.to}
          </span>
        </div>
      )}

      {/* Divider */}
      <div className="absolute left-0 top-1/2 z-40 h-px w-full -translate-y-1/2 bg-black/30" />

      {/* Side circles */}
      {left ? (
        <div className="absolute -left-1 top-1/2 z-50 h-2 w-2 -translate-y-1/2 rounded-full bg-[#191A24] sm:-left-2 sm:h-4 sm:w-4 " />
      ) : (
        <div className="absolute -right-1 top-1/2 z-50 h-2 w-2 -translate-y-1/2 rounded-full bg-[#191A24] sm:-right-2 sm:h-4 sm:w-4" />
      )}
    </div>
  );
}
