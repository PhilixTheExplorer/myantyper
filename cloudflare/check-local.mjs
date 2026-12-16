import { existsSync, readFileSync } from "node:fs";
import { parse } from "dotenv";
import { readServerEnvironment } from "../src/lib/env/server.ts";

// Check the file Wrangler will use, without falling back to Next's .env.
if (!existsSync(".dev.vars")) {
  throw new Error(
    "Create .dev.vars using .env.example and set BETTER_AUTH_URL=http://localhost:8787.",
  );
}
const settings = readServerEnvironment(parse(readFileSync(".dev.vars")));
if (settings.BETTER_AUTH_URL !== "http://localhost:8787") {
  throw new Error("Set BETTER_AUTH_URL=http://localhost:8787 in .dev.vars.");
}
