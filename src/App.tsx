import { useRef, useState } from "react";
import EndScreen from "./components/EndScreen";
import TimerSettings from "./components/TimerSettings";
import MainTimer from "./components/MainTimer";
import SocialIcons from "./components/SocialIcons";
import Footer from "./components/Footer";
import { useCountdown } from "./hooks/useCountdown";
import { useReducedMotion } from "./hooks/useReducedMotion";
import { INITIAL_DURATION } from "./utils/countdown";

const baseUrl = import.meta.env.BASE_URL;

export default function App() {
  const [start, setStart] = useState(INITIAL_DURATION);
  const [menuOpen, setMenuOpen] = useState(false);
  const settingsButton = useRef<HTMLButtonElement>(null);
  const { duration, isEnd, restart } = useCountdown();
  const systemReducedMotion = useReducedMotion();
  const [motionOverride, setMotionOverride] = useState<boolean | null>(null);
  const reducedMotion = motionOverride ?? systemReducedMotion;

  function handleStart() {
    if (restart(start)) setMenuOpen(false);
  }

  return (
    <main className="flex relative flex-col gap-10 ssm:gap-22 min-h-screen items-center justify-between bg-[#191A24] pt-4 ssm:pt-20">
      <img
        className="inset-0 z-0 fixed w-full"
        src={`${baseUrl}bg-stars.svg`}
        alt=""
      />
      <img
        className="fixed z-14 left-0 right-0 bottom-0 w-full"
        src={`${baseUrl}pattern-hills.svg`}
        alt=""
      />

      <EndScreen isEnd={isEnd} reducedMotion={reducedMotion} />
      <h1 className="text-gray-100 uppercase font-bold ssm:text-3xl text-2xl ssm:w-fit text-center sm:tracking-[0.5rem] tracking-wider w-76">
        We're launching soon
      </h1>

      <MainTimer duration={duration} isEnd={isEnd} reducedMotion={reducedMotion} />
      <button
        ref={settingsButton}
        aria-label="Timer settings"
        aria-haspopup="dialog"
        aria-expanded={menuOpen}
        aria-controls="timer-settings"
        type="button"
        className="cursor-pointer z-15"
        onClick={() => setMenuOpen((open) => !open)}
      >
        <img src={`${baseUrl}settings.svg`} alt="" />
      </button>

      <TimerSettings
        open={menuOpen}
        duration={start}
        onDurationChange={setStart}
        reducedMotion={reducedMotion}
        onReducedMotionChange={setMotionOverride}
        onApply={handleStart}
        onDismiss={() => setMenuOpen(false)}
        triggerRef={settingsButton}
      />
      <SocialIcons />
      <Footer />
    </main>
  );
}
