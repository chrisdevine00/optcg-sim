/**
 * Shared scenery for the OP-07 independent tests, group 2. Public API and frozen fixtures only.
 */
import { type CardId, type PlayerSpec } from '@optcg/engine';
import { act, decision, fill, play as playPaid } from '../helpers.ts';
import { LEAD, myTurn, RED, side } from './kit.ts';
import type { TestGame } from '../../fixtures/index.ts';

export * from './kit.ts';

/** Vanilla scenery with the stats a test relies on (card data, no effect text, no [Trigger]). */
export const SC = {
  /** OP01-010 Komachiyo: Red, cost 1, 3000, Counter +1000. */
  c1p3: 'OP01-010',
  /** OP01-012 Sai: Red, cost 2, 4000, Counter +1000. */
  c2p4: 'OP01-012',
  /** OP01-023 Marco: Red, cost 3, 5000, Counter +1000. */
  c3p5: 'OP01-023',
  /** OP01-018 Hajrudin: Red, cost 4, 6000, Counter +1000. */
  c4p6: 'OP01-018',
  /** OP02-006 Kingdew: Red, cost 5, 7000, Counter +1000. */
  c5p7: 'OP02-006',
  /** OP02-007 Thatch: Red, cost 6, 8000, Counter +1000. */
  c6p8: 'OP02-007',
  /** OP02-020 LittleOars Jr.: Red, cost 7, 9000, Counter +1000. */
  c7p9: 'OP02-020',
  /** OP03-007 Namule: Red, cost 3, 5000, Counter +1000, types Fish-Man / Whitebeard Pirates. */
  fishC3: 'OP03-007',
  /** OP02-033 Jinbe: Green, cost 2, 4000, Counter +1000, types FILM / Fish-Man / Straw Hat Crew. */
  fishC2: 'OP02-033',
  /** OP13-029 Jinbe: Green, cost 6, 7000, Counter +2000, types FILM / Fish-Man / Straw Hat Crew. */
  fishC6: 'OP13-029',
  /** OP12-023 Kawamatsu: Green, cost 5, 6000, Counter +2000, types Fish-Man / Land of Wano / The Akazaya Nine. */
  fishC5: 'OP12-023',
  /** OP03-101 Camie: Yellow, cost 1, 3000, Counter +1000, type Merfolk. No effect. */
  camie: 'OP03-101',
  /** OP03-111 Charlotte Praline: Yellow, cost 3, 5000, Counter +1000, types The Sun Pirates / Merfolk. */
  merfolkC3: 'OP03-111',
  /** OP15-030 Hyouzou: Green, cost 5, 6000, Counter +2000, types Merfolk / Fish-Man Island. */
  merfolkC5: 'OP15-030',
  /** OP02-043 Roronoa Zoro: Green, cost 4, 6000, Counter +1000, FILM / Straw Hat Crew / Supernovas. */
  novaZoro: 'OP02-043',
  /** OP14-008 Scratchmen Apoo: Red, cost 3, 5000, Counter +1000, On-Air Pirates / Supernovas. */
  novaApoo: 'OP14-008',
  /** OP13-088 Terry Gilteo: Black, cost 5, 6000, Counter +2000, type Revolutionary Army. */
  raC5: 'OP13-088',
  /** EB05-041 Koala: Black, cost 2, 4000, Counter +1000, types Revolutionary Army / Dressrosa. */
  raC2: 'EB05-041',
  /** OP08-048 Sweetpea: Blue, cost 4, 6000, Counter +1000, type Amazon Lily. */
  amazon: 'OP08-048',
  /** OP16-112 Boa Hancock: Yellow, cost 6, 8000, Counter +1000, type Kuja Pirates. */
  kuja: 'OP16-112',
  /** OP05-021 Revolutionary Army HQ: Red Stage, cost 1 (only an [Activate: Main]). */
  stage1: 'OP05-021',
  /** EB02-009 Thousand Sunny: Red Stage, cost 2 (only an [Activate: Main]). */
  stage2: 'EB02-009',
} as const;

/** Leaders. */
export const LD = {
  /** ST01-001 Monkey.D.Luffy: Red, 5000, 5 Life, [Activate: Main] only. */
  luffy: LEAD.luffy,
  /** OP03-001 Portgas.D.Ace: Red, 5000, 4 Life, Whitebeard Pirates. Its effect needs an attack on it. */
  ace: 'OP03-001',
  /** OP11-021 Jinbe: Green, 5000, 5 Life, types Fish-Man / Straw Hat Crew; [End of Your Turn] only. */
  jinbeFish: 'OP11-021',
  /** OP11-022 Shirahoshi: Green/Yellow, 5000, types Merfolk / Fish-Man Island; cannot attack. */
  merfolk: 'OP11-022',
  /** ST01-001 as a leader with no Fish-Man / Merfolk type. */
  none: LEAD.luffy,
} as const;

export { fill };

/** p1's turn-3 Main Phase. `p1` merges over a 15-card deck and 4 Life; p2 defaults to a plain Red Leader. */
export function game(
  p1: Partial<PlayerSpec>,
  p2: Partial<PlayerSpec> = {},
  leader: string = LD.luffy,
  filler: CardId = RED,
): TestGame {
  return myTurn(
    side(leader, filler, { costArea: { active: 10, rested: 0 }, ...p1 }),
    side(LEAD.luffy, RED, p2),
  );
}

/** Play `card` from p1's hand, paying from active DON!!; leaves any effect decision pending. */
export function playCard(g: TestGame, id: CardId): void {
  playPaid(g, g.find('p1', 'hand', id));
}

export function pending(g: TestGame) {
  return decision(g);
}

export { act };

import { cardOf, choiceCards, choices } from './kit.ts';

/** The offered instance of a looked-at card (deck cards are not in a public zone meanwhile). */
export function offeredCard(g: TestGame, card: string): string {
  const hit = choices(g).find((i) => cardOf(g, i) === card);
  if (!hit) throw new Error(`${card} is not offered; offered: ${choiceCards(g)}`);
  return hit;
}

/** Card ids of p1's deck, top first. */
export function deckOf(g: TestGame, player: 'p1' | 'p2' = 'p1'): string[] {
  return g.zone(player, 'deck').map((c) => c.card);
}
