import { describe, expect, it } from "vitest";
import { PRIVATE_PROJECTS } from "@/lib/site/privateProjects";

const APPROVED_COLLABORATORS = new Set(["Atharva Mahajan", "Maaz"]);

describe("UT-06 private project collaborators", () => {
  it("includes the four private projects", () => {
    expect(PRIVATE_PROJECTS.map((project) => project.name)).toEqual([
      "cropiq",
      "samp-chat-in",
      "dsa-practice",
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

    expect(collaborators.cropiq).toEqual(["Atharva Mahajan"]);
    expect(collaborators["samp-chat-in"]).toEqual(["Atharva Mahajan"]);
    expect(collaborators["dsa-practice"]).toEqual(["Atharva Mahajan"]);
    expect(collaborators.tactiq).toEqual(["Atharva Mahajan", "Maaz"]);
  });
});
