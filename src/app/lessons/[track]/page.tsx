import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LessonGrid } from "@/components/lessons/LessonBoard";
import { AppLink } from "@/components/ui/AppLink";
import { JsonLd } from "@/components/ui/JsonLd";
import { LESSON_TRACKS, unitsByTrack } from "@/lib/lessons";
import { lessonBreadcrumbs, pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ track: string }> };

export function generateStaticParams() {
  return LESSON_TRACKS.map(({ id }) => ({ track: id }));
}

function getTrack(slug: string) {
  return LESSON_TRACKS.find(({ id }) => id === slug) ?? notFound();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id, label, blurb } = getTrack((await params).track);
  const title = `${label} · Myanmar Typing Lessons`;
  return pageMetadata({
    path: `/lessons/${id}`,
    title,
    socialTitle: title,
    description: `${blurb} Practise with free guided Myanmar typing lessons.`,
  });
}

export default async function TrackPage({ params }: Props) {
  const track = getTrack((await params).track);
  const units = unitsByTrack(track.id);
  return (
    <main className="mb-12">
      <JsonLd
        data={lessonBreadcrumbs({
          name: track.label,
          path: `/lessons/${track.id}`,
        })}
      />
      <header className="mb-6">
        <nav aria-label="Breadcrumb" className="mt-eyebrow mb-2">
          <AppLink href="/lessons" className="text-accent hover:underline">
            Lessons
          </AppLink>{" "}
          / {track.label}
        </nav>
        <h1 className="mt-display text-3xl text-ink">{track.label}</h1>
        <p className="mt-2 max-w-180 text-sm leading-relaxed text-ink-soft">
          {track.blurb}
        </p>
      </header>
      {units.map((unit, index) => (
        <section key={unit.id} className="mb-8">
          <div className="mt-eyebrow mb-1">
            Unit {String(index + 1).padStart(2, "0")} · {unit.lessons.length}{" "}
            lessons
          </div>
          <h2 className="mt-display mb-3 text-2xl text-ink">{unit.title}</h2>
          <LessonGrid lessons={unit.lessons} />
        </section>
      ))}
      <AppLink
        href={`/lessons?track=${track.id}`}
        className="text-sm text-accent underline underline-offset-2"
      >
        View progress in {track.label}
      </AppLink>
    </main>
  );
}
