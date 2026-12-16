import type { Metadata } from "next";
import { HomeStats } from "@/components/home/HomeStats";
import { AppLink } from "@/components/ui/AppLink";
import { JsonLd } from "@/components/ui/JsonLd";
import { StampSeal } from "@/components/ui/StampSeal";
import { firstLessonByTrack, LESSON_TRACKS, LESSONS } from "@/lib/lessons";
import { pageMetadata } from "@/lib/seo";
import {
  GITHUB_ISSUES_URL,
  GITHUB_REPO_URL,
  GITHUB_SPONSOR_URL,
  SITE_NAME,
  SITE_URL,
} from "@/lib/site";

const homeTitle = "Myanmar Typing Practice & Free Typing Tutor";

export const metadata: Metadata = pageMetadata({
  path: "/",
  title: { absolute: `${homeTitle} | MyanTyper` },
  description: `Learn with a free Myanmar typing tutor. Practise the Windows Myanmar keyboard in ${LESSONS.length} Burmese Unicode lessons, then test your speed and accuracy. No sign-up needed.`,
  socialTitle: homeTitle,
});

const FAQ = [
  {
    question: "Is MyanTyper a free Myanmar typing tutor?",
    answer: `Yes. All ${LESSONS.length} Burmese typing lessons, the typing test and the keyboard guide are free, with no ads and no account required.`,
    href: "/lessons",
    link: "Browse the Myanmar typing lessons",
  },
  {
    question: "How do I start learning Myanmar typing?",
    answer:
      "Start with Keyboard Foundations. Follow the highlighted keys and finger hints. Once you can repeat a line accurately, try Reader mode with fewer hints.",
    href: "/guide",
    link: "Read the bilingual learner guide",
  },
  {
    question: "Which keyboard do I need?",
    answer:
      "Use a physical keyboard. The lessons follow the Windows Myanmar (Visual order) layout. For example, you press the key for the front vowel before the consonant.",
    href: "/myanmar-keyboard",
    link: "See the Myanmar keyboard layout",
  },
  {
    question: "Can I practise with Zawgyi text?",
    answer:
      "Convert Zawgyi to Myanmar Unicode before pasting it into Free Type. The same word can look right on screen but produce the wrong key hints.",
    href: "/myanmar-unicode",
    link: "Learn how Unicode and Zawgyi differ",
  },
  {
    question: "Can I test my typing speed without an account?",
    answer:
      "Yes. Start with the sample passage or paste your own Burmese text. When you finish, check your words per minute and accuracy. Sign in only if you want to sync your history across devices.",
    href: "/free",
    link: "Take the free typing test",
  },
];

export default function HomePage() {
  const firstLesson = firstLessonByTrack("foundation");
  if (!firstLesson) throw new Error("Keyboard Foundations has no lessons");

  return (
    <main>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: SITE_NAME,
          url: SITE_URL,
          applicationCategory: "EducationalApplication",
          operatingSystem: "Any (web browser)",
          description:
            "Free, open-source Burmese typing practice, progressive Myanmar Unicode lessons, and a typing speed and accuracy test for the Windows Myanmar (Visual order) keyboard.",
          featureList: [
            "Burmese typing practice",
            "Myanmar Unicode typing lessons",
            "Typing speed and accuracy test",
            "Windows Myanmar Visual-order keyboard guide",
          ],
          inLanguage: ["en", "my"],
          isAccessibleForFree: true,
          license: "https://www.gnu.org/licenses/agpl-3.0.html",
          publisher: {
            "@type": "Organization",
            name: SITE_NAME,
            url: SITE_URL,
            sameAs: [GITHUB_REPO_URL],
          },
          offers: {
            "@type": "Offer",
            price: "0",
            priceCurrency: "USD",
          },
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: FAQ.map(({ question, answer }) => ({
            "@type": "Question",
            name: question,
            acceptedAnswer: { "@type": "Answer", text: answer },
          })),
        }}
      />
      <section className="grid grid-cols-1 lg:grid-cols-[1.6fr_1fr] gap-6 lg:gap-8 mb-10">
        <div className="mt-surface relative p-6 sm:p-9 min-h-70 sm:min-h-80">
          <div className="mt-eyebrow mb-4">Windows · Myanmar Unicode</div>
          <h1 className="mt-display text-4xl sm:text-5xl leading-none text-ink sm:pr-20">
            Free Myanmar typing practice
          </h1>
          <p className="mt-display mt-4 text-xl text-ink">
            Type{" "}
            <span
              lang="my"
              className="text-accent"
              style={{ fontFamily: "'Masterpiece Uni Type', sans-serif" }}
            >
              မြန်မာစာ
            </span>{" "}
            with confidence.
          </p>
          <p className="mt-5 max-w-150 text-sm leading-relaxed text-ink-soft">
            Learn the Windows Myanmar keyboard one key at a time. Our free
            Myanmar typing tutor guides you through{" "}
            <AppLink
              href="/lessons"
              className="text-accent underline underline-offset-2"
            >
              {LESSONS.length} Burmese typing lessons
            </AppLink>{" "}
            from your first keystrokes to full sentences. You can also test your
            speed and accuracy with your own text.
          </p>
          <p
            lang="my"
            className="mt-4 max-w-150 text-lg leading-relaxed text-ink"
            style={{ fontFamily: "'Masterpiece Uni Type', sans-serif" }}
          >
            လက်ကွက်မကြည့်ဘဲ မြန်မာစာ ရိုက်တတ်အောင် လေ့ကျင့်ကြမယ်။
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <AppLink
              href={`/practice/${firstLesson.id}`}
              className="mt-action mt-action-primary inline-flex items-center px-4 py-2 text-xs tracking-widest uppercase bg-accent text-accent-ink border border-accent"
            >
              ▸ Start first lesson
            </AppLink>
            <AppLink
              href="/free"
              className="mt-action mt-action-outline inline-flex items-center px-4 py-2 text-xs tracking-widest uppercase border border-border-soft text-ink"
            >
              Myanmar typing test
            </AppLink>
            <AppLink
              href="/myanmar-keyboard"
              className="mt-action mt-action-outline inline-flex items-center px-4 py-2 text-xs tracking-widest uppercase border border-border-soft text-ink"
            >
              See the keyboard
            </AppLink>
          </div>
          <p className="mt-4 text-xs tracking-widest uppercase text-ink-soft">
            Free and open source · No ads · No tracking ·{" "}
            <AppLink
              href="/about"
              className="text-accent underline underline-offset-2 hover:opacity-80"
            >
              About the project
            </AppLink>
          </p>

          <div className="absolute right-6 top-6 hidden sm:block">
            <StampSeal primary="00" secondary="SESSIONS" rotate={6} size={84} />
          </div>
        </div>

        <HomeStats />
      </section>

      <SectionHeading eyebrow="QUICK START" title="Where to begin" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {LESSON_TRACKS.map((track, idx) => {
          const first = firstLessonByTrack(track.id);
          if (!first) return null;
          return (
            <AppLink
              key={track.id}
              href={`/practice/${first.id}`}
              className="group mt-surface mt-action flex h-full flex-col p-6 transition-colors hover:border-accent hover:bg-surface-2 focus-visible:border-accent focus-visible:bg-surface-2"
            >
              <div className="mb-3 flex justify-end">
                <div className="mt-display text-3xl leading-none text-accent tabular-nums">
                  <span className="sr-only">Stage </span>
                  {String(idx + 1).padStart(2, "0")}
                </div>
              </div>
              <div className="mt-display mb-2 line-clamp-2 text-2xl leading-tight text-ink sm:min-h-[2.4em]">
                {track.label}
              </div>
              <div className="text-xs leading-relaxed text-ink-soft">
                {track.blurb}
              </div>
              <div className="mt-auto pt-5">
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border-t border-dashed border-border-soft pt-3">
                  <div className="mt-myanmar min-w-0 truncate whitespace-nowrap text-2xl text-ink">
                    {first.lines[0]}
                  </div>
                  <div className="inline-flex h-8 shrink-0 items-center justify-center whitespace-nowrap border border-accent bg-accent px-3 text-xs tracking-widest text-accent-ink uppercase transition-colors group-hover:bg-transparent group-hover:text-accent group-focus-visible:bg-transparent group-focus-visible:text-accent">
                    ▸ START
                  </div>
                </div>
              </div>
            </AppLink>
          );
        })}
      </div>

      <section className="mt-10">
        <SectionHeading
          eyebrow="HOW IT WORKS"
          title="Built for real Myanmar typing"
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <AppLink
            href="/myanmar-keyboard"
            className="group mt-surface mt-action flex h-full flex-col p-6 transition-colors hover:border-accent hover:bg-surface-2 focus-visible:border-accent focus-visible:bg-surface-2"
          >
            <div className="mt-eyebrow mb-3">THE LAYOUT</div>
            <div className="mt-display text-2xl text-ink mb-2">
              Windows Visual order
            </div>
            <p className="text-xs text-ink-soft leading-relaxed">
              Learn the KBDMYAN keyboard that ships with Windows, including
              shifted keys and the visual-order front vowel.
            </p>
            <div className="mt-auto pt-5">
              <span className="inline-flex border border-accent bg-accent px-3 py-2 text-xs tracking-widest text-accent-ink uppercase transition-colors group-hover:bg-transparent group-hover:text-accent group-focus-visible:bg-transparent group-focus-visible:text-accent">
                ▸ View keyboard
              </span>
            </div>
          </AppLink>
          <AppLink
            href="/myanmar-unicode"
            className="group mt-surface mt-action flex h-full flex-col p-6 transition-colors hover:border-accent hover:bg-surface-2 focus-visible:border-accent focus-visible:bg-surface-2"
          >
            <div className="mt-eyebrow mb-3">THE TEXT STANDARD</div>
            <div className="mt-display text-2xl text-ink mb-2">
              Unicode, not Zawgyi
            </div>
            <p className="text-xs text-ink-soft leading-relaxed">
              Understand why standard Myanmar Unicode makes text work across
              modern devices, apps and the web.
            </p>
            <div className="mt-auto pt-5">
              <span className="inline-flex border border-accent bg-accent px-3 py-2 text-xs tracking-widest text-accent-ink uppercase transition-colors group-hover:bg-transparent group-hover:text-accent group-focus-visible:bg-transparent group-focus-visible:text-accent">
                ▸ Learn Unicode
              </span>
            </div>
          </AppLink>
        </div>
      </section>

      <section className="mx-auto mt-10 w-full max-w-200">
        <SectionHeading
          eyebrow="FAQ"
          title="Myanmar typing questions"
          centered
        />
        <div className="mt-surface divide-y divide-border-soft px-6">
          {FAQ.map(({ question, answer, href, link }) => (
            <details key={href} className="py-4">
              <summary className="cursor-pointer text-ink">{question}</summary>
              <p className="mt-2 max-w-175 text-sm leading-relaxed text-ink-soft">
                {answer}{" "}
                <AppLink
                  href={href}
                  className="text-accent underline underline-offset-2"
                >
                  {link}
                </AppLink>
              </p>
            </details>
          ))}
        </div>
      </section>

      <section className="mt-10">
        <SectionHeading eyebrow="OPEN SOURCE" title="Help MyanTyper grow" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              href: GITHUB_ISSUES_URL,
              eyebrow: "CONTRIBUTE",
              title: "Improve lessons",
              body: "Review Myanmar text, report keyboard mapping mistakes, suggest accessibility fixes, or open a focused pull request.",
              action: "File an issue",
            },
            {
              href: GITHUB_SPONSOR_URL,
              eyebrow: "SPONSOR",
              title: "Fund maintenance",
              body: "Support time for Unicode checks, browser testing, content review, and the quiet upkeep that keeps the tutor usable.",
              action: "Sponsor",
            },
            {
              href: GITHUB_REPO_URL,
              eyebrow: "SOURCE CODE",
              title: "Build in public",
              body: "Read the source, inspect the curriculum, and star the repo so learners, teachers, and Myanmar Unicode contributors can find the project.",
              action: "Browse source code",
            },
          ].map((item) => (
            <a
              key={item.eyebrow}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-surface mt-action flex h-full flex-col p-6 transition-colors hover:border-accent hover:bg-surface-2 focus-visible:border-accent focus-visible:bg-surface-2"
            >
              <div className="mt-eyebrow mb-3">{item.eyebrow}</div>
              <div className="mt-display text-2xl text-ink mb-2">
                {item.title}
              </div>
              <p className="text-xs leading-relaxed text-ink-soft">
                {item.body}
              </p>
              <div className="mt-auto pt-5">
                <div className="border-t border-dashed border-border-soft pt-3 text-xs tracking-widest text-accent uppercase">
                  ▸ {item.action}
                </div>
              </div>
            </a>
          ))}
        </div>
      </section>
    </main>
  );
}

function SectionHeading({
  eyebrow,
  title,
  centered = false,
}: {
  eyebrow: string;
  title: string;
  centered?: boolean;
}) {
  return (
    <div className={centered ? "mb-5 text-center" : "mb-5"}>
      <div className="mt-eyebrow mb-1">{eyebrow}</div>
      <h2 className="mt-display text-3xl text-ink">{title}</h2>
    </div>
  );
}
