import type { MetadataRoute } from "next";
import { snapshotProjects } from "@/lib/site/github";
import { projectPagePath } from "@/lib/site/projectPages";

const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://shreyas-pawar-portfolio.vercel.app"
).replace(/\/$/, "");

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: siteUrl,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${siteUrl}/3d`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    ...snapshotProjects().map((project) => ({
      url: `${siteUrl}${projectPagePath(project)}`,
      lastModified: project.pushed_at ? new Date(project.pushed_at) : new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
