import { describe, expect, it } from "vitest";
import { PRIVATE_PROJECTS } from "@/lib/site/privateProjects";
import {
  activityMonths,
  isRecentRun,
  latestActivityTime,
  projectActivity,
  runsForYear,
  totalCommits,
} from "@/lib/site/stats";
import { contributionProjects, snapshotProjects } from "@/lib/site/github";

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

  it("marks only runs containing a commit from the last 30 days as recent", () => {
    const activity = projectActivity([...snapshotProjects(), ...contributionProjects()]);
    const byName = new Map(activity.map((project) => [project.name, project]));
    const latest = latestActivityTime(activity);
    const recentFlags = (name: string) =>
      runsForYear(byName.get(name)!, 2026).map((run) => isRecentRun(byName.get(name)!, 2026, run, latest));

    // Latest overall commit in the refreshed snapshot (Dec 2026 starts).
    expect(new Date(latest).toISOString().slice(0, 10)).toBe("2026-12-22");
    expect(recentFlags("samp-chat-in")).toEqual([false, false, true]);
    expect(recentFlags("stryva")).toEqual([false, false, true]);
    expect(recentFlags("cropiq")).toEqual([false, true]);
    expect(recentFlags("Checkerboard-Rendering").at(-1)).toBe(true);
    expect(recentFlags("Edge-Optimized-POS-Analytics").some(Boolean)).toBe(false); // 2026-11-09 is >30 days before 2026-12-21.
    expect(recentFlags("AURA-AGI").some(Boolean)).toBe(false); // 2026-10-15 is older than 30 days.
    expect(recentFlags("PayNow").some(Boolean)).toBe(false);

    const byTitle = new Map(activity.map((project) => [project.title, project]));
    expect(byTitle.get("Charger Watch")?.months["2026-12"]).toBeGreaterThan(0);
    expect(byTitle.get("Asynchronous Camera Reprojection")?.months["2026-12"]).toBeGreaterThan(0);
    expect(byTitle.get("Real-time PCB Defect Detection")?.months["2026-12"]).toBeGreaterThan(0);
  });
});
