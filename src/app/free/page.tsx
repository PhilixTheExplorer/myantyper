import type { Metadata } from "next";
import { FreeTypeEntry } from "@/components/free/FreeTypeEntry";
import { AppLink } from "@/components/ui/AppLink";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/free",
  title: "Free Myanmar Typing Speed Test with WPM and Accuracy",
  description:
    "Take a free Myanmar typing test with a sample passage or your own Burmese Unicode text. Check your words per minute (WPM) and accuracy without signing up.",
  socialTitle: "Free Myanmar typing speed test",
});

export default function FreePage() {
  return (
    <main>
      <header className="mb-5">
        <div className="mt-eyebrow mb-1">Free type</div>
        <h1 className="mt-display text-3xl text-ink">
          Free Myanmar typing speed test
        </h1>
      </header>
      <p className="text-sm text-ink-soft mb-4 max-w-175">
        Use the sample or paste your own Burmese text in Myanmar Unicode. Select
        Start typing, then finish the passage on your physical keyboard to see
        your speed and accuracy.
      </p>
      <FreeTypeEntry />
      <section className="mt-8 max-w-175 space-y-3 text-sm leading-relaxed text-ink-soft">
        <h2 className="mt-display text-2xl text-ink">How to read your score</h2>
        <p>
          MyanTyper counts five correctly typed Unicode code points as one word.
          For example, 100 correct code points in one minute gives you 20 words
          per minute (WPM). A single Burmese syllable can contain several code
          points.
        </p>
        <p>
          Accuracy is the percentage of keystrokes you got right. If you miss 3
          out of 100 keystrokes, your accuracy is 97%.
        </p>
        <p>
          Try the same passage twice. If you keep missing the same keys, check
          the{" "}
          <AppLink
            href="/myanmar-keyboard"
            className="text-accent underline underline-offset-2"
          >
            Myanmar keyboard layout
          </AppLink>{" "}
          or work through the{" "}
          <AppLink
            href="/lessons"
            className="text-accent underline underline-offset-2"
          >
            guided typing lessons
          </AppLink>{" "}
          before your next test.
        </p>
      </section>
    </main>
  );
}
