import { afterEach, describe, expect, it, vi } from "vitest";
import { loadProjects } from "@/lib/site/github";

function repo(name: string, pushedAt: string, fork = false) {
  return {
    name,
    full_name: `ShreyasP10/${name}`,
    description: null,
    html_url: `https://github.com/ShreyasP10/${name}`,
    homepage: null,
    language: "TypeScript",
    stargazers_count: 1,
    forks_count: 0,
    topics: [],
    fork,
    archived: false,
    pushed_at: pushedAt,
    created_at: "2026-01-01T00:00:00Z",
    license: null,
  };
}

describe("live GitHub project fetching", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("fetches contributions and the newest push (including hidden repos) live", async () => {
    const edge = repo("Edge-Optimized-POS-Analytics", "2026-12-12T09:00:00Z", true);
    const listed = [
      repo("LifeLensIQ-Web", "2026-12-02T00:00:00Z"),
      repo("Checkerboard-Rendering", "2026-12-13T10:00:00Z", true),
      repo("PayNow", "2026-12-12T12:00:00Z", true),
      repo("Shreyas-Pawar-Portfolio", "2026-12-13T18:00:00Z"),
    ];

    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        if (String(url).includes("/users/ShreyasP10/repos")) {
          return { ok: true, status: 200, json: async () => listed };
        }
        if (String(url).includes("/repos/ShreyasP10/Edge-Optimized-POS-Analytics")) {
          return { ok: true, status: 200, json: async () => edge };
        }
        return { ok: false, status: 404, json: async () => ({}) };
      }),
    );

    const result = await loadProjects();

    expect(result.source).toBe("live");
    expect(result.latestPush).toBe("2026-12-13T18:00:00Z");
    expect(result.contributions.map((project) => [project.name, project.pushed_at])).toEqual([
      ["Checkerboard-Rendering", "2026-12-13T10:00:00Z"],
      ["Edge-Optimized-POS-Analytics", "2026-12-12T09:00:00Z"],
      ["PayNow", "2026-12-12T12:00:00Z"],
    ]);
    // The portfolio repo is now a visible project; forks/hidden repos stay out.
    expect(result.projects.map((project) => project.name)).toContain("Shreyas-Pawar-Portfolio");
    expect(result.projects.map((project) => project.name)).not.toContain("Checkerboard-Rendering");
  });
});
