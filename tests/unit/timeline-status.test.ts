import { describe, expect, it } from "vitest";
import {
  PINNED_STATUSES,
  statusesForEntry,
  timelineDisplayEntries,
  type CommitDayRepo,
} from "@/lib/site/timeline";
import type { TimelineEntry } from "@/timeline.config";

const ENTRY: TimelineEntry = {
  id: "test-project",
  status: "done",
  title: "Test project",
  text: "Test entry",
  project: "Test-Repo",
};

function repo(first: string | null, last: string | null): CommitDayRepo {
  return {
    days: last ? { [last]: 1 } : {},
    total: last ? 1 : 0,
    first,
    last,
    mode: "owner",
  };
}

const AS_OF = "2026-12-10";

describe("UT-05 · timeline status derivation", () => {
  it("marks a project as planned and in progress when both recent", () => {
    const repos = { "Test-Repo": repo("2026-12-06", "2026-12-08") };
    expect(statusesForEntry(ENTRY, AS_OF, repos).statuses).toEqual(["planned", "now"]);
  });

  it("marks a project as planned and done when only the start is recent", () => {
    const repos = { "Test-Repo": repo("2026-12-04", "2026-12-03") };
    expect(statusesForEntry(ENTRY, AS_OF, repos).statuses).toEqual(["planned", "done"]);
  });

  it("uses inclusive 7-day and 5-day boundaries", () => {
    expect(
      statusesForEntry(ENTRY, AS_OF, { "Test-Repo": repo("2026-12-03", "2026-12-05") }).statuses,
    ).toEqual(["planned", "now"]);
    expect(
      statusesForEntry(ENTRY, AS_OF, { "Test-Repo": repo("2026-12-02", "2026-12-04") }).statuses,
    ).toEqual(["done"]);
  });

  it("pins completed and in-progress projects regardless of commit recency", () => {
    const done = statusesForEntry(
      { ...ENTRY, project: "stryva", status: "now" },
      AS_OF,
      { stryva: repo("2026-12-09", "2026-12-09") },
    );
    expect(done.statuses).toEqual(["done"]);
    expect(PINNED_STATUSES.stryva).toBe("done");

    const progress = statusesForEntry(
      { ...ENTRY, project: "Asynchronous-Camera-Reprojection", status: "done" },
      AS_OF,
      {},
    );
    expect(progress.statuses).toEqual(["now"]);
  });

  it("falls back to the configured status without commit data", () => {
    expect(statusesForEntry(ENTRY, AS_OF, {}).statuses).toEqual(["done"]);
  });

  it("keeps duplicate planned and in-progress DOM ids unique", () => {
    const repos = { "Test-Repo": repo("2026-12-06", "2026-12-08") };
    const entries = timelineDisplayEntries([ENTRY], AS_OF, repos);
    expect(entries.map((entry) => entry.status)).toEqual(["planned", "now"]);
    expect(entries.map((entry) => entry.id)).toEqual(["test-project--planned", "test-project"]);
  });
});
