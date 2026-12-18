/**
 * Shared scenery for the OP-08 independent tests, group 3 (blind, from card text and rules only).
 * Every stat a test relies on is noted next to the card.
 */
import type { CardId } from '@optcg/engine';
import { act, cardIds, play } from '../helpers.ts';
import type { TestGame } from '../../fixtures/index.ts';

/** Leaders. */
export const LD = {
  /** OP02-001 Edward.Newgate: Red, 6 Life, types The Four Emperors / Whitebeard Pirates. */
  newgate: 'OP02-001',
  /** OP08-002 Marco: Blue/Red, 4 Life, type Whitebeard Pirates. Only an [Activate: Main]. */
  marco: 'OP08-002',
  /** ST04-001 Kaido: Purple, 5 Life, Animal Kingdom Pirates / The Four Emperors. Only an [Activate: Main]. */
  kaido: 'ST04-001',
  /** OP11-062 Charlotte Katakuri: Purple, 5 Life, Big Mom Pirates (its effects need DON!! −1). */
  katakuri: 'OP11-062',
  /** ST05-001 Shanks: Purple, 5 Life, FILM / The Four Emperors / Red-Haired Pirates. */
  shanks: 'ST05-001',
  /** ST03-001 Crocodile: Blue, 5 Life. */
  croc: 'ST03-001',
  /** ST01-001 Monkey.D.Luffy: Red, 5 Life. */
  luffy: 'ST01-001',
  /** OP07-079 Rob Lucci: Black, 5 Life, CP0 (its [When Attacking] is a "you may"). */
  lucciCp0: 'OP07-079',
  /** ST08-001 Monkey.D.Luffy: Black, 5 Life, Straw Hat Crew. */
  blackLuffy: 'ST08-001',
} as const;

/** Whitebeard Pirates cards (vanilla Characters unless noted). */
export const WB = {
  /** OP03-006 Speed Jil: Red, cost 4, 6000, type WB. */
  jil4: 'OP03-006',
  /** OP03-007 Namule: Red, cost 3, 5000, types Fish-Man / WB. */
  namule3: 'OP03-007',
  /** OP02-003 Atmos: Red, cost 4, 6000, type WB. */
  atmos4: 'OP02-003',
  /** OP02-006 Kingdew: Red, cost 5, 7000, type WB. */
  kingdew5: 'OP02-006',
  /** OP02-007 Thatch: Red, cost 6, 8000, type WB. */
  thatch6: 'OP02-007',
  /** OP13-049 Blenheim: Blue, cost 6, 7000, type WB. */
  blenheim6: 'OP13-049',
  /** OP16-004 Curiel: Red, cost 7, 8000, type WB. */
  curiel7: 'OP16-004',
  /** OP02-020 LittleOars Jr.: Red, cost 7, 9000, types Giant / Whitebeard Pirates Allies (includes "Whitebeard Pirates"). */
  oars7: 'OP02-020',
  /** OP01-023 Marco: Red, cost 3, 5000, type Former Whitebeard Pirates (includes "Whitebeard Pirates"). */
  marcoFormer3: 'OP01-023',
  /** OP08-055 Phoenix Brand: Blue Event, cost 4, type Former Whitebeard Pirates. */
  brand: 'OP08-055',
  /** OP08-056 Moby Dick: Blue Stage, cost 2, type WB. */
  mobyDick: 'OP08-056',
  /** OP08-053 Thank You...for Loving Me!!: Blue Event, cost 1, type WB. */
  thankYou: 'OP08-053',
} as const;

/** Non-WB, vanilla Characters by cost. */
export const NO = {
  /** OP02-060 Mohji: Blue, cost 1, 3000, Counter +1000, type Buggy Pirates. */
  mohji1: 'OP02-060',
  /** ST05-007 Gordon: Purple, cost 1, 3000, Counter +1000, type FILM. */
  gordon1: 'ST05-007',
  /** P-015 Sunny-Kun: Red, cost 1, 3000, Counter +1000. */
  sunny1: 'P-015',
  /** OP01-012 Sai: Red, cost 2, 4000, Counter +1000. */
  sai2: 'OP01-012',
  /** OP05-083 Sterry: Black, cost 2, 4000, Counter +1000, Goa Kingdom. */
  sterry2: 'OP05-083',
  /** OP02-116 Yamakaji: Black, cost 3, 5000, Counter +1000, Navy. */
  yamakaji3: 'OP02-116',
  /** ST06-013 T-Bone: Black, cost 3, 5000, Counter +1000, Navy. */
  tbone3: 'ST06-013',
  /** OP01-018 Hajrudin: Red, cost 4, 6000, Counter +1000. */
  hajrudin4: 'OP01-018',
  /** OP15-089 Franky: Black, cost 5, 6000, Counter +2000, Straw Hat Crew. */
  franky5: 'OP15-089',
  /** OP10-089 Nico Robin: Black, cost 6, 8000, Counter +1000, Straw Hat Crew / Dressrosa. */
  robin6: 'OP10-089',
  /** OP18-090 Brook: Black, cost 7, 9000, Counter +1000, Straw Hat Crew. */
  brook7: 'OP18-090',
  /** OP12-082 Issho: Black, cost 8, 10000, Counter +1000, Navy / Dressrosa. */
  issho8: 'OP12-082',
  /** OP12-005 Shiki: Red, cost 8, 10000, Counter +1000. */
  shiki8: 'OP12-005',
  /** OP05-044 John Giant: Blue, cost 8, 10000, Counter +1000, Giant / Navy. */
  johnGiant8: 'OP05-044',
  /** P-110 Monkey.D.Luffy: Blue, cost 7, 9000, Counter +1000, no effect. */
  luffyChar7: 'P-110',
} as const;

/** Animal Kingdom Pirates / Big Mom Pirates / CP scenery. */
export const AK = {
  /** OP08-060 King: Purple, cost 7, 8000, no Counter, AKP. */
  king7: 'OP08-060',
  /** ST04-004 King: Purple, cost 6, 7000, [On Play] DON!! −1 ... (name King). */
  king6: 'ST04-004',
  /** OP17-064 King: Purple, cost 9, 10000 (name King, too costly for OP08-059). Has effects. */
  king9: 'OP17-064',
  /** ST04-012 Page One: Purple, cost 4, 6000, Counter +1000, AKP, vanilla. */
  pageOne4: 'ST04-012',
  /** OP08-078 Ulti: Black, cost 4, 6000, Counter +1000, AKP, vanilla. */
  ulti4: 'OP08-078',
  /** OP11-089 Black Maria: Black, cost 5, 7000, Counter +1000, AKP, vanilla. */
  maria5: 'OP11-089',
  /** OP08-089 Basil Hawkins: Black, cost 7, 9000, Counter +1000, AKP / Hawkins Pirates, vanilla. */
  hawkins7: 'OP08-089',
  /** OP08-080 Queen: Black, cost 1, 2000, Counter +1000, AKP. */
  queen1: 'OP08-080',
  /** OP17-065 Queen: Purple, cost 9 (another card named Queen, has [On Play]). */
  queen9: 'OP17-065',
  /** OP01-107 Babanuki: Purple, cost 5, 7000, AKP / SMILE, vanilla. */
  babanuki5: 'OP01-107',
} as const;

export const BM = {
  /** OP08-070 Baron Tamago: Purple, cost 3, 4000, Blocker, Big Mom Pirates. */
  tamago: 'OP08-070',
  /** ST07-012 Baron Tamago: Yellow, cost 4, 6000, vanilla (same name, cost 4). */
  tamagoYellow4: 'ST07-012',
  /** OP08-071 Count Niwatori: Purple, cost 6, 7000, Big Mom Pirates. */
  niwatori: 'OP08-071',
  /** OP08-073 Viscount Hiyoko: Purple, cost 5, 6000, Big Mom Pirates. */
  hiyoko: 'OP08-073',
  /** OP08-072 Biscuit Warrior: Purple, cost 5, 5000, Blocker, Big Mom Pirates. */
  biscuit: 'OP08-072',
  /** OP08-065 Charlotte Smoothie: Purple, cost 7, 9000, Big Mom Pirates, vanilla. */
  smoothie7: 'OP08-065',
  /** OP11-078 Decuplets: Purple, cost 5, 6000, Big Mom Pirates, vanilla. */
  decuplets5: 'OP11-078',
} as const;

/** CP cards (types including "CP"), vanilla. */
export const CP = {
  /** OP03-082 Kumadori: Black, cost 4, 6000, CP9. */
  kumadori: 'OP03-082',
  /** OP03-087 Nero: Black, cost 3, 5000, CP9. */
  nero: 'OP03-087',
  /** OP03-084 Jerry: Black, cost 2, 4000, CP6. */
  jerry: 'OP03-084',
  /** OP07-089 Maha: Black, cost 6, 8000, CP0. */
  maha: 'OP07-089',
} as const;

export const fillN = (card: CardId, n: number): CardId[] => Array.from({ length: n }, () => card);

/** Pick a named option ("top", "bottom", ...) of the pending `choose`. */
export function pickOpt(g: TestGame, id: string): void {
  act(g, { type: 'pick', choice: { option: id } });
}

export const deckOf = (g: TestGame, p: 'p1' | 'p2' = 'p1') => cardIds(g, p, 'deck');
export const handOf = (g: TestGame, p: 'p1' | 'p2' = 'p1') => cardIds(g, p, 'hand').sort();
export const trashOf = (g: TestGame, p: 'p1' | 'p2' = 'p1') => cardIds(g, p, 'trash');
export const charsOf = (g: TestGame, p: 'p1' | 'p2' = 'p1') => cardIds(g, p, 'characters').sort();

/** Hand | deck (top first) | characters | trash, for outcome enumeration. */
export const snap = (g: TestGame) =>
  [
    handOf(g).join(','),
    deckOf(g).join(','),
    charsOf(g).join(','),
    trashOf(g).sort().join(','),
  ].join('|');

export { play };

/** p2 attacks `target` (a p1 card) with `attacker`; p1 neither blocks nor counters. Returns when the attack resolved. */
export function strike(g: TestGame, attacker: string, target: string): void {
  act(g, { type: 'attack', attacker, target });
  if (g.legal().some((a) => a.type === 'block')) act(g, { type: 'block', blocker: null });
  if (g.legal().some((a) => a.type === 'endCounter')) act(g, { type: 'endCounter' });
}

/** p2 attacks `target`; p1 blocks with `blocker`, then declines to counter. */
export function strikeBlocked(
  g: TestGame,
  attacker: string,
  target: string,
  blocker: string,
): void {
  act(g, { type: 'attack', attacker, target });
  act(g, { type: 'block', blocker });
  if (g.legal().some((a) => a.type === 'endCounter')) act(g, { type: 'endCounter' });
}

/** Pick the offered `choose` card whose card id is `card` (deck cards are offered by instance). */
export function pickCard(g: TestGame, card: CardId): void {
  const hit = g
    .legal()
    .flatMap((a) => (a.type === 'pick' && typeof a.choice === 'string' ? [a.choice] : []))
    .find((i) => g.card(i).card === card);
  if (!hit) throw new Error(`${card} is not offered`);
  act(g, { type: 'pick', choice: hit });
  if (g.legal().some((a) => a.type === 'done') && !g.legal().some((a) => a.type === 'pick'))
    act(g, { type: 'done' });
}

/** Answer any pending `order` decisions ("in any order") with the first listed option. */
export function settleOrder(g: TestGame): void {
  for (let i = 0; i < 10; i++) {
    const a = g.legal().find((x) => x.type === 'order');
    if (!a) return;
    g.act(a);
  }
}
