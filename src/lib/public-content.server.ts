import { getStore, seedStore } from "@/lib/store.server";
import type { Store } from "@/lib/content-types";

/**
 * Public pages read from the content store. If the database is briefly
 * unreachable, fall back to the seeded content so the public site stays up
 * (admin edits reappear once the store is reachable again).
 */
export async function publicStore(): Promise<Store> {
  try {
    return await getStore();
  } catch (error) {
    console.error("[kryptiq] Content store unavailable, serving seed", (error as Error).message);
    return seedStore();
  }
}

export const publishedCourses = (store: Store) =>
  store.courses.filter((c) => c.status === "published");

export const publishedCertifications = (store: Store) =>
  store.certifications.filter((c) => c.status === "published");
