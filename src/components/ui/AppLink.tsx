// biome-ignore lint/style/noRestrictedImports: this is the sanctioned wrapper.
import Link from "next/link";
import type { ComponentProps } from "react";

// Load static pages on click to avoid prefetching every visible lesson.
export function AppLink(props: Omit<ComponentProps<typeof Link>, "prefetch">) {
  return <Link {...props} prefetch={false} />;
}
