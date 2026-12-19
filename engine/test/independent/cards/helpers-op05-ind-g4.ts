/**
 * Shared scenery for the OP-05 independent tests, group 4. Public API only.
 * Every helper answers only the decision it names (OP-06 lesson): `pickOpt`, `pickCard` and
 * `payDonOnly` never answer anything else.
 */
import { queries, type InstanceId, type PlayerId } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';
import { act, decision } from '../helpers.ts';
import { choices, kind, cardOf } from './kit.ts';

export const SC = {
  /** OP01-012 Sai: Red, cost 2, 4000. */
  sai: 'OP01-012',
  /** OP01-023 Marco: Red, cost 3, 5000. */
  marco: 'OP01-023',
  /** OP01-018 Hajrudin: Red, cost 4, 6000. */
  hajrudin: 'OP01-018',
  /** OP02-006 Kingdew: Red, cost 5, 7000. */
  kingdew: 'OP02-006',
  /** OP02-007 Thatch: Red, cost 6, 8000. */
  thatch: 'OP02-007',
  /** OP02-020 LittleOars Jr.: Red, cost 7, 9000. */
  littleOars: 'OP02-020',
  /** OP01-010 Komachiyo: Red, cost 1, 3000. */
  komachiyo: 'OP01-010',
  /** OP02-097 Komille: Black, cost 1, 3000, vanilla. */
  komille: 'OP02-097',
  /** OP02-107 Doberman: Black, cost 2, 4000, vanilla. */
  doberman: 'OP02-107',
  /** OP03-087 Nero: Black, cost 3, 5000, vanilla. */
  nero: 'OP03-087',
  /** OP03-082 Kumadori: Black, cost 4, 6000, vanilla. */
  kumadori: 'OP03-082',
  /** OP03-085 Jabra: Black, cost 5, 7000, vanilla. */
  jabra: 'OP03-085',
  /** EB01-041 Crocus: Black, cost 6, 8000, vanilla. */
  crocus: 'EB01-041',
  /** OP18-090 Brook: Black, cost 7, 9000, vanilla. */
  brook: 'OP18-090',
  /** OP12-082 Issho: Black, cost 8, 10000, types Navy / Dressrosa, vanilla. */
  issho: 'OP12-082',
  /** OP01-076 Bellamy: Black?, cost 2, 4000, type Dressrosa, vanilla. */
  bellamy: 'OP01-076',
  /** OP13-085 Saint Jalmac: Black, cost 2, 4000, type Celestial Dragons, vanilla. */
  jalmac: 'OP13-085',
  /** OP10-093 Saint Homing: Black, cost 1, 0, Celestial Dragons ([Activate: Main] only). */
  homing: 'OP10-093',
  /** OP05-110 Holly: Yellow, cost 3, 5000, Animal / Sky Island, vanilla. */
  holly: 'OP05-110',
  /** OP05-111 Hotori: Yellow, cost 3, 3000, Sky Island ([On Play] only). */
  hotori: 'OP05-111',
  /** OP06-105 Genbo: Yellow, cost 3, 5000, Sky Island, vanilla. */
  genbo: 'OP06-105',
  /** OP02-060 Mohji: Blue, cost 1, 3000, vanilla filler. */
  mohji: 'OP02-060',
  /** P-015 Sunny-Kun: Red, cost 1, 3000, vanilla filler. */
  sunny: 'P-015',
  /** ST05-007 Gordon: Purple, cost 1, 3000, vanilla filler. */
  gordon: 'ST05-007',
  /** OP01-104 Speed: Purple Character, cost 2, "[Trigger] Play this card." */
  speed: 'OP01-104',
  /** OP04-096 Corrida Coliseum: Black Stage, cost 1 (passive only). */
  stage: 'OP04-096',
  /** ST01-001 Luffy: Red Leader, 5 Life (neutral opponent). */
  luffy: 'ST01-001',
  /** ST03-001 Crocodile: Blue Leader, 5 Life (neutral own Leader). */
  crocodile: 'ST03-001',
} as const;

export const cards = (g: TestGame, p: PlayerId, z: Parameters<TestGame['zone']>[1]) =>
  g.zone(p, z).map((c) => c.card);
export const sorted = (xs: string[]) => [...xs].sort();

/** Pick a named option in the pending choose decision. */
export function pickOpt(g: TestGame, id: string): void {
  act(g, { type: 'pick', choice: { option: id } });
}
export function optionIds(g: TestGame): string[] {
  return decision(g)?.options?.map((o) => o.id) ?? [];
}
/** Pick exactly one card instance (no `done`). */
export function pickCard(g: TestGame, inst: InstanceId): void {
  act(g, { type: 'pick', choice: inst });
}
export function pickCardId(
  g: TestGame,
  zonePlayer: PlayerId,
  z: Parameters<TestGame['zone']>[1],
  id: string,
): void {
  pickCard(g, g.find(zonePlayer, z, id));
}
export function offeredCards(g: TestGame): string[] {
  return sorted(choices(g).map((i) => cardOf(g, i) ?? '?'));
}
export function done(g: TestGame): void {
  act(g, { type: 'done' });
}
export function yes(g: TestGame): void {
  act(g, { type: 'optional', accept: true });
}
export function no(g: TestGame): void {
  act(g, { type: 'optional', accept: false });
}
/** Pay `n` DON!! (rest) from the active cost area, only while a DON!! class pick is pending. */
export function payDonOnly(g: TestGame, n: number): void {
  for (let i = 0; i < n; i++) {
    const p = g
      .legal()
      .find(
        (a) =>
          a.type === 'pick' &&
          typeof a.choice === 'object' &&
          'from' in a.choice &&
          a.choice.from === 'costActive',
      );
    if (!p) return;
    g.act(p);
  }
}
/** Answer an `order` decision with its first offer (only while one is pending). */
export function orderFirst(g: TestGame): void {
  while (kind(g) === 'order') g.act(g.legal().find((a) => a.type === 'order')!);
}
export const dump = (g: TestGame): string => {
  const d = decision(g);
  return `kind=${d?.kind} player=${d?.player} prompt=${d?.prompt} purpose=${d?.purpose} min=${d?.min} max=${d?.max} opts=${JSON.stringify(d?.options)}\n  ${g
    .legal()
    .slice(0, 14)
    .map((a) => JSON.stringify(a))
    .join('\n  ')}`;
};
export const don = (g: TestGame, p: PlayerId) => queries.don(g.state, p);
