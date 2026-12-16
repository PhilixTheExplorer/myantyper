import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TypingSession } from "@/components/typing";
import { JsonLd } from "@/components/ui/JsonLd";
import { LESSONS, lessonById, trackLabel } from "@/lib/lessons";
import { lessonBreadcrumbs, pageMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return LESSONS.map((l) => ({ lessonId: l.id }));
}

interface Props {
  params: Promise<{ lessonId: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lessonId } = await params;
  const lesson = lessonById(lessonId);
  if (!lesson) return {};

  const lessonNumber = LESSONS.indexOf(lesson) + 1;
  const title = `${lesson.title} · Myanmar Typing Lesson ${lessonNumber}`;
  const hint = lesson.hint ?? lesson.unitTitle;

  return pageMetadata({
    path: `/practice/${lesson.id}`,
    title,
    description: `${lesson.title}. ${hint}. Myanmar typing lesson ${lessonNumber} of ${LESSONS.length} in ${trackLabel(lesson.track)}.`,
    socialTitle: title,
  });
}

export default async function PracticePage({ params }: Props) {
  const { lessonId } = await params;
  const lesson = lessonById(lessonId);
  if (!lesson) notFound();

  return (
    <main className="flex min-h-0 flex-1 flex-col">
      <JsonLd
        data={lessonBreadcrumbs(
          { name: trackLabel(lesson.track), path: `/lessons/${lesson.track}` },
          { name: lesson.title, path: `/practice/${lesson.id}` },
        )}
      />
      <TypingSession key={lesson.id} lesson={lesson} />
    </main>
  );
}
