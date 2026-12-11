import { describe, expect, it } from "vitest";
import { PRIVATE_PROJECTS } from "@/lib/site/privateProjects";
import { activityMonths, projectActivity, runsForYear, totalCommits } from "@/lib/site/stats";

describe("manual Stack activity periods", () => {
  it("includes the private timeline periods as manual activity", () => {
    const activity = projectActivity(PRIVATE_PROJECTS);
    const byName = new Map(activity.map((project) => [project.name, project]));

    expect(byName.get("stryva")?.manual).toBe(true);
    expect(runsForYear(byName.get("stryva")!, 2026)).toEqual([
      { start: 0, end: 2, commits: 3 },
      { start: 5, end: 6, commits: 2 },
      { start: 11, end: 11, commits: 1 },
    ]);
    expect(runsForYear(byName.get("samp-chat-in")!, 2026)).toEqual([
      { start: 0, end: 3, commits: 4 },
      { start: 5, end: 9, commits: 5 },
      { start: 11, end: 11, commits: 1 },
    ]);
    expect(runsForYear(byName.get("cropiq")!, 2026)).toEqual([
      { start: 3, end: 4, commits: 2 },
      { start: 9, end: 11, commits: 3 },
    ]);
  });

  it("does not count manual markers as real commits or running projects in gaps", () => {
    const activity = projectActivity(PRIVATE_PROJECTS);
    const months = new Map(activityMonths(activity).map((month) => [month.month, month]));

    expect(totalCommits(activity)).toBe(0);
    expect(months.get("2026-05")?.running).toBe(1); // CropIQ only; Stryva and Samp are between periods.
    expect(months.get("2026-08")?.running).toBe(1); // Samp.Chat.In only.
    expect(months.get("2026-12")?.running).toBe(3); // All three December contributions.
    expect(months.get("2026-01")?.started).toBe(2); // Stryva and Samp.Chat.In start in January.
  });
});
