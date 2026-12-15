/**
 * P-157 Monkey.D.Luffy (Black Character, cost 7, 6000, Counter +1000, {Elbaph}/{Four Emperors}/{Straw Hat Crew}).
 * "[On Play] You may trash 1 card from your hand: Play up to 1 {Elbaph} type Character card with a
 *  cost of 4 or less from your trash."
 *
 * Scenery ({Elbaph} Characters, printed cost / power; their +12 cost applies only on the field):
 * OP17-081 Gerd (Black, cost 2, 3000), OP17-080 Usopp (cost 2, 2000), OP18-091 Brogy (cost 4, 5000),
 * OP17-092 Brogy (cost 5, 5000).
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  atMain,
  canFinish,
  chars,
  choose,
  chooseNone,
  decline,
  hand,
  kind,
  offered,
  playFromHand,
  pos,
  trash,
  VN,
} from './helpers-st37-38.ts';

const L = 'P-157';
const GERD = 'OP17-081';
const USOPP = 'OP17-080';
const BROGY4 = 'OP18-091';
const BROGY5 = 'OP17-092';

/** Accept the "you may" and pay with `pay` if the engine asks which card to trash. */
function use(g: ReturnType<typeof pos>, pay: string) {
  expect(kind(g)).toBe('optional');
  accept(g);
  if (kind(g) === 'choose' && offered(g).includes(pay)) choose(g, [g.find('p1', 'hand', pay)]);
}

describe('P-157 Luffy', () => {
  it('trash 1 card from hand, then play an {Elbaph} Character with cost 4 or less from the trash (4 yes, 5 no, non-Elbaph no)', () => {
    const g = pos({ hand: [L, VN.c3], trash: [GERD, BROGY4, BROGY5, VN.c2, USOPP] }, {});
    playFromHand(g, L);
    use(g, VN.c3);
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p1');
    expect(offered(g)).toEqual([BROGY4, GERD, USOPP].sort());
  });

  it('plays the chosen card; the paid card goes to the trash', () => {
    const g = pos({ hand: [L, VN.c3], trash: [BROGY4] }, {});
    playFromHand(g, L);
    use(g, VN.c3);
    choose(g, [g.find('p1', 'trash', BROGY4)]);
    expect(chars(g).sort()).toEqual([BROGY4, L].sort());
    expect(trash(g)).toEqual([VN.c3]);
    expect(hand(g)).toEqual([]);
  });

  it('the card trashed as the cost may itself be an {Elbaph} card that is then played', () => {
    const g = pos({ hand: [L, GERD], trash: [] }, {});
    playFromHand(g, L);
    use(g, GERD);
    if (kind(g) === 'choose') choose(g, [g.find('p1', 'trash', GERD)]);
    expect(chars(g).sort()).toEqual([GERD, L].sort());
    expect(trash(g)).toEqual([]);
  });

  it('"you may": declining pays nothing and plays nothing', () => {
    const g = pos({ hand: [L, VN.c3], trash: [GERD] }, {});
    playFromHand(g, L);
    decline(g);
    expect(hand(g)).toEqual([VN.c3]);
    expect(chars(g)).toEqual([L]);
    expect(atMain(g)).toBe(true);
  });

  it('"up to 1": may play nothing (the card is already trashed)', () => {
    const g = pos({ hand: [L, VN.c3], trash: [GERD] }, {});
    playFromHand(g, L);
    use(g, VN.c3);
    chooseNone(g);
    expect(chars(g)).toEqual([L]);
    expect(trash(g).sort()).toEqual([GERD, VN.c3].sort());
  });

  it('empty hand: the cost cannot be paid', () => {
    const g = pos({ hand: [L], trash: [GERD] }, {});
    playFromHand(g, L);
    if (kind(g) === 'optional') {
      expect(g.legal().some((a) => a.type === 'optional' && a.accept)).toBe(false);
      decline(g);
    }
    expect(chars(g)).toEqual([L]);
  });

  it('no eligible card in trash: nothing is played', () => {
    const g = pos({ hand: [L, VN.c3], trash: [BROGY5, VN.c2] }, {});
    playFromHand(g, L);
    use(g, VN.c3);
    if (kind(g) === 'choose' && canFinish(g)) chooseNone(g);
    expect(chars(g)).toEqual([L]);
  });
});
