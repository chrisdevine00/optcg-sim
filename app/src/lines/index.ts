/**
 * Which decks have board lessons, and which of them this browser has finished. Lessons belong to an
 * archetype (every Franky list shares them); a list that runs none of a lesson's cards is told so
 * on the Train page, and can still play the lesson.
 */
import { FRANKY_LESSONS } from './franky.ts';
import type { BoardLesson, LineLesson } from './types.ts';

const BY_ARCHETYPE: Record<string, readonly LineLesson[]> = {
  'OP18-021-franky': FRANKY_LESSONS,
};

export const lessonsFor = (archetypeId: string): readonly LineLesson[] =>
  BY_ARCHETYPE[archetypeId] ?? [];

export const lessonOf = (archetypeId: string, id: string): LineLesson | undefined =>
  lessonsFor(archetypeId).find((l) => l.id === id);

/** Every card id a lesson's position names (the page loads them before the board starts). */
export function lessonCardIds(lesson: BoardLesson): string[] {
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

export { finishedLessons, isFinished, LINES_KEY, markFinished } from './done.ts';
export type { LineLesson, LineStage, Lit } from './types.ts';
