import { getAuth } from "@/lib/auth/server";
import { createHistorySyncHandlers } from "@/lib/sync/historyApi";
import {
  authenticatedHistoryUserId,
  databaseHistorySyncRepository,
} from "@/lib/sync/historyServer";

const history = createHistorySyncHandlers({
  authenticatedUserId: authenticatedHistoryUserId,
  repository: databaseHistorySyncRepository,
  reportError(operation, error) {
    const errorName = error instanceof Error ? error.name : "UnknownError";
    console.error(`History sync ${operation} failed (${errorName}).`);
  },
});

interface Bindings {
  ASSETS: { fetch(request: Request): Promise<Response> };
}

export default {
  async fetch(request: Request, env: Bindings): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (!pathname.startsWith("/api/")) return env.ASSETS.fetch(request);

    const method = request.method;
    if (method !== "GET" && method !== "POST") {
      return new Response(null, {
        status: 405,
        headers: { Allow: "GET, POST" },
      });
    }

    let result: Response;
    if (pathname.startsWith("/api/auth/")) {
      result = await getAuth().handler(request);
    } else if (pathname === "/api/sync/history") {
      result = await history[method](request);
    } else {
      return new Response(null, { status: 404 });
    }

    const response = new Response(result.body, result);
    response.headers.set("Cache-Control", "private, no-store");
    response.headers.set("X-Content-Type-Options", "nosniff");
    return response;
  },
};
