import type { MetadataRoute } from "next";
import { site } from "@/data/site";
import { publicStore, publishedCourses } from "@/lib/public-content.server";
import { insights } from "@/data/insights";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const store = await publicStore();
  const paths = [
    "",
    "/products",
    "/services",
    "/courses",
    ...publishedCourses(store).flatMap((c) => [
      `/courses/${c.slug}`,
      ...c.modules.map((m) => `/courses/${c.slug}/modules/${m.slug}`),
      `/courses/${c.slug}/exam`,
    ]),
    "/certifications",
    "/insights",
    ...insights.map((a) => `/insights/${a.slug}`),
    "/about",
    "/careers",
    "/contact",
    "/faq",
    "/security",
    "/privacy",
    "/terms",
    "/verify",
  ];
  return paths.map((path) => ({
    url: `${site.url}${path}`,
    changeFrequency: "monthly",
    priority: path === "" ? 1 : 0.7,
  }));
}
