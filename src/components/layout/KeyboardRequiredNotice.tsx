"use client";

import { Keyboard, X } from "lucide-react";
import { useState } from "react";

// Shown by CSS media query rather than JS detection, so touch visitors see it
// in the server-rendered HTML and keyboard users never get a flash of it.
export function KeyboardRequiredNotice() {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;

  return (
    <aside
      aria-labelledby="keyboard-required-title"
      className="mt-touch-only mt-surface relative mb-4 border border-accent p-4 pr-12"
    >
      <div className="flex items-start gap-3">
        <Keyboard aria-hidden className="mt-0.5 size-5 shrink-0 text-accent" />
        <div>
          <h2 id="keyboard-required-title" className="mt-eyebrow mb-1 text-ink">
            Physical keyboard required
          </h2>
          <p className="text-sm leading-relaxed text-ink-soft">
            MyanTyper teaches the Windows Myanmar (Visual order) keyboard, so
            practice sessions only respond to a real keyboard. Open this site on
            a laptop or desktop, or connect a keyboard to this device. You can
            still browse the lessons and guide here.
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss notice"
        className="mt-action absolute top-2 right-2 inline-flex size-10 items-center justify-center text-ink-soft"
      >
        <X aria-hidden className="size-4" />
      </button>
    </aside>
  );
}
