import type { Metadata } from "next";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import preview from "../../public/myantyper-og.png";

// The exported media URL changes when the PNG changes, including for social
// crawlers that cache previews independently of our HTTP cache headers.
const SOCIAL_IMAGE = {
  url: preview.src,
  width: preview.width,
  height: preview.height,
  alt: "MyanTyper: Type မြန်မာစာ with confidence.",
};

export function lessonBreadcrumbs(...pages: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Lessons", path: "/lessons" }, ...pages].map(
      ({ name, path }, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name,
        item: `${SITE_URL}${path}`,
      }),
    ),
  };
}

// Next shallow-merges openGraph and twitter across segments, so a page that
// sets either one drops everything the root layout declared there. Every
// indexable page builds the full set here instead.
export function pageMetadata({
  path,
  title,
  description,
  socialTitle,
  socialDescription = description,
  type = "website",
}: {
  path: string;
  title: Metadata["title"];
  description: string;
  socialTitle: string;
  socialDescription?: string;
  type?: "website" | "article";
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      siteName: SITE_NAME,
      locale: "en_US",
      type,
      url: path,
      title: socialTitle,
      description: socialDescription,
      images: [SOCIAL_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description: socialDescription,
      images: [SOCIAL_IMAGE],
    },
  };
}
