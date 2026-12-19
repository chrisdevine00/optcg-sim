/**
 * Shared scenery for the OP-05 independent tests, group 3 (blind: card text and rules only).
 * Every stat a test relies on is noted next to the card. Public API and frozen fixtures only.
 *
 * Decision helpers answer ONE kind of decision each (a lesson from OP-06): `pickN` answers a pick
 * for N cards, `payHand` pays a hand cost; nothing here accepts an `optional` on its own.
 */
import type { CardId, InstanceId, PlayerSpec } from '@optcg/engine';
import { act, blockers, decision, play as playPaid, takeMost } from '../helpers.ts';
import { choices, donOnField, kind, LEAD, myTurn, PURPLE, RED, side, theirTurn } from './kit.ts';
import type { TestGame } from '../../fixtures/index.ts';

export * from './kit.ts';

export const LD = {
  /** ST04-001 Kaido: Purple, 5000, 5 Life; only an [Activate: Main]. */
  purple: 'ST04-001',
  /** ST10-003 Eustass"Captain"Kid: Purple/Red, 5000, Kid Pirates; own effects need an attack or 4+ Life. */
  kidLeader: 'ST10-003',
  /** ST03-001 Crocodile: Blue, 5000, 5 Life, mono-coloured; [Activate: Main] only. */
  blue: 'ST03-001',
  /** OP08-002 Marco: Blue/Red, 5000, multicoloured; [DON!! x1][Activate: Main] only. */
  multi: 'OP08-002',
  /** ST08-001 Monkey.D.Luffy: Black, 5000, Straw Hat Crew. */
  black: 'ST08-001',
  /** OP05-060 Monkey.D.Luffy: Purple, 5000, 5 Life (card under test). */
  luffy60: 'OP05-060',
} as const;

export const SC = {
  /** ST05-007 Gordon: Purple, cost 1, 3000, FILM. */
  g1: 'ST05-007',
  /** OP01-012 Sai: Red, cost 2, 4000. */
  c2: 'OP01-012',
  /** OP01-023 Marco: Red, cost 3, 5000. */
  c3: 'OP01-023',
  /** OP01-018 Hajrudin: Red, cost 4, 6000. */
  c4: 'OP01-018',
  /** OP02-006 Kingdew: Red, cost 5, 7000. */
  c5: 'OP02-006',
  /** OP02-007 Thatch: Red, cost 6, 8000. */
  c6: 'OP02-007',
  /** OP02-020 LittleOars Jr.: Red, cost 7, 9000. */
  c7: 'OP02-020',
  /** ST02-011 Heat: Green, cost 2, 4000, Kid Pirates, vanilla. */
  heat: 'ST02-011',
  /** OP01-053 Wire: Green, cost 2, 4000, Kid Pirates, vanilla. */
  wire: 'OP01-053',
  /** ST24-002 Kid & Killer: Green, cost 2, Kid Pirates / Supernovas (name is not [Killer]). */
  kidKiller: 'ST24-002',
  /** ST02-012 Bepo: Green, cost 1, 3000, Heart Pirates / Minks, vanilla. */
  bepo: 'ST02-012',
  /** OP01-045 Jean Bart: Green, cost 4, 6000, Heart Pirates, vanilla. */
  jeanBart: 'OP01-045',
  /** OP09-063 Usopp: Purple, cost 4, 6000, Straw Hat Crew, vanilla. */
  usoppP6: 'OP09-063',
  /** OP05-065 San-Gorou: Purple, cost 6, 8000, Straw Hat Crew, vanilla. */
  sanGorou8: 'OP05-065',
  /** ST08-011 Monkey.D.Luffy: Black, cost 3, 5000, Straw Hat Crew, vanilla. */
  luffyBlack5: 'ST08-011',
  /** ST38-007 Miss.MerryChristmas(Drophy): Blue, cost 3, 2000, Baroque Works, [Blocker]; [On K.O.] only. */
  sunday: 'ST38-007',
  /** ST38-014 Mr.9: Black, cost 4, 6000, Baroque Works, vanilla. */
  mr9c4: 'ST38-014',
  /** OP13-085 Saint Jalmac: Black, cost 2, 4000, Celestial Dragons, vanilla. */
  jalmac: 'OP13-085',
  /** OP05-083 Sterry: Black, cost 2, 4000, Goa Kingdom, vanilla. */
  sterry: 'OP05-083',
  /** OP02-116 Yamakaji: Black, cost 3, 5000, Navy, vanilla. */
  yamakaji: 'OP02-116',
  /** OP03-088 Fukurou: Black, cost 3, 3000, CP9; cannot be K.O.'d by effects; [Blocker]. */
  fukurou: 'OP03-088',
} as const;

export const fillN = (card: CardId, n: number): CardId[] => Array.from({ length: n }, () => card);

/** p1's Main Phase. Defaults: Purple Leader, 5 active DON!! (5 in the DON!! deck), Purple filler. */
export function mine(
  p1: Partial<PlayerSpec> = {},
  p2: Partial<PlayerSpec> = {},
  leader: string = LD.purple,
  filler: CardId = PURPLE,
): TestGame {
  return myTurn(
    side(leader, filler, { costArea: { active: 5, rested: 0 }, ...p1 }),
    side(LEAD.luffy, RED, p2),
  );
}

/** p2's Main Phase (p1 defends). */
export function theirs(
  p1: Partial<PlayerSpec> = {},
  p2: Partial<PlayerSpec> = {},
  leader: string = LD.purple,
  filler: CardId = PURPLE,
): TestGame {
  return theirTurn(
    side(leader, filler, { costArea: { active: 5, rested: 0 }, ...p1 }),
    side(LEAD.luffy, RED, p2),
  );
}

/** Play a card from p1's hand by card id, paying from active DON!!. */
export function playCard(g: TestGame, id: CardId): void {
  playPaid(g, g.find('p1', 'hand', id));
}

export const handIds = (g: TestGame, p: 'p1' | 'p2' = 'p1') =>
  g
    .zone(p, 'hand')
    .map((c) => c.card)
    .sort();
export const trashIds = (g: TestGame, p: 'p1' | 'p2' = 'p1') =>
  g.zone(p, 'trash').map((c) => c.card);
export const deckIds = (g: TestGame, p: 'p1' | 'p2' = 'p1') => g.zone(p, 'deck').map((c) => c.card);
export const charIds = (g: TestGame, p: 'p1' | 'p2' = 'p1') =>
  g
    .zone(p, 'characters')
    .map((c) => c.card)
    .sort();

/** Pick the first `n` offered card instances of the pending `choose` (a pick for N cards, nothing else). */
export function pickN(g: TestGame, n: number): InstanceId[] {
  const picked: InstanceId[] = [];
  for (let i = 0; i < n; i++) {
    const first = choices(g)[0];
    if (!first) throw new Error('nothing to pick');
    act(g, { type: 'pick', choice: first });
    picked.push(first);
  }
  if (kind(g) === 'choose' && g.legal().some((a) => a.type === 'done') && choices(g).length === 0)
    act(g, { type: 'done' });
  return picked;
}

/** Answer pending `order` decisions with the first listed option. */
export function settleOrder(g: TestGame): void {
  for (let i = 0; i < 10; i++) {
    const a = g.legal().find((x) => x.type === 'order');
    if (!a) return;
    g.act(a);
  }
}

/** Opponent's Leader attacks `target`, no block, then the Counter Step is left open. */
export function oppAttack(g: TestGame, attacker: InstanceId, target: InstanceId): void {
  act(g, { type: 'attack', attacker, target });
}

/** If an "up to" pick with no (or optional) candidates is still open, finish it with `done`. */
export function finishIfAsked(g: TestGame): void {
  if (kind(g) === 'choose' && g.legal().some((a) => a.type === 'done')) act(g, { type: 'done' });
}

export { act, blockers, donOnField, decision, takeMost };
