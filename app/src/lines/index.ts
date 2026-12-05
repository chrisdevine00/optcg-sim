/**
 * Which decks have board lessons, and which of them this browser has finished. Lessons belong to an
 * archetype (every Franky list shares them); a list that runs none of a lesson's cards is told so
 * on the Train page, and can still play the lesson.
 */
import { FRANKY_LESSONS } from './franky.ts';
import type { LineLesson } from './types.ts';

const BY_ARCHETYPE: Record<string, readonly LineLesson[]> = {
  'OP18-021-franky': FRANKY_LESSONS,
};

export const lessonsFor = (archetypeId: string): readonly LineLesson[] =>
  BY_ARCHETYPE[archetypeId] ?? [];

export const lessonOf = (archetypeId: string, id: string): LineLesson | undefined =>
  lessonsFor(archetypeId).find((l) => l.id === id);

/** Every card id a lesson's position names (the page loads them before the board starts). */
export function lessonCardIds(lesson: LineLesson): string[] {
  const ids = new Set<string>();
  const add = (c: unknown): void => {
    if (typeof c === 'string') ids.add(c);
    else if (c && typeof c === 'object' && 'card' in c) ids.add((c as { card: string }).card);
  };
  for (const side of [lesson.scenario.p1, lesson.scenario.p2]) {
    add(side.leader);
    add(side.stage);
    for (const list of [side.hand, side.deck, side.life, side.characters, side.trash])
      for (const c of list ?? []) add(c);
  }
  return [...ids];
}

/** The lesson's cards a list does not run (card ids), so the page can say so. */
export const notInList = (lesson: LineLesson, main: readonly string[]): string[] =>
  lesson.cards.filter((id) => !main.includes(id));

// -----------------------------------------------------------------------------------------------
// Finished lessons, in this browser. Guarded: blocked storage must not break a lesson.
// -----------------------------------------------------------------------------------------------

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

export type { LineLesson, LineStage, Lit } from './types.ts';
