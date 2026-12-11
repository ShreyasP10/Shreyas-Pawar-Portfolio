import { describe, expect, it } from "vitest";
import { PRIVATE_PROJECTS } from "@/lib/site/privateProjects";

const APPROVED_COLLABORATORS = new Set(["Atharva Mahajan", "Maaz"]);

describe("UT-06 private project collaborators", () => {
  it("includes the four private projects", () => {
    expect(PRIVATE_PROJECTS.map((project) => project.name)).toEqual([
      "cropiq",
      "samp-chat-in",
      "stryva",
      "tactiq",
    ]);
  });

  it("only lists approved collaborators", () => {
    for (const project of PRIVATE_PROJECTS) {
      for (const collaborator of project.collaborators ?? []) {
        expect(APPROVED_COLLABORATORS.has(collaborator.name)).toBe(true);
      }
    }
  });

  it("attributes the projects to the correct collaborators", () => {
    const collaborators = Object.fromEntries(
      PRIVATE_PROJECTS.map((project) => [
        project.name,
        (project.collaborators ?? []).map((collaborator) => collaborator.name),
      ]),
    );

    expect(collaborators.cropiq).toEqual(["Atharva Mahajan", "Maaz"]);
    expect(collaborators["samp-chat-in"]).toEqual(["Atharva Mahajan"]);
    expect(collaborators.stryva).toEqual(["Atharva Mahajan"]);
    expect(collaborators.tactiq).toEqual(["Atharva Mahajan", "Maaz"]);
  });

  it("names Stryva as the desktop DSA app and carries GitHub profile images", () => {
    const byName = new Map(PRIVATE_PROJECTS.map((project) => [project.name, project]));

    expect(byName.get("stryva")?.title).toBe("Stryva");
    expect(byName.get("stryva")?.category).toBe("Desktop");
    expect(byName.get("stryva")?.description).toContain("DSA practice desktop app");
    expect(byName.get("cropiq")?.category).toBe("Mobile");

    for (const project of PRIVATE_PROJECTS) {
      for (const collaborator of project.collaborators ?? []) {
        expect(collaborator.avatar).toMatch(/^https:\/\/avatars\.githubusercontent\.com\//);
      }
    }
  });
});
