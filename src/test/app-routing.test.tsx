import { rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { getRouter } from "@/router";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it.each(["/", "/missions", "/bug-dex", "/tidy-album"])("matches %s under the root", (path) => {
    const matches = getRouter().matchRoutes(path);
    expect(matches.map((match) => match.routeId)).toEqual([rootRouteId, path]);
  });
});
