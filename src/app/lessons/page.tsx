import type { Metadata } from "next";
import { Suspense } from "react";
import { LessonBoard } from "@/components/lessons/LessonBoard";
import { AppLink } from "@/components/ui/AppLink";
import { LESSON_TRACKS, LESSONS, unitsByTrack } from "@/lib/lessons";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/lessons",
  title: "Free Myanmar Typing Lessons for Beginners",
  description: `Learn Burmese touch typing in ${LESSONS.length} free Myanmar typing lessons. Follow finger placement hints, then practise Unicode syllables and full sentences.`,
  socialTitle: "Free Myanmar typing lessons for beginners",
});

export default function LessonsPage() {
  return (
    <main>
      <header className="mb-5">
        <div>
          <div className="mt-eyebrow mb-1">Curriculum</div>
          <h1 className="mt-display text-3xl text-ink">
            Myanmar typing lessons for beginners
          </h1>
          <p className="text-sm text-ink-soft mt-2 max-w-180 leading-relaxed">
            Start Burmese typing practice with complete Windows Myanmar
            Visual-order keyboard foundations, then progress through vowels,
            medials, stacked forms, sentences, and fluency.
          </p>
        </div>
      </header>

      <Suspense fallback={<LessonDirectory />}>
        <LessonBoard />
      </Suspense>
    </main>
  );
}

// The interactive board reads the URL and local progress. Until it mounts,
// keep the entire curriculum navigable from the static HTML alone.
function LessonDirectory() {
  return (
    <nav aria-label="Lesson directory" className="mb-12">
      <h2 className="mt-display mb-4 text-2xl text-ink">
        All {LESSONS.length} typing lessons
      </h2>
      <div className="grid items-start gap-3 md:grid-cols-2">
        {LESSON_TRACKS.map(({ id, label }) => {
          const units = unitsByTrack(id);
          return (
            <section key={id} className="mt-surface p-4">
              <h3 className="mt-display text-xl text-ink">
                <AppLink href={`/lessons/${id}`} className="hover:text-accent">
                  {label} <span aria-hidden="true">→</span>
                </AppLink>
              </h3>
              <details className="mt-2 text-sm text-ink-soft">
                <summary className="cursor-pointer text-accent">
                  Browse {units.length} units
                </summary>
                {units.map((unit) => (
                  <div
                    key={unit.id}
                    className="mt-4 border-t border-dashed border-border-soft pt-3"
                  >
                    <h4 className="mb-2 font-bold text-ink">{unit.title}</h4>
                    <ul>
                      {unit.lessons.map((lesson) => (
                        <li key={lesson.id}>
                          <AppLink
                            href={`/practice/${lesson.id}`}
                            className="block py-1.5 hover:text-accent hover:underline"
                          >
                            {lesson.title}
                          </AppLink>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </details>
            </section>
          );
        })}
      </div>
    </nav>
  );
}
