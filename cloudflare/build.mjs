import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import nextConfig from "../next.config.ts";

// Export a separate copy so Next never sees dynamic API routes during export.
const dir = "build/cloudflare";
rmSync(dir, { recursive: true, force: true });
mkdirSync(dir, { recursive: true });
for (const file of [
  "src",
  "public",
  "postcss.config.mjs",
  "tsconfig.json",
  "package.json",
]) {
  cpSync(file, join(dir, file), {
    recursive: true,
    filter: (path) => path !== join("src", "app", "api"),
  });
}
writeFileSync(
  join(dir, "next.config.mjs"),
  `
export default {
  output: "export",
  images: { unoptimized: true },
  reactCompiler: true,
  turbopack: { root: process.cwd() },
};
`,
);
const require = createRequire(import.meta.url);
execFileSync(
  process.execPath,
  [require.resolve("next/dist/bin/next"), "build", dir],
  {
    stdio: "inherit",
  },
);

// Cloudflare applies _headers directly to assets, without invoking the Worker.
const paths = new Map([
  ["/(.*)", "/*"],
  ["/:file([^/]+\\.png)", "/*.png"],
  ["/fonts/:path*", "/fonts/*"],
  ["/site.webmanifest", "/site.webmanifest"],
]);
const rules = (await nextConfig.headers()).map(({ source, headers }) => {
  const path = paths.get(source);
  if (!path) throw new Error(`Missing Cloudflare header mapping for ${source}`);
  return [path, ...headers.map(({ key, value }) => `  ${key}: ${value}`)].join(
    "\n",
  );
});
rules.push(
  "/opengraph-image\n  Content-Type: image/png",
  "/_next/static/*\n  Cache-Control: public, max-age=31536000, immutable",
);
writeFileSync(join(dir, "out", "_headers"), `${rules.join("\n\n")}\n`);
