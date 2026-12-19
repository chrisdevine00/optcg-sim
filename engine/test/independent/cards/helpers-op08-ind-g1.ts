/**
 * Shared scenery for the OP-08 independent tests, group 1. Public API only.
 * Stats are repeated where a test relies on them.
 */
import { queries, type InstanceId, type PlayerId, type PlayerSpec } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';
import { decision } from '../helpers.ts';
import { choices, kind, myTurn, side, theirTurn } from './kit.ts';

export { LEAD, RED, VAN, BLUE, PURPLE } from './kit.ts';

/** Scenery that is not part of the group. All are vanilla (no text, no [Trigger]) unless said. */
export const SC = {
  /** ST01-003 Karoo: Red, cost 1, 3000, Counter +1000, types Animal / Alabasta. */
  karoo: 'ST01-003',
  /** OP08-009 Maria Onion Bear: Red, cost 3, 5000, Counter +1000, type Drum Kingdom. */
  maria: 'OP08-009',
  /** OP08-011 Musshuru: Red, cost 6, 8000, Counter +1000, types FILM / Drum Kingdom. */
  musshuru: 'OP08-011',
  /** OP08-027 Tristan: Green, cost 1, 3000, Counter +1000, type Minks. */
  tristan: 'OP08-027',
  /** OP08-035 BB: Green, cost 2, 4000, Counter +1000, type Minks. */
  bb: 'OP08-035',
  /** ST07-002 Charlotte Anana: Yellow, cost 1, 3000, Counter +1000, Big Mom Pirates. */
  anana: 'ST07-002',
  /** OP03-103 Bobbin: Yellow, cost 2, 4000, Counter +1000, Big Mom Pirates. */
  bobbin: 'OP03-103',
  /** OP08-065 Charlotte Smoothie: Purple, cost 7, 9000, Counter +1000, Big Mom Pirates. */
  smoothie: 'OP08-065',
  /** OP04-062 Bananagator: Purple, cost 5, 7000, Counter +1000, Animal. */
  banana: 'OP04-062',
  /** OP02-003 Atmos: Red, cost 4, 6000, Counter +1000, Whitebeard Pirates. */
  atmos2: 'OP02-003',
  /** OP09-049 Jozu: Blue, cost 4, 6000, Counter +1000, Whitebeard Pirates. */
  jozu4: 'OP09-049',
  /** OP02-006 Kingdew: Red, cost 5, 7000, Whitebeard Pirates. */
  kingdew: 'OP02-006',
  /** OP02-007 Thatch: Red, cost 6, 8000, Whitebeard Pirates. */
  thatch: 'OP02-007',
  /** OP01-012 Sai: Red, cost 2, 4000. */
  sai: 'OP01-012',
  /** OP01-023 Marco: Red, cost 3, 5000, Former Whitebeard Pirates. */
  marco: 'OP01-023',
  /** OP01-018 Hajrudin: Red, cost 4, 6000. */
  hajrudin: 'OP01-018',
  /** OP02-020 LittleOars Jr.: Red, cost 7, 9000. */
  littleOars: 'OP02-020',
  /** OP12-005 Shiki: Red, cost 8, 10000. */
  shiki8: 'OP12-005',
  /** OP01-010 Komachiyo: Red, cost 1, 3000. */
  komachiyo: 'OP01-010',
  /** OP13-049 Blenheim: Blue, cost 6, 7000, Counter +2000, Whitebeard Pirates. */
  blenheim: 'OP13-049',
  /** OP02-001 Edward.Newgate: Red Leader, 6000, 6 Life, The Four Emperors / Whitebeard Pirates. */
  newgateLeader: 'OP02-001',
  /** ST07-001 style filler Big Mom leader: OP11-062 Charlotte Katakuri, Purple, 5 Life, Big Mom Pirates. */
  katakuriLeader: 'OP11-062',
  /** ST04-001 Kaido: Purple Leader, 5 Life, Animal Kingdom Pirates / The Four Emperors. */
  kaidoLeader: 'ST04-001',
  /** ST03-001 Crocodile: Blue Leader, 5 Life, Baroque Works / Seven Warlords. */
  crocodile: 'ST03-001',
  /** ST01-001 Luffy: Red Leader (neutral opponent). */
  luffy: 'ST01-001',
} as const;

export function dump(g: TestGame): string {
  const d = decision(g);
  const acts = g
    .legal()
    .slice(0, 12)
    .map((a) => JSON.stringify(a))
    .join('\n  ');
  return `kind=${d?.kind} player=${d?.player} prompt=${d?.prompt} purpose=${d?.purpose} min=${d?.min} max=${d?.max}\n  ${acts}`;
}

export const don = (g: TestGame, p: PlayerId) => queries.don(g.state, p);
export const given = (g: TestGame, inst: InstanceId) => queries.card(g.state, inst).don;

export const hand = (g: TestGame, p: PlayerId) =>
  g
    .zone(p, 'hand')
    .map((c) => c.card)
    .sort();
export const trash = (g: TestGame, p: PlayerId) => g.zone(p, 'trash').map((c) => c.card);
export const board = (g: TestGame, p: PlayerId) => g.zone(p, 'characters').map((c) => c.card);

export { choices, kind, myTurn, theirTurn, side };
export type { PlayerSpec };

import { act } from '../helpers.ts';

/** Pick a named option (`top`, `bottom`, a mode id) in the pending choose decision. */
export function pickOpt(g: TestGame, id: string): void {
  act(g, { type: 'pick', choice: { option: id } });
}

/** Pick one card instance in the pending choose decision (no `done`). */
export function pickCard(g: TestGame, inst: InstanceId): void {
  act(g, { type: 'pick', choice: inst });
}

/** The option ids the pending choose decision offers. */
export function optionIds(g: TestGame): string[] {
  return decision(g)?.options?.map((o) => o.id) ?? [];
}

/**
 * Answer a run of `order` decisions so the cards end up in `wanted` order (card ids, first = the
 * first placed). Stops when the decision is no longer an `order`.
 */
export function orderCards(g: TestGame, wanted: string[]): void {
  const left = [...wanted];
  while (decision(g)?.kind === 'order') {
    const options = g.legal().filter((a) => a.type === 'order');
    const idx = left.length
      ? options.findIndex(
          (a) => a.type === 'order' && queries.card(g.state, a.first).card === left[0],
        )
      : 0;
    const pick = options[Math.max(idx, 0)]!;
    if (idx >= 0 && left.length) left.shift();
    g.act(pick);
  }
}

/** Like `side`, but the Leader may be a placement (for example with DON!! given). */
export function sideP(
  leader: PlayerSpec['leader'],
  filler: string,
  spec: Partial<PlayerSpec> = {},
): PlayerSpec {
  return { leader, life: Array(4).fill(filler), deck: Array(15).fill(filler), ...spec };
}
