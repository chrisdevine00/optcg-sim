/**
 * Shared scenery for the EB-01 independent tests, group 3 (EB01-020, -038, -047, -052).
 * Public API, frozen fixtures and ./kit.ts only. Each helper answers one kind of decision.
 */
import type { InstanceId, PlayerId } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';
import { donOf } from './kit.ts';
import {
  accept,
  act,
  attack,
  choose,
  decision,
  finishBattle,
  game,
  gameTheirs,
  kind,
  LD,
  offeredCards,
  passBlock,
  play,
  VN,
} from './helpers-eb01-ind-g2.ts';

export * from './helpers-eb01-ind-g2.ts';

/** Leaders as scenery. */
export const LD3 = {
  /** ST02-001 Eustass"Captain"Kid: Green, 5000, 5 Life, {Kid Pirates}/{Supernovas}. [Activate: Main] only. */
  supernovas: 'ST02-001',
  /** ST03-001 Crocodile: Blue, 5000, 5 Life, {Baroque Works}/{Seven Warlords}. [Activate: Main] only. */
  baroque: 'ST03-001',
  /** ST05-001 Shanks: Purple, no Supernovas, no Baroque Works. */
  neutral: 'ST05-001',
  /** ST01-001 Luffy: Red, {Straw Hat Crew}/{Supernovas}. */
  luffy: LD.luffy,
} as const;

/** Extra Characters used as scenery. */
export const CH = {
  /** OP02-060 Mohji: Blue, cost 1, 3000. Vanilla. */
  blue1: VN.mohji,
  /** ST05-007 Gordon: Purple, cost 1, 3000. Vanilla. */
  purple1: VN.gordon,
  /** P-015 Sunny-Kun: Red, cost 1, 3000. Vanilla. */
  red1: VN.c1,
  /** OP01-012 Sai: Red, cost 2, 4000. Vanilla. */
  red2: VN.c2,
  /** OP01-023 Marco: Red, cost 3, 5000. Vanilla. */
  red3: VN.c3,
  /** OP01-018 Hajrudin: Red, cost 4, 6000. Vanilla. */
  red4: VN.c4,
  /** ST09-007 Shinobu: Yellow, cost 3, 2000, [Blocker]. */
  blocker: 'ST09-007',
} as const;

/** Answer the pending DON!! −N / "you may" prompt of an Event: yes if asked as `optional`. */
export function yesIfOptional(g: TestGame): void {
  if (kind(g) === 'optional') accept(g);
}

/** Pay each pending `cost` pick with active DON!! (the Event's own cost and any DON!! −N), nothing else. */
export function payCosts(g: TestGame, who: PlayerId): void {
  for (let i = 0; i < 12; i++) {
    const d = decision(g);
    if (!d || d.kind !== 'choose' || d.player !== who || d.purpose !== 'cost') return;
    const pay = g
      .legal()
      .find(
        (a) =>
          a.type === 'pick' &&
          typeof a.choice === 'object' &&
          'from' in a.choice &&
          a.choice.from === 'costActive',
      );
    if (!pay) {
      if (g.legal().some((a) => a.type === 'done')) act(g, { type: 'done' });
      return;
    }
    g.act(pay);
  }
}

/** Activate the Event `card` as a [Counter]; pay its cost and a DON!! −N cost; stop at the next effect decision. */
export function counterWith(g: TestGame, card: InstanceId): void {
  const who = g.decider;
  const a = g
    .legal()
    .find((x) => (x.type === 'activate' || x.type === 'counter') && x.card === card);
  if (!a) throw new Error('Event cannot be used as a Counter now');
  g.act(a);
  for (let i = 0; i < 6; i++) {
    yesIfOptional(g);
    payCosts(g, who);
    if (kind(g) !== 'optional') break;
  }
}

export const canCounter = (g: TestGame, card: InstanceId): boolean =>
  kind(g) === 'counter' &&
  g.legal().some((x) => (x.type === 'activate' || x.type === 'counter') && x.card === card);

export const don3 = (g: TestGame, p: PlayerId) => donOf(g, p);

export { act, attack, choose, finishBattle, game, gameTheirs, offeredCards, passBlock, play };
