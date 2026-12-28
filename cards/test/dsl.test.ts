/**
 * The effect-script schema (effect-dsl.md E-D1): every registered script validates, its text hash
 * matches the card data it was written from (so changed upstream text fails CI until the script is
 * re-verified), and its printed keywords equal the verified override's (E-D7). The validator itself
 * is checked against hand-made good and bad scripts.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { CardScript } from '../src/dsl.ts';
import { textHash } from '../src/dsl.ts';
import { validateScript } from '../src/dsl-validate.ts';
import type { Card, SetFile } from '../src/schema.ts';
import { SCRIPTS } from '../effects/index.ts';
import { UNVERIFIED_SCRIPTED } from './unverified-scripted.ts';

const byId = new Map<string, Card>();
for (const f of readdirSync(new URL('../data/sets/', import.meta.url))) {
  const set = JSON.parse(
    readFileSync(new URL(`../data/sets/${f}`, import.meta.url), 'utf8'),
  ) as SetFile;
  for (const c of set.cards) byId.set(c.id, c);
}

const good: CardScript = {
  cardId: 'OP17-058',
  textHash: 'x',
  verified: { source: 'test', date: '2026-10-28' },
  abilities: [
    {
      id: 'shrink',
      kind: 'auto',
      when: ['whenAttacking', 'onOpponentAttack'],
      oncePerTurn: true,
      cost: [{ donMinus: 1 }],
      effect: [
        {
          do: {
            power: {
              target: { from: 'characters', owner: 'opponent', pick: { upTo: 1 }, bind: 't' },
              amount: -2000,
              duration: 'thisTurn',
            },
          },
        },
        { do: { ko: { from: 'characters', owner: 'opponent', filter: { ref: 't' } } } },
      ],
    },
  ],
};

const variant = (patch: (s: CardScript) => void): CardScript => {
  const s = structuredClone(good);
  patch(s);
  return s;
};

describe('validateScript', () => {
  it('accepts a well-formed script', () => {
    expect(validateScript(good)).toEqual([]);
  });

  it('rejects unknown keys, missing fields and bad values', () => {
    expect(validateScript({ ...good, extra: 1 })).not.toEqual([]);
    expect(validateScript(variant((s) => Reflect.deleteProperty(s, 'textHash')))).not.toEqual([]);
    const badDuration = variant((s) => {
      const a = s.abilities[0] as { effect: { do: { power: { duration: string } } }[] };
      a.effect[0]!.do.power.duration = 'forever';
    });
    expect(validateScript(badDuration).join()).toMatch(/duration/);
  });

  it('rejects a ref that no earlier selector binds, and an ifDid with no may', () => {
    const unbound = variant((s) => {
      const a = s.abilities[0] as { effect: unknown[] };
      a.effect.reverse();
    });
    expect(validateScript(unbound).join()).toMatch(/no earlier selector binds/);
    const noMay = variant((s) => {
      (s.abilities[0] as { effect: unknown[] }).effect.push({ ifDid: 'x', then: [] });
    });
    expect(validateScript(noMay).join()).toMatch(/no earlier "may"/);
  });

  it('requires exact picks inside costs (E-D6)', () => {
    const upTo = variant((s) => {
      (s.abilities[0] as { cost: unknown[] }).cost = [
        { trash: { from: 'hand', owner: 'you', pick: { upTo: 1 } } },
      ];
    });
    expect(validateScript(upTo).join()).toMatch(/must be "exactly"/);
    // M6b wave 1 G1: a trash cost from your own field runs as a removal with the cause `cost`
    // (the refusal of M6b-1 audit §5 is lifted for that shape); other field shapes stay refused.
    const costOf = (cost: unknown) =>
      variant((s) => {
        (s.abilities[0] as { cost: unknown[] }).cost = [cost];
      });
    expect(
      validateScript(costOf({ trash: { from: 'characters', owner: 'you', pick: { exactly: 1 } } })),
    ).toEqual([]);
    expect(
      validateScript(
        costOf({ trash: { from: 'characters', owner: 'opponent', pick: { exactly: 1 } } }),
      ).join(),
    ).toMatch(/owner must be "you"/);
    expect(
      validateScript(
        costOf({ trash: { from: ['hand', 'characters'], owner: 'you', pick: { exactly: 1 } } }),
      ).join(),
    ).toMatch(/not hand, characters/);
  });

  it('rejects vocabulary the runtime does not implement yet, and $-prefixed or duplicate ids', () => {
    const drawUpTo = variant((s) => {
      (s.abilities[0] as { effect: unknown[] }).effect.push({ do: { draw: 2, upTo: true } });
    });
    expect(validateScript(drawUpTo).join()).toMatch(/not implemented/);
    const dollar = variant((s) => (s.abilities[0]!.id = '$abc1234'));
    expect(validateScript(dollar).join()).toMatch(/must match/);
    const dup = variant((s) => s.abilities.push(structuredClone(s.abilities[0]!)));
    expect(validateScript(dup).join()).toMatch(/duplicate/);
  });
});

describe('validateScript rejects shapes the runtime would get wrong (M4a-07)', () => {
  const withStep = (step: unknown): CardScript =>
    variant((s) => {
      (s.abilities[0] as { effect: unknown[] }).effect = [step];
    });
  const bad: [string, unknown][] = [
    [
      'deck top to the trash',
      {
        do: {
          move: {
            what: { from: 'deckTop', owner: 'you', pick: { upTo: 1 } },
            to: { zone: 'trash' },
          },
        },
      },
    ],
    [
      'deck top to the bottom of Life',
      {
        do: {
          move: {
            what: { from: 'deckTop', owner: 'you', pick: { upTo: 1 } },
            to: { zone: 'life', position: 'bottom' },
          },
        },
      },
    ],
    [
      'deck top without "up to 1"',
      {
        do: {
          move: {
            what: { from: 'deckTop', owner: 'you', pick: { exactly: 2 } },
            to: { zone: 'life', position: 'top' },
          },
        },
      },
    ],
    [
      'trash to the deck with no position',
      {
        do: {
          move: { what: { from: 'trash', owner: 'you', pick: { upTo: 1 } }, to: { zone: 'deck' } },
        },
      },
    ],
    [
      'Characters to Life',
      {
        do: {
          move: {
            what: { from: 'characters', owner: 'you', pick: { upTo: 1 } },
            to: { zone: 'life' },
          },
        },
      },
    ],
    [
      'the top Life card to the deck',
      {
        do: {
          move: {
            what: { from: 'lifeTop', owner: 'you', pick: { upTo: 1 } },
            to: { zone: 'deck', position: 'top' },
          },
        },
      },
    ],
    [
      'a Life zone outside a move',
      { do: { ko: { from: 'lifeTop', owner: 'opponent', pick: { upTo: 1 } } } },
    ],
    [
      'a restriction on a player that is not a player restriction',
      { do: { restrict: { target: 'opponent', what: 'cannotAttack', duration: 'thisTurn' } } },
    ],
    [
      'a pick by groups',
      {
        do: {
          ko: {
            from: 'characters',
            owner: 'opponent',
            pick: { groups: [{ filter: { cost: { lte: 1 } }, upTo: 1 }] },
          },
        },
      },
    ],
    [
      'play from the opponent-visible Life',
      { do: { play: { what: { from: 'lifeTop', owner: 'you', pick: { upTo: 1 } } } } },
    ],
    [
      'mixed hand and Characters',
      {
        do: {
          move: {
            what: { from: ['hand', 'characters'], owner: 'you', pick: { upTo: 1 } },
            to: { zone: 'trash' },
          },
        },
      },
    ],
    ['draw up to', { do: { draw: 2, upTo: true } }],
    ['K.O. a Leader', { do: { ko: { from: 'leader', owner: 'opponent' } } }],
    [
      'power to a card in hand',
      {
        do: {
          power: { target: { from: 'hand', owner: 'you' }, amount: 1000, duration: 'thisTurn' },
        },
      },
    ],
    [
      'trash from the trash',
      { do: { trashFromHand: { from: 'trash', owner: 'you', pick: { exactly: 1 } } } },
    ],
    [
      "look at the opponent's deck and move it",
      { do: { lookAtTop: { n: 3, player: 'opponent', take: [], rest: 'bottomAnyOrder' } } },
    ],
  ];
  it.each(bad)('rejects %s', (_name, step) => {
    expect(validateScript(withStep(step))).not.toEqual([]);
  });

  it('accepts the implemented moves', () => {
    for (const step of [
      {
        do: {
          move: {
            what: { from: 'deckTop', owner: 'you', pick: { upTo: 1 } },
            to: { zone: 'life', position: 'top' },
          },
        },
      },
      {
        do: {
          move: {
            what: { from: 'trash', owner: 'you', pick: { upTo: 1 } },
            to: { zone: 'deck', position: 'bottom' },
          },
        },
      },
      {
        do: {
          move: {
            what: { from: 'characters', owner: 'any', pick: { upTo: 1 } },
            to: { zone: 'deck', position: 'bottom' },
          },
        },
      },
    ])
      expect(validateScript(withStep(step))).toEqual([]);
  });
});

describe('registered scripts', () => {
  const scripts = Object.values(SCRIPTS);

  it.each(scripts.map((s) => [s.cardId, s] as const))('%s validates', (_id, s) => {
    expect(validateScript(s)).toEqual([]);
  });

  it.each(scripts.map((s) => [s.cardId, s] as const))(
    '%s matches its verified card text and keywords',
    (id, s) => {
      const card = byId.get(id);
      expect(card, `${id} is not in the card data`).toBeDefined();
      expect(card!.verified, id).toBe(!UNVERIFIED_SCRIPTED.has(id) && card!.preview !== 'revealed');
      expect(s.textHash, `${id}: card text changed; re-verify the script`).toBe(
        textHash(card!.effectText, card!.triggerText),
      );
      expect([...(s.keywords ?? [])].sort()).toEqual([...card!.keywords].sort());
    },
  );

  it('files live at cards/effects/<SET>/<CARD-ID>.ts', () => {
    for (const s of scripts) {
      const card = byId.get(s.cardId)!;
      const file = new URL(`../effects/${card.set}/${s.cardId}.ts`, import.meta.url);
      expect(() => readFileSync(file)).not.toThrow();
    }
  });
});

describe('validateScript: modifier durations, empty filters and [Trigger] conditions (OP-13 BACKLOG)', () => {
  const sel = { from: 'characters', owner: 'opponent', pick: { upTo: 1 } };
  const withStep = (step: unknown): CardScript =>
    variant((s) => {
      (s.abilities[0] as { effect: unknown[] }).effect = [step];
    });
  const modifiers = (duration: unknown): [string, unknown][] => [
    ['power', { do: { power: { target: sel, amount: 1000, duration } } }],
    ['cost', { do: { cost: { target: sel, amount: 1, duration } } }],
    ['setBasePower', { do: { setBasePower: { target: sel, value: 0, duration } } }],
    ['grant', { do: { grant: { target: sel, keyword: 'Rush', duration } } }],
    ['negate', { do: { negate: { target: sel, duration } } }],
    ['restrict', { do: { restrict: { target: sel, what: 'cannotAttack', duration } } }],
  ];

  it.each(['turn', 'forever', '', 'untilEndOfTurn'])(
    'rejects an unknown duration %j on every modifier step',
    (du) => {
      for (const [name, step] of modifiers(du))
        expect(validateScript(withStep(step)).join(), name).toMatch(/duration/);
    },
  );

  it.each(['battle', 'thisTurn', 'untilEndOfOpponentsNextTurn', 'untilStartOfYourNextTurn'])(
    'accepts the duration %s on every modifier step',
    (du) => {
      for (const [name, step] of modifiers(du))
        expect(validateScript(withStep(step)), name).toEqual([]);
    },
  );

  it('rejects an empty filter: {} (it would match nothing), also nested', () => {
    const empty = (filter: unknown) =>
      withStep({ do: { ko: { from: 'characters', owner: 'opponent', filter } } });
    expect(validateScript(empty({})).join()).toMatch(/exactly one of/);
    expect(validateScript(empty({ all: [{}] })).join()).toMatch(/exactly one of/);
    expect(validateScript(empty({ not: {} })).join()).toMatch(/exactly one of/);
    expect(validateScript(empty({ cost: { lte: 3 } }))).toEqual([]);
  });

  it('accepts `conditions` on a [Trigger] (the runtime evaluates them)', () => {
    const s = variant((x) => {
      x.abilities = [
        {
          id: 'trig',
          kind: 'trigger',
          conditions: [{ yourTurn: true }],
          effect: [{ do: { draw: 1 } }],
        } as never,
      ];
    });
    expect(validateScript(s)).toEqual([]);
  });
});
