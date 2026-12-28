/** The deck lines finished in this browser. Guarded: blocked storage must not break a lesson. */
export const LINES_KEY = 'optcg.lines.v1';

export function finishedLessons(): string[] {
  try {
    const raw = window.localStorage.getItem(LINES_KEY);
    const p = raw ? (JSON.parse(raw) as { done?: unknown }) : null;
    return Array.isArray(p?.done) ? p.done.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function markFinished(archetypeId: string, lessonId: string): void {
  try {
    const key = `${archetypeId}/${lessonId}`;
    const done = finishedLessons();
    if (done.includes(key)) return;
    window.localStorage.setItem(LINES_KEY, JSON.stringify({ done: [...done, key] }));
  } catch {
    /* the lesson still counts for this visit */
  }
}

export const isFinished = (done: readonly string[], archetypeId: string, lessonId: string) =>
  done.includes(`${archetypeId}/${lessonId}`);
