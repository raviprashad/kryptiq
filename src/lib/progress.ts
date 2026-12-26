export type ModuleProgress = {
  completed: boolean;
  score: number;
  total: number;
};

export type CourseProgress = Record<string, ModuleProgress>;

const KEY = "kryptiq:ai-security-101:progress";

let cached: CourseProgress | null = null;

export function loadProgress(): CourseProgress {
  if (cached) return cached;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) {
      cached = {};
      return cached;
    }
    const parsed = JSON.parse(raw) as CourseProgress;
    cached = parsed && typeof parsed === "object" ? parsed : {};
    return cached;
  } catch {
    cached = {};
    return cached;
  }
}

const EMPTY: CourseProgress = {};

export function serverProgressSnapshot(): CourseProgress {
  return EMPTY;
}

export function subscribeProgress(): () => void {
  return () => {};
}

export function saveModuleProgress(slug: string, progress: ModuleProgress) {
  try {
    const all = loadProgress();
    const existing = all[slug];
    // Keep the best score; completion sticks once achieved.
    all[slug] = {
      completed: progress.completed || Boolean(existing?.completed),
      score: Math.max(progress.score, existing?.score ?? 0),
      total: progress.total,
    };
    cached = all;
    window.localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    // Progress is a convenience; never break the lesson if storage fails.
  }
}
