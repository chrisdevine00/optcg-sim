/**
 * What the Learn pages show of a lesson at a glance: its card, what that is up against, the question
 * between them, and the one thing to do next in it. The lesson's own words are `curriculum.md`.
 */
import { DRILL_NAMES } from '../drills/types.ts';
import { isDone, type LessonInfo } from '../progress/derive.ts';
import type { LessonCode } from '../progress/types.ts';
import type { Lesson } from './lessons.ts';

/** What a side of the stage shows: a card's id, or one of the pictures the app ships. */
export type Pic = string | 'back' | 'don';

export interface Face {
  /** The lesson's own card, on the left. */
  card: string;
  /** What it is up against, on the right. */
  right: Pic;
  /** The lesson as a question, answered on the mat. */
  ask: string;
  /** What to keep from it, once it is done. */
  take: string;
}

/** Cards from the two starter decks the course is played with, so the pages load two small sets. */
export const FACES: Readonly<Record<LessonCode, Face>> = {
  L01: {
    card: 'ST21-001',
    right: 'back',
    ask: 'Where does every card go?',
    take: 'Nine places, and every card has its own.',
  },
  L02: {
    card: 'ST21-005',
    right: 'don',
    ask: 'What comes first in a turn?',
    take: 'Refresh, draw, DON!!, then your moves.',
  },
  L03: {
    card: 'ST21-015',
    right: 'don',
    ask: 'Pay with it, or hit harder?',
    take: 'A DON!! does one job a turn.',
  },
  L04: {
    card: 'ST21-006',
    right: 'ST22-004',
    ask: '5000 into 5000. Who wins?',
    take: 'Ties go to the attacker.',
  },
  L05: {
    card: 'ST21-007',
    right: 'ST22-014',
    ask: 'How do you stop 6000?',
    take: 'Block it, or get above it.',
  },
  L06: {
    card: 'ST21-016',
    right: 'back',
    ask: 'What is hiding in your Life?',
    take: 'A hit gives a card, or a [Trigger].',
  },
  L07: {
    card: 'ST22-003',
    right: 'ST21-015',
    ask: 'What do the bold words do?',
    take: '[Rush] attacks at once.',
  },
  L25: {
    card: 'ST22-006',
    right: 'ST21-017',
    ask: 'Is it still 8000?',
    take: 'Read the number it has now.',
  },
  L26: {
    card: 'ST21-010',
    right: 'ST22-008',
    ask: 'Who can this effect touch?',
    take: 'It reaches what its text says.',
  },
  L27: {
    card: 'ST21-011',
    right: 'ST22-008',
    ask: 'Can it help on their turn?',
    take: 'Leave a DON!! up, and it can.',
  },
  L08: {
    card: 'ST22-001',
    right: 'ST21-001',
    ask: 'Ready for a real game?',
    take: 'You can play a whole game.',
  },
  L18: {
    card: 'ST21-008',
    right: 'ST22-010',
    ask: 'Play it, or keep it?',
    take: 'Every card you play is a shield less.',
  },
  L10: {
    card: 'ST21-002',
    right: 'ST22-004',
    ask: 'Is this hit worth a card?',
    take: 'With Life to spare, a hit is a card.',
  },
  L09: {
    card: 'ST21-003',
    right: 'don',
    ask: 'Is any DON!! doing nothing?',
    take: 'Give it where it changes something.',
  },
  L11: {
    card: 'ST22-009',
    right: 'back',
    ask: 'How low can you go?',
    take: 'Life is there to be spent.',
  },
  L12: {
    card: 'ST21-004',
    right: 'back',
    ask: 'Keep five, or draw five?',
    take: 'Keep a hand that can start.',
  },
  L13: {
    card: 'ST21-013',
    right: 'ST22-011',
    ask: 'First, or second?',
    take: 'Second gets a card and a DON!! more.',
  },
  L14: {
    card: 'ST22-013',
    right: 'ST22-001',
    ask: 'Leader, or Character?',
    take: 'Early on, clear the attackers.',
  },
  L15: {
    card: 'ST21-017',
    right: 'ST22-001',
    ask: 'How many hits to win?',
    take: 'One hit more than they have Life.',
  },
  L16: {
    card: 'ST22-008',
    right: 'back',
    ask: 'What are they holding?',
    take: 'Count 2000 for every card in hand.',
  },
  L17: {
    card: 'ST21-012',
    right: 'ST22-013',
    ask: 'Can you win first?',
    take: 'The extra attack wins the race.',
  },
  L19: {
    card: 'ST21-009',
    right: 'ST21-001',
    ask: 'What does your Leader want?',
    take: 'Play to what your Leader does.',
  },
  L20: {
    card: 'ST22-004',
    right: 'ST22-008',
    ask: 'Can one card beat two?',
    take: 'One for two puts you ahead.',
  },
  L21: {
    card: 'ST22-014',
    right: 'ST22-009',
    ask: 'What is in the way?',
    take: 'Blocker first, then attack.',
  },
  L22: {
    card: 'ST22-002',
    right: 'ST22-001',
    ask: 'What is this deck after?',
    take: 'Know your plan before you draw.',
  },
  L23: {
    card: 'ST22-005',
    right: 'ST21-001',
    ask: 'What is the plan here?',
    take: 'Every deck needs its own plan.',
  },
  L24: {
    card: 'ST22-007',
    right: 'back',
    ask: 'What would you do over?',
    take: 'Fix one mistake at a time.',
  },
};

export interface Act {
  label: string;
  to: string;
  /** The word on the plate. */
  plate: 'Play' | 'Read' | 'Drill';
}

/** The next thing to do in a lesson: its scenes, then its drill, its games, or its words. */
export function nextAct(lesson: Lesson, info: LessonInfo): Act {
  const { rule, scenes } = info;
  if (lesson.code === 'L01' || lesson.code === 'L02')
    return { label: 'Play the tutorial', to: '/tutorial', plate: 'Play' };
  if (scenes && scenes.done < scenes.of)
    return {
      label: scenes.done > 0 ? 'Keep playing' : 'Play',
      to: `/learn/${lesson.id}/play`,
      plate: 'Play',
    };
  if (rule.kind === 'drill')
    return {
      label: `Drill: ${DRILL_NAMES[rule.drill]}`,
      to: `/drills/${rule.drill}`,
      plate: 'Drill',
    };
  if (rule.kind === 'games') return { label: 'Play Rookie', to: '/play?opp=rookie', plate: 'Play' };
  if (scenes)
    return {
      label: 'Play it again',
      to: `/learn/${lesson.id}/play?scene=first`,
      plate: 'Play',
    };
  return {
    label: isDone(info.status) ? 'Read it again' : 'Read',
    to: `/learn/${lesson.id}`,
    plate: 'Read',
  };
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
