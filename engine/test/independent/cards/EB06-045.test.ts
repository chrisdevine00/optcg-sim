/**
 * EB06-045 Nami (Black Character, cost 5, 1000, {East Blue}/{Straw Hat Crew}).
 * "[On Play] If your Leader has the {Straw Hat Crew} type, choose one of the following:
 *  • Play up to 2 Characters with 1000 power other than [Nami] from your trash.
 *  • Add up to 3 Characters with a cost of 4 or less from your trash to your hand."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  atMain,
  chars,
  choose,
  chooseNone,
  decision,
  hand,
  kind,
  offered,
  playFromHand,
  pos,
  trash,
  VN,
} from './helpers-st37-38.ts';
import { canFinish, choices, optionChoices } from './kit.ts';
import type { TestGame } from '../../fixtures/index.ts';

const ME = 'EB06-045';
const APOO = 'EB01-015'; // cost 1, 1000, [On Play] rest up to 1 opposing cost<=2
const GAIMON = 'EB02-012'; // cost 1, 1000, no automatic effect
const FUNK = 'EB01-044'; // cost 1, 1000, [Activate: Main] only
const NAMI1 = 'ST01-007'; // Nami, cost 1, 1000
const BIG1000 = 'EB01-061'; // cost 4, 1000
const EV = 'EB04-020'; // Event, cost 1
const C4 = VN.c4; // cost 4, 6000
const C5 = VN.c5; // cost 5, 7000

const mode = (g: TestGame, n: 0 | 1) => {
  expect(kind(g)).toBe('choose');
  const opts = optionChoices(g);
  expect(opts.length).toBe(2);
  act(g, { type: 'pick', choice: { option: opts[n]! } });
};

describe('EB06-045 mode 1: play from trash', () => {
  it('offers only 1000-power Characters not named [Nami]', () => {
    const g = pos({ hand: [ME], trash: [GAIMON, FUNK, NAMI1, C4, EV, VN.c1] });
    playFromHand(g, ME);
    mode(g, 0);
    expect(offered(g)).toEqual([FUNK, GAIMON].sort());
  });

  it('plays two at no cost, whatever their cost', () => {
    const g = pos({ hand: [ME], trash: [GAIMON, BIG1000, FUNK] });
    playFromHand(g, ME);
    mode(g, 0);
    choose(g, [at(g, 'p1', 'trash', GAIMON), at(g, 'p1', 'trash', FUNK)]);
    expect(atMain(g)).toBe(true);
    expect(chars(g).sort()).toEqual([ME, GAIMON, FUNK].sort());
    expect(trash(g)).toEqual([BIG1000]);
  });

  it('"up to 2": may play one or none', () => {
    const g = pos({ hand: [ME], trash: [GAIMON, FUNK] });
    playFromHand(g, ME);
    mode(g, 0);
    chooseNone(g);
    expect(chars(g)).toEqual([ME]);
    expect(atMain(g)).toBe(true);
  });

  it("the played cards' [On Play]s resolve after both have entered", () => {
    const g = pos({ hand: [ME], trash: [APOO, APOO] }, { characters: [VN.c1, VN.c2] });
    playFromHand(g, ME);
    mode(g, 0);
    choose(g, [at(g, 'p1', 'trash', APOO, 0), at(g, 'p1', 'trash', APOO, 1)]);
    expect(chars(g).filter((c) => c === APOO).length).toBe(2);
    for (let i = 0; i < 10 && !atMain(g); i++) {
      if (kind(g) === 'order') g.act(g.legal().find((a) => a.type === 'order')!);
      else if (kind(g) === 'optional') act(g, { type: 'optional', accept: true });
      else {
        const t = choices(g).find((c) => !g.card(c).rested);
        if (t) act(g, { type: 'pick', choice: t });
        if (canFinish(g) && decision(g)?.purpose !== 'cost' && !t) act(g, { type: 'done' });
      }
    }
    expect(g.zone('p2', 'characters').every((c) => c.rested)).toBe(true);
  });

  it('with a full Character area, each card played makes me trash one', () => {
    const g = pos({ hand: [ME], characters: [VN.c1, VN.c2, VN.c3, C4], trash: [GAIMON, FUNK] });
    playFromHand(g, ME);
    mode(g, 0);
    choose(g, [at(g, 'p1', 'trash', GAIMON), at(g, 'p1', 'trash', FUNK)]);
    for (let i = 0; i < 4 && kind(g) === 'choose'; i++) {
      const victim = choices(g).find((c) => [VN.c1, VN.c2].includes(g.card(c).card as never));
      choose(g, [victim!]);
    }
    expect(chars(g).sort()).toEqual([ME, VN.c3, C4, GAIMON, FUNK].sort());
    expect(trash(g).sort()).toEqual([VN.c1, VN.c2].sort());
  });
});

describe('EB06-045 mode 2: add to hand', () => {
  it('offers Characters of cost 4 or less, Nami included, not cost 5 or Events', () => {
    const g = pos({ hand: [ME], trash: [NAMI1, C4, C5, EV, VN.c1] });
    playFromHand(g, ME);
    mode(g, 1);
    expect(offered(g)).toEqual([NAMI1, C4, VN.c1].sort());
  });

  it('adds three and no more', () => {
    const g = pos({ hand: [ME], trash: [NAMI1, C4, VN.c1, VN.c2] });
    playFromHand(g, ME);
    mode(g, 1);
    choose(g, [at(g, 'p1', 'trash', NAMI1), at(g, 'p1', 'trash', C4), at(g, 'p1', 'trash', VN.c1)]);
    expect(atMain(g)).toBe(true);
    expect(hand(g).sort()).toEqual([NAMI1, C4, VN.c1].sort());
    expect(trash(g)).toEqual([VN.c2]);
    expect(chars(g)).toEqual([ME]);
  });

  it('"up to 3": may add none', () => {
    const g = pos({ hand: [ME], trash: [C4] });
    playFromHand(g, ME);
    mode(g, 1);
    chooseNone(g);
    expect(hand(g)).toEqual([]);
    expect(atMain(g)).toBe(true);
  });
});

describe('EB06-045 Leader condition', () => {
  it('a Leader without {Straw Hat Crew}: nothing is offered and nothing moves', () => {
    const g = pos({ leader: 'ST03-001', hand: [ME], trash: [GAIMON, C4] });
    playFromHand(g, ME);
    expect(atMain(g)).toBe(true);
    expect(trash(g).sort()).toEqual([GAIMON, C4].sort());
    expect(chars(g)).toEqual([ME]);
  });

  it('empty trash with the right Leader: resolves without harm', () => {
    const g = pos({ hand: [ME] });
    playFromHand(g, ME);
    for (let i = 0; i < 4 && !atMain(g); i++) {
      if (optionChoices(g).length) mode(g, 0);
      else chooseNone(g);
    }
    expect(atMain(g)).toBe(true);
    expect(chars(g)).toEqual([ME]);
  });
});
