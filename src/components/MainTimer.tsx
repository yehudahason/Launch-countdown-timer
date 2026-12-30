import TimeUnit from "./TimeUnit";
import { formatDuration, TIME_UNITS, type Duration } from "../utils/countdown";

interface MainTimerProps {
  duration: Duration;
  isEnd: boolean;
  reducedMotion: boolean;
}

export default function MainTimer({
  duration,
  isEnd,
  reducedMotion,
}: MainTimerProps) {
  return (
    <div
      role="timer"
      aria-label="Time remaining"
      aria-live="off"
      className={`${isEnd ? "h-[10rem]" : "h-fit z-14"} flex justify-center gap-1 ssm:gap-3 sm:gap-6 md:gap-8`}
    >
      <span className="sr-only">{formatDuration(duration)}</span>
      {TIME_UNITS.map(({ key, label }) => (
        <div key={key} className="flex flex-col items-center" aria-hidden="true">
          <TimeUnit
            value={duration[key]}
            label={label.toUpperCase()}
            reducedMotion={reducedMotion}
          />
        </div>
      ))}
    </div>
  );
}
