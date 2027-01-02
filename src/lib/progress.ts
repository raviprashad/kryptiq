export type ModuleProgress = {
  completed: boolean;
  score: number;
  total: number;
};

export type CourseProgress = Record<string, ModuleProgress>;

// Keep the original key for AI Security 101 so existing progress survives.
const keyFor = (courseSlug: string) =>
  courseSlug === "ai-security-101"
    ? "kryptiq:ai-security-101:progress"
    : `kryptiq:${courseSlug}:progress`;

const caches = new Map<string, CourseProgress>();

export function loadProgress(courseSlug = "ai-security-101"): CourseProgress {
  const cached = caches.get(courseSlug);
  if (cached) return cached;
  try {
    const raw = window.localStorage.getItem(keyFor(courseSlug));
    const parsed = raw ? (JSON.parse(raw) as CourseProgress) : {};
    const value = parsed && typeof parsed === "object" ? parsed : {};
    caches.set(courseSlug, value);
    return value;
  } catch {
    const value: CourseProgress = {};
    caches.set(courseSlug, value);
    return value;
  }
}

const EMPTY: CourseProgress = {};

export function serverProgressSnapshot(): CourseProgress {
  return EMPTY;
}

export function subscribeProgress(): () => void {
  return () => {};
}

export function saveModuleProgress(
  slug: string,
  progress: ModuleProgress,
  courseSlug = "ai-security-101",
) {
  try {
    const all = loadProgress(courseSlug);
    const existing = all[slug];
    // Keep the best score; completion sticks once achieved.
    all[slug] = {
      completed: progress.completed || Boolean(existing?.completed),
      score: Math.max(progress.score, existing?.score ?? 0),
      total: progress.total,
    };
    caches.set(courseSlug, all);
    window.localStorage.setItem(keyFor(courseSlug), JSON.stringify(all));
  } catch {
    // Progress is a convenience; never break the lesson if storage fails.
  }
}
