import { useEffect, useRef, type RefObject } from "react";
import { TIME_UNITS, type Duration } from "../utils/countdown";

interface TimerSettingsProps {
  open: boolean;
  duration: Duration;
  onDurationChange: (duration: Duration) => void;
  onApply: () => void;
  reducedMotion: boolean;
  onReducedMotionChange: (value: boolean) => void;
  onDismiss: () => void;
  triggerRef: RefObject<HTMLButtonElement | null>;
}

const inputClass =
  "max-w-[3.25rem] pl-2 py-2 border border-blue-400 text-gray-50 rounded bg-gray-700 h-7";

export default function TimerSettings({
  open,
  duration,
  onDurationChange,
  onApply,
  reducedMotion,
  onReducedMotionChange,
  onDismiss,
  triggerRef,
}: TimerSettingsProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
      dialog.querySelector("input")?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
      triggerRef.current?.focus({ preventScroll: true });
    }
  }, [open, triggerRef]);

  return (
    <dialog
      ref={dialogRef}
      id="timer-settings"
      aria-labelledby="timer-settings-title"
      className="settings-dialog"
      onCancel={(event) => {
        event.preventDefault();
        onDismiss();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onDismiss();
      }}
      onKeyDown={(event) => {
        if (event.key !== "Tab") return;

        const controls = event.currentTarget.querySelectorAll<HTMLElement>(
          "input, button",
        );
        const first = controls[0];
        const last = controls[controls.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }}
    >
      <h2 id="timer-settings-title" className="sr-only">
        Timer settings
      </h2>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onApply();
        }}
        className="border border-blue-700 flex flex-col gap-3 p-6 rounded-xl bg-gray-600 text-xl text-gray-800 w-fit shadow-2xl"
      >
        <fieldset className="flex flex-col gap-3">
          <legend className="sr-only">Countdown duration</legend>
          {TIME_UNITS.map(({ key, label, maximum }) => (
            <div key={key} className="flex justify-between items-center gap-4">
              <label htmlFor={key} className="text-gray-50">
                {label}
              </label>
              <input
                className={inputClass}
                type="number"
                inputMode="numeric"
                id={key}
                name={key}
                min={0}
                max={maximum}
                step={1}
                value={duration[key]}
                onChange={(event) =>
                  onDurationChange({
                    ...duration,
                    [key]: Number(event.target.value),
                  })
                }
              />
            </div>
          ))}
        </fieldset>
        <label className="flex items-center justify-between gap-4 text-sm text-gray-50 cursor-pointer">
          Reduce motion
          <input
            type="checkbox"
            className="size-5 accent-blue-900 cursor-pointer"
            checked={reducedMotion}
            onChange={(event) => onReducedMotionChange(event.target.checked)}
          />
        </label>
        <button
          type="submit"
          className="hover:opacity-85 flex justify-center items-center py-1 rounded-2xl bg-blue-950 text-gray-50 cursor-pointer"
        >
          Apply
        </button>
      </form>
    </dialog>
  );
}
