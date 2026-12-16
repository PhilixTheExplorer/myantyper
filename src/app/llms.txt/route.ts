import { LESSON_TRACKS } from "@/lib/lessons";
import { GITHUB_REPO_URL, SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

export function GET() {
  return new Response(
    `# MyanTyper

> Free, open-source Myanmar Unicode touch typing practice for the Windows Myanmar (Visual order) layout.

Practice requires a physical keyboard. Learners can start without an account. Convert Zawgyi text to Unicode before using Free Type.

## Getting started

- [Learner guide](${SITE_URL}/guide): English and Burmese instructions for Keys and Reader modes.
- [Myanmar keyboard layout](${SITE_URL}/myanmar-keyboard): Key positions and visual order.
- [Myanmar Unicode](${SITE_URL}/myanmar-unicode): How Unicode differs from Zawgyi.
- [Typing speed test](${SITE_URL}/free): Practise a sample or paste text to measure WPM and accuracy.

## Lessons

- [Full curriculum](${SITE_URL}/lessons)
${LESSON_TRACKS.map(({ id, label, blurb }) => `- [${label}](${SITE_URL}/lessons/${id}): ${blurb}`).join("\n")}

## Project

- [About MyanTyper](${SITE_URL}/about)
- [Privacy policy](${SITE_URL}/privacy)
- [Source code](${GITHUB_REPO_URL})
`,
    { headers: { "Content-Type": "text/plain; charset=utf-8" } },
  );
}
