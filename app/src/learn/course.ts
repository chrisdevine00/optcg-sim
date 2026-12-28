/**
 * What the Learn pages show of a lesson at a glance: the card it wears, one line on what it is good
 * for, and the one thing to do next in it. The lesson's own words are `curriculum.md`.
 */
import { DRILL_NAMES } from '../drills/types.ts';
import { isDone, type LessonInfo } from '../progress/derive.ts';
import type { LessonCode } from '../progress/types.ts';
import type { Lesson } from './lessons.ts';

/** Cards from the two starter decks the course is played with, so the pages load two small sets. */
export const FACES: Readonly<Record<LessonCode, { card: string; line: string }>> = {
  L01: { card: 'ST21-001', line: 'What is on the table, and where it goes.' },
  L02: { card: 'ST21-005', line: 'Draw, take DON!!, play, attack, pass.' },
  L03: { card: 'ST21-015', line: 'Pay with it, or hit harder with it.' },
  L04: { card: 'ST21-014', line: 'Who can attack, whom, and who wins.' },
  L05: { card: 'ST21-007', line: 'Two ways to stop an attack.' },
  L06: { card: 'ST21-016', line: 'Hits give cards, and some bite back.' },
  L07: { card: 'ST22-003', line: 'The bold words on cards, in play.' },
  L25: { card: 'ST22-006', line: 'Printed number, or the number right now?' },
  L26: { card: 'ST21-010', line: 'Read whom an effect can touch.' },
  L27: { card: 'ST22-010', line: 'Your cards can work on their turn too.' },
  L08: { card: 'ST22-001', line: 'Put it together against Rookie.' },
  L18: { card: 'ST21-008', line: 'Every card you play is one less shield.' },
  L10: { card: 'ST21-002', line: 'When a hit is worth taking.' },
  L09: { card: 'ST21-003', line: 'Leave no DON!! doing nothing.' },
  L11: { card: 'ST22-009', line: 'Life is a hand you have not drawn yet.' },
  L12: { card: 'ST21-004', line: 'Keep this hand, or draw five new ones?' },
  L13: { card: 'ST21-013', line: 'What going first or second gives you.' },
  L14: { card: 'ST22-013', line: 'Hit the Leader, or clear the board?' },
  L15: { card: 'ST21-017', line: 'Count the hits. Find the win.' },
  L16: { card: 'ST22-008', line: 'What could they be holding?' },
  L17: { card: 'ST21-012', line: 'Attack now, and make them answer.' },
  L19: { card: 'ST21-009', line: 'Your Leader tells you how to play.' },
  L20: { card: 'ST22-004', line: 'One card that answers two.' },
  L21: { card: 'ST22-014', line: 'Clear the way before you swing.' },
  L22: { card: 'ST22-002', line: 'Play a deck the way its guide says.' },
  L23: { card: 'ST22-005', line: 'A plan for every deck you face.' },
  L24: { card: 'ST22-007', line: 'Games that stand up to a review.' },
};

export interface Act {
  label: string;
  to: string;
}

/** The next thing to do in a lesson: its scenes, then its drill, its games, or its words. */
export function nextAct(lesson: Lesson, info: LessonInfo): Act {
  const { rule, scenes } = info;
  if (lesson.code === 'L01' || lesson.code === 'L02')
    return { label: 'Play the tutorial', to: '/tutorial' };
  if (scenes && scenes.done < scenes.of)
    return {
      label: scenes.done > 0 ? 'Keep playing' : 'Play',
      to: `/learn/${lesson.id}/play`,
    };
  if (rule.kind === 'drill')
    return { label: `Drill: ${DRILL_NAMES[rule.drill]}`, to: `/drills/${rule.drill}` };
  if (rule.kind === 'games') return { label: 'Play Rookie', to: '/play?opp=rookie' };
  if (scenes) return { label: 'Play it again', to: `/learn/${lesson.id}/play?scene=first` };
  return { label: isDone(info.status) ? 'Read it again' : 'Read', to: `/learn/${lesson.id}` };
}

/** How far along a lesson is, in a few words. */
export function drillWords(info: LessonInfo): string {
  const { rule: r, scenes } = info;
  if (scenes && scenes.done < scenes.of) return `${scenes.done} of ${scenes.of} scenes`;
  if (r.kind === 'drill') {
    const name = DRILL_NAMES[r.drill];
    return info.best ? `${name}: best ${info.best.correct} of ${info.best.n}` : name;
  }
  if (scenes) return `${scenes.of} of ${scenes.of} scenes`;
  if (r.kind === 'tutorial') return 'Guided tutorial';
  if (r.kind === 'games') return 'Games against Rookie';
  return 'To read';
}
