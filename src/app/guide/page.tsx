import type { Metadata } from "next";
import { GuideContent } from "@/components/guide/GuideContent";
import { JsonLd } from "@/components/ui/JsonLd";
import { firstLessonByTrack } from "@/lib/lessons";
import { pageMetadata } from "@/lib/seo";
import { techArticleSchema } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  path: "/guide",
  title: "How to Learn Myanmar Typing",
  description:
    "Learn Myanmar typing step by step in English or Burmese. Follow the key hints, practise Visual order and try a passage in Reader mode.",
  socialTitle: "How to learn Myanmar typing with MyanTyper",
  socialDescription:
    "A bilingual guide to Visual-order Myanmar typing, practice modes, lessons, and Free Type.",
  type: "article",
});

export default function GuidePage() {
  const firstLesson = firstLessonByTrack("foundation");
  if (!firstLesson) throw new Error("Keyboard Foundations has no lessons");

  return (
    <>
      <JsonLd
        data={{
          ...techArticleSchema({
            path: "/guide",
            headline: "How to learn Myanmar typing with MyanTyper",
            description:
              "A bilingual guide to Visual-order Myanmar typing, practice modes, lessons, and Free Type.",
          }),
          inLanguage: ["en", "my"],
        }}
      />
      <GuideContent firstLessonId={firstLesson.id} />
    </>
  );
}
