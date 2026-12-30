import { useEffect, useState } from "react";
import {
  getRemainingSeconds,
  INITIAL_DURATION,
  isValidDuration,
  splitDuration,
  toSeconds,
  type Duration,
} from "../utils/countdown";

export function useCountdown() {
  const [remaining, setRemaining] = useState(() => toSeconds(INITIAL_DURATION));
  const [endTime, setEndTime] = useState(
    () => Date.now() + toSeconds(INITIAL_DURATION) * 1000,
  );

  function restart(duration: Duration) {
    if (!isValidDuration(duration)) return false;

    const total = toSeconds(duration);
    setRemaining(total);
    setEndTime(Date.now() + total * 1000);
    return true;
  }

  useEffect(() => {
    const timer = window.setInterval(update, 1000);

    // Recalculate from the deadline, rather than counting interval ticks.
    function update() {
      const next = getRemainingSeconds(endTime, Date.now());
      setRemaining(next);
      if (next === 0) window.clearInterval(timer);
    }

    document.addEventListener("visibilitychange", update);
    window.addEventListener("focus", update);

    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", update);
      window.removeEventListener("focus", update);
    };
  }, [endTime]);

  return {
    duration: splitDuration(remaining),
    isEnd: remaining === 0,
    restart,
  };
}
