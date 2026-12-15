"use client";

import { Hand, Volume2, VolumeX } from "lucide-react";
import type { Tweaks } from "@/lib/storage";
import { cn } from "@/lib/utils";
import { useThemeTweaks } from "../../providers/ThemeProvider";

type HandOverlay = Tweaks["handOverlay"];

const HAND_OVERLAY_ORDER: HandOverlay[] = ["semi", "outline", "off"];

const HAND_OVERLAY_LABEL: Record<HandOverlay, string> = {
  semi: "semi-transparent",
  outline: "outline",
  off: "hidden",
};

const HAND_OVERLAY_SHORT: Record<HandOverlay, string> = {
  semi: "Semi",
  outline: "Outline",
  off: "Off",
};

const toolbarButton =
  "mt-action mt-action-outline inline-flex h-10 items-center justify-center border border-border-soft sm:h-8";

export function PracticeToggles() {
  const { tweaks, setTweaks } = useThemeTweaks();
  const hands = tweaks.handOverlay;
  const nextHands =
    HAND_OVERLAY_ORDER[
      (HAND_OVERLAY_ORDER.indexOf(hands) + 1) % HAND_OVERLAY_ORDER.length
    ];
  const soundLabel = tweaks.sound
    ? "Mute typewriter clicks"
    : "Play typewriter clicks";

  return (
    <div className="flex gap-1.5">
      <button
        type="button"
        onClick={() => setTweaks({ handOverlay: nextHands })}
        aria-label={`Practice hands: ${HAND_OVERLAY_LABEL[hands]}. Switch to ${HAND_OVERLAY_LABEL[nextHands]}`}
        title={`Practice hands: ${HAND_OVERLAY_LABEL[hands]}`}
        className={cn(
          toolbarButton,
          "min-w-10 sm:min-w-8 gap-2 px-2 md:px-3 text-xs tracking-widest uppercase",
          hands === "off" ? "text-ink-dim" : "text-ink",
        )}
      >
        <Hand
          size={13}
          fill={hands === "semi" ? "currentColor" : "none"}
          fillOpacity={0.35}
          strokeDasharray={hands === "off" ? "2 2" : undefined}
        />
        <span className="hidden md:inline">
          Hands: {HAND_OVERLAY_SHORT[hands]}
        </span>
      </button>
      <button
        type="button"
        onClick={() => setTweaks({ sound: !tweaks.sound })}
        aria-label={soundLabel}
        aria-pressed={tweaks.sound}
        title={soundLabel}
        className={cn(
          toolbarButton,
          "min-w-10 sm:min-w-8 gap-2 px-2 md:px-3 text-xs tracking-widest uppercase",
          tweaks.sound ? "text-ink" : "text-ink-dim",
        )}
      >
        {tweaks.sound ? <Volume2 size={13} /> : <VolumeX size={13} />}
        <span className="hidden md:inline">
          Sound: {tweaks.sound ? "On" : "Off"}
        </span>
      </button>
    </div>
  );
}
