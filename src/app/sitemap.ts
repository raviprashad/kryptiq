import type { MetadataRoute } from "next";
import { modules } from "@/data/modules";
import { course, site } from "@/data/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "",
    "/products",
    "/services",
    "/courses",
    course.href,
    ...modules.map((m) => `${course.href}/modules/${m.slug}`),
    course.examHref,
    "/certifications",
    "/careers",
    "/contact",
    "/verify",
  ];
  return paths.map((path) => ({
    url: `${site.url}${path}`,
    changeFrequency: "monthly",
    priority: path === "" ? 1 : 0.7,
  }));
}
