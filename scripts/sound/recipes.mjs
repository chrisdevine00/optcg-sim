// A sound = takes; a take = {L:[layers], room:[seconds, wet dB], drive, len, out}
// A layer = [file, {at, from, dur, rate, g(dB), hp, lp, in, out, rev}]
const C = (n) => `kenney/kenney_casinoaudio__Audio__${n}`,
  I = (n) => `kenney/kenney_impactsounds__Audio__impact${n}`,
  R = (n) => `kenney/kenney_rpgaudio__Audio__${n}`,
  V = (n) => `kenney/kenney_voiceoverfighter__Audio__${n}`,
  W = (n) => `second/Micro Pack - Organic Wooshes__${n}`,
  M = (n) => `second/Micro Pack - Chairmat__${n}`,
  K = (n) => `second/Micro Pack - Kitchen Knives__${n}`,
  B = (n) => `second/bb - Books, Paper, Writing (Jan 2021)__${n}`,
  X = (n) => `second/sci-fi-sounds__Audio__${n}`,
  D = (n) => `vcsl/${n}`;
const T = (f, o = {}) => [f, o];
const one = (f, o = {}, p = {}) => ({ L: [T(f, o)], ...p });
const BD = (n) => D(`Bass Drum 1__BDrumNew_hit_v7_rr${n}_Sum`),
  BF = D('Bass Drum 2__bassdrum_hit_ff'),
  BM = D('Bass Drum 2__bassdrum_hit_f'),
  TH = (n) => D(`Mallet__TomH_HitM_v4_rr${n}_Mid`),
  TL = (n) => D(`Mallet__TomL_HitM_v4_rr${n}_Mid`),
  TI = (n) => D(`Hit__Timpani${n}_Hit_v4_rr1_Sum`),
  ROLL = D('Roll__Timpani2_Roll_v5_rr1_Sum'),
  FM = (n) => D(`Frame Drum__HDrumL_HitMuted_v3_rr${n}_Sum`),
  FL = (n) => D(`Frame Drum__HDrumL_Hit_v3_rr${n}_Sum`),
  CS = (n) => D(`Clash Cymbals 1__cymbal_crash1_short${n}`),
  CF = D('Clash Cymbals 2__cymbal_crash2_fff1'),
  CM = D('Clash Cymbals 1__cymbal_crash1_mf1'),
  GF = D('Gong 1__gong_f'),
  GG = D('Gong 1__gong_fff'),
  AN = (n) => D(`Anvil__Anvil_Hit${n}_v3_rr1_Mid`),
  BR = D('Brake Drum__BrakeDrum1_Hammer_v3_rr1_Mid');
export const LOUD = {
  shuffle: -21,
  deal: -22,
  draw: -23,
  place: -19,
  flip: -21,
  don: -22,
  rest: -24,
  dicePick: -24,
  diceThrow: -22,
  diceHit: -19,
  diceSettle: -22,
  attack: -18,
  hit: -15,
  turn: -20,
  hitThem: -13.5,
  hitMe: -13,
  block: -15,
  counter: -16,
  ko: -11.5,
  effect: -19,
  trigger: -15,
  myTurn: -15,
  theirTurn: -17,
  step: -20,
  notYet: -22,
  win: -14,
  loss: -16,
};
export const REAL = {
  // Playing cards, as recorded at a table
  cards: {
    shuffle: [one(C('cardShuffle'), {}, { len: 2.6, out: 0.3 })],
    deal: [
      {
        L: [0, 0.13, 0.26, 0.39, 0.52].map((at, i) =>
          T(C('cardSlide' + [1, 3, 5, 2, 6][i]), { at, g: -i * 0.5, trim: 1 }),
        ),
        len: 1,
        out: 0.1,
      },
    ],
    draw: [1, 3, 5, 6].map((n) => one(C('cardSlide' + n), {}, { len: 0.4, out: 0.1 })),
    place: [1, 2, 3, 4].map((n) => one(C('cardPlace' + n), {}, { len: 0.35, out: 0.08 })),
    flip: [7, 8]
      .map((n) => one(C('cardSlide' + n), {}, { len: 0.42, out: 0.1 }))
      .concat([one(C('cardFan1'), {}, { len: 0.6, out: 0.08 })]),
    don: [2, 4].map((n) => ({
      L: [
        T(C('cardSlide' + n), { trim: 1 }),
        T(C('cardPlace' + (n > 2 ? 3 : 1)), { at: 0.14, trim: 1, g: -2 }),
      ],
      len: 0.5,
      out: 0.1,
    })),
    rest: [1, 2, 3].map((n) => one(C('cardShove' + n), {}, { len: 0.4, out: 0.15 })),
  },
  // Stiffer and closer: a snap under every card, pages and paper for the turns
  snap: {
    shuffle: [
      one(B('Riffle Pages 2'), { hp: 90, from: 0.25 }, { len: 1.4, out: 0.2 }),
      one(B('Riffle Pages 3'), { hp: 120, from: 0.2 }, { len: 1.3, out: 0.2 }),
    ],
    deal: [
      {
        L: [0, 0.12, 0.24, 0.36, 0.48]
          .map((at, i) => T(R('bookFlip' + (i % 2 ? 3 : 2)), { at, trim: 1, rate: 1 + i * 0.03 }))
          .concat(
            [0, 0.12, 0.24, 0.36, 0.48].map((at, i) =>
              T(C('cardPlace' + (1 + (i % 4))), { at: at + 0.03, trim: 1, g: -7, hp: 400 }),
            ),
          ),
        len: 0.9,
        out: 0.1,
      },
    ],
    draw: [
      { L: [T(R('bookFlip3'), { trim: 1 })] },
      { L: [T(R('bookFlip2'), { trim: 1 })] },
      { L: [T(R('bookFlip3'), { trim: 1, rate: 0.88 })] },
    ].map((x) => ({ ...x, len: 0.35, out: 0.08 })),
    place: [1, 2, 3, 4].map((n, i) => ({
      L: [
        T(C('cardPlace' + n), { trim: 1 }),
        T(I(`Wood_medium_00${i}`), { g: -5 }),
        T(R('chop'), { trim: 1, g: -12, hp: 1200 }),
      ],
      len: 0.35,
      out: 0.08,
    })),
    flip: [
      one(B('Page Turn 3'), { from: 0.75, hp: 120 }, { len: 0.5, out: 0.15 }),
      one(B('Page Turn 1'), { from: 1.15, hp: 120 }, { len: 0.5, out: 0.15 }),
    ],
    don: [1, 3].map((n) => ({
      L: [T(R('bookFlip3'), { trim: 1 }), T(C('chipLay' + n), { at: 0.09, trim: 1, g: -6 })],
      len: 0.45,
      out: 0.1,
    })),
    rest: [1, 2].map((n) => one(R('cloth' + n), { hp: 300 }, { len: 0.35, out: 0.12 })),
  },
};
const hits = [1, 2, 3];
export const DICE = {
  // Dice on felt, as recorded
  table: {
    dicePick: [1, 2].map((n) =>
      one(C('dieGrab' + n), { from: n > 1 ? 0.4 : 0 }, { len: 0.55, out: 0.1 }),
    ),
    diceThrow: [1, 2, 3].map((n) =>
      one(
        C('dieShuffle' + n),
        { from: n === 2 ? 0.4 : n === 1 ? 0.3 : 0.3 },
        { len: 0.55, out: 0.15 },
      ),
    ),
    diceHit: hits.map((n) => one(C('dieThrow' + n), {}, { len: 0.25, out: 0.06 })),
    diceSettle: [
      one(C('diceThrow1'), {}, { len: 0.4, out: 0.1 }),
      one(C('diceThrow4'), {}, { len: 0.4, out: 0.1 }),
    ],
  },
  // The same dice on a wooden table
  wood: {
    dicePick: [1, 2].map((n) =>
      one(C('dieGrab' + n), { rate: 0.85, from: n > 1 ? 0.4 : 0 }, { len: 0.55, out: 0.1 }),
    ),
    diceThrow: [1, 2].map((n) => ({
      L: [
        T(C('dieShuffle' + n), { rate: 0.85, trim: 1 }),
        T(W('Swish ' + (n + 3)), { g: -8, at: 0.05 }),
      ],
      len: 0.55,
      out: 0.15,
    })),
    diceHit: hits.map((n, i) => ({
      L: [
        T(C('dieThrow' + n), { trim: 1, rate: 0.9 }),
        T(I(`Wood_medium_00${i}`), { g: -1, rate: 1.25 }),
        T(I(`Plank_medium_00${i}`), { g: -7, rate: 1.3 }),
      ],
      len: 0.3,
      out: 0.08,
    })),
    diceSettle: [2, 3].map((n, i) => ({
      L: [
        T(C('diceThrow' + n), { trim: 1 }),
        T(I(`Wood_medium_00${i + 3}`), { g: -6, at: 0.02, rate: 1.2 }),
      ],
      len: 0.45,
      out: 0.1,
    })),
  },
};
const three = (f) => [0, 1, 2].map(f);
export const BATTLE = {
  arcade: {
    attack: three((i) => ({
      L: [
        T(W(['Swish 1', 'Swish 2', 'Swish 6'][i]), {
          trim: 1,
          rate: [1.15, 1.35, 1.3][i],
          hp: 250,
        }),
        T(W('Slash'), { at: 0.05, g: -3, rate: 1.1 }),
        T(I(`Punch_medium_00${i}`), { at: 0.1, g: -5, hp: 90 }),
      ],
      len: 0.45,
      out: 0.12,
      room: [0.35, -22],
    })),
    hitThem: three((i) => ({
      L: [
        T(I(`Punch_heavy_00${i}`), {}),
        T(I(`Plank_medium_00${i + 1}`), { g: -5, rate: 1.1 }),
        T(X('explosionCrunch_000'), { g: -9, hp: 500, dur: 0.25, out: 0.15 }),
        T(R('chop'), { trim: 1, g: -9 }),
      ],
      drive: 3,
      len: 0.55,
      out: 0.2,
      room: [0.5, -19],
    })),
    hitMe: three((i) => ({
      L: [
        T(I(`Punch_heavy_00${i + 2}`), { rate: 0.72 }),
        T(X('lowFrequency_explosion_001'), { g: -5, trim: 1 }),
        T(I(`Plate_medium_00${i}`), { g: -9, rate: 0.6 }),
        T(X('explosionCrunch_003'), { g: -11, hp: 400, dur: 0.4, out: 0.3 }),
      ],
      drive: 4,
      len: 0.8,
      out: 0.35,
      room: [0.7, -18],
    })),
    block: three((i) => ({
      L: [
        T(I(`Plate_heavy_00${[0, 2, 4][i]}`), {}),
        T(I(`Metal_light_00${[1, 3, 0][i]}`), { g: -9, rate: 0.7 }),
        T(I(`Punch_medium_00${i}`), { g: -4 }),
      ],
      drive: 2,
      len: 0.5,
      out: 0.2,
      room: [0.45, -19],
    })),
    counter: [0, 1].map((i) => ({
      L: [
        T(W('Slash'), { rate: 0.9 }),
        T(W('Classic Swish 1'), { at: 0.05, trim: 1, rate: 1.3, g: -2 }),
        T(I(`Punch_medium_00${i + 3}`), { at: 0.13, rate: 1.15 }),
        T(I(`Punch_heavy_00${i}`), { at: 0.24, rate: 1.1, g: 2 }),
        T(R('chop'), { at: 0.24, trim: 1, g: -7 }),
      ],
      drive: 2,
      len: 0.65,
      out: 0.2,
      room: [0.4, -20],
    })),
    ko: [0, 1].map((i) => ({
      L: [
        T(W('Swish 2'), { trim: 1, rate: 1.5, g: -7 }),
        T(I(`Punch_heavy_00${i * 3}`), { at: 0.09, g: 2 }),
        T(I('Punch_heavy_002'), { at: 0.09, rate: 0.6, g: -1 }),
        T(X(`explosionCrunch_00${i ? 3 : 0}`), { at: 0.1, g: -2, dur: 0.9, out: 0.6 }),
        T(X('lowFrequency_explosion_000'), { at: 0.1, g: -4 }),
        T(CS(1 + i), { at: 0.09, g: -12 }),
      ],
      drive: 4,
      len: 1.35,
      out: 0.7,
      room: [1, -15],
    })),
    effect: [
      {
        L: [
          T(CM, { rev: 1, dur: 0.45, from: 0, g: -4, hp: 700 }),
          T(W('Twirl Smol 3'), { g: -1, rate: 1.4, dur: 0.5 }),
          T(I('Punch_medium_001'), { at: 0.42, g: -7 }),
        ],
        len: 0.75,
        out: 0.25,
        room: [0.7, -16],
      },
    ],
    trigger: [
      {
        L: [
          T(CF, { rev: 1, dur: 0.4, g: -5, hp: 400 }),
          T(I('Punch_heavy_001'), { at: 0.4, g: 1 }),
          T(CS(1), { at: 0.4, g: -5 }),
          T(X('explosionCrunch_001'), { at: 0.4, g: -7, dur: 0.6, out: 0.4 }),
          T(I('Punch_heavy_003'), { at: 0.56, g: 0 }),
        ],
        drive: 3,
        len: 1.2,
        out: 0.5,
        room: [0.8, -17],
      },
    ],
    myTurn: [
      {
        L: [
          T(I('Bell_heavy_001'), { g: -2, rate: 1.25 }),
          T(I('Metal_light_003'), { g: -9, rate: 0.9 }),
          T(I('Bell_heavy_001'), { at: 0.19, g: -1, rate: 1.25 }),
          T(I('Metal_light_003'), { at: 0.19, g: -8, rate: 0.9 }),
          T(I('Punch_medium_002'), { g: -3 }),
          T(I('Punch_heavy_000'), { at: 0.19 }),
        ],
        len: 1.1,
        out: 0.5,
        room: [0.6, -20],
      },
    ],
    theirTurn: [
      {
        L: [
          T(M('Woom 3'), { trim: 1, g: 0 }),
          T(I('Punch_heavy_002'), { at: 0.02, rate: 0.65, g: -3 }),
          T(I('Bell_heavy_003'), { g: -9, rate: 0.6, at: 0.02 }),
        ],
        drive: 2,
        len: 0.85,
        out: 0.4,
        room: [0.6, -19],
      },
    ],
    step: [
      {
        L: [
          T(I('Punch_medium_003'), { rate: 1.2 }),
          T(I('Punch_medium_004'), { at: 0.11, rate: 1.45, g: 1 }),
          T(CS(2), { at: 0.11, g: -14 }),
        ],
        len: 0.55,
        out: 0.25,
        room: [0.4, -20],
      },
    ],
    notYet: [
      {
        L: [
          T(I('Soft_heavy_001'), { hp: 60 }),
          T(I('Wood_medium_001'), { g: -6, rate: 0.8 }),
          T(I('Soft_heavy_002'), { at: 0.16, rate: 0.8 }),
          T(I('Wood_medium_002'), { at: 0.16, g: -6, rate: 0.65 }),
        ],
        drive: 2,
        len: 0.55,
        out: 0.2,
      },
    ],
    win: [
      {
        L: [
          T(I('Punch_heavy_000'), { g: -3 }),
          T(W('Slash'), { at: 0.1 }),
          T(I('Punch_heavy_001'), { at: 0.16, g: -2 }),
          T(I('Punch_heavy_003'), { at: 0.32, g: -1 }),
          T(CF, { at: 0.1, rev: 1, dur: 0.5, g: -8, hp: 300 }),
          T(I('Punch_heavy_002'), { at: 0.6, rate: 0.7, g: 3 }),
          T(X('explosionCrunch_001'), { at: 0.6, g: -1 }),
          T(CF, { at: 0.6, dur: 2, out: 1.5, g: -3 }),
          T(X('lowFrequency_explosion_000'), { at: 0.6, g: -3 }),
        ],
        drive: 3,
        len: 2.6,
        out: 1.4,
        room: [1.3, -15],
      },
    ],
    loss: [
      {
        L: [
          T(I('Punch_heavy_002'), { rate: 0.6 }),
          T(X('lowFrequency_explosion_000'), { rate: 0.75, g: -1 }),
          T(X('explosionCrunch_004'), { g: -6, rate: 0.7, lp: 2500 }),
          T(M('Woom 6'), { at: 0.45, rate: 0.7, g: -4 }),
          T(I('Bell_heavy_002'), { at: 0.5, rate: 0.4, g: -10 }),
          T(I('Soft_heavy_003'), { at: 0.95, rate: 0.7, g: -3 }),
        ],
        drive: 3,
        len: 2.1,
        out: 1.1,
        room: [1.4, -15],
      },
    ],
  },
  drums: {
    attack: three((i) => ({
      L: [
        T(TH(1 + (i % 2)), { trim: 1, rate: [1, 1.06, 0.95][i], g: -5 }),
        T(TH(2 - (i % 2)), { at: 0.09, trim: 1, rate: [1, 1.06, 0.95][i], g: -2 }),
        T(TL(1 + (i % 2)), { at: 0.18, trim: 1 }),
        T(W('Swish 5'), { g: -13, rate: 1.2 }),
      ],
      len: 0.65,
      out: 0.3,
      room: [0.6, -20],
    })),
    hitThem: three((i) => ({
      L: [
        T(BD(1 + (i % 2)), { rate: [1.1, 1.16, 1.05][i] }),
        T(TL(1 + (i % 2)), { trim: 1, g: -3, rate: [1, 1.08, 0.94][i] }),
        T(CS(1 + (i % 2)), { g: -13 }),
      ],
      drive: 3,
      len: 0.85,
      out: 0.4,
      room: [0.7, -18],
    })),
    hitMe: three((i) => ({
      L: [
        T(BF, { rate: [0.95, 0.9, 1][i], trim: 1 }),
        T(TI(1), { g: -5, rate: [0.8, 0.76, 0.85][i] }),
        T(TL(1 + (i % 2)), { trim: 1, g: -6, rate: 0.7 }),
      ],
      drive: 4,
      len: 1.1,
      out: 0.6,
      room: [0.9, -17],
    })),
    block: three((i) => ({
      L: [
        T(FM(1 + (i % 2)), { rate: [1.1, 1.18, 1][i] }),
        T(BR, { trim: 1, g: -8, rate: [0.8, 0.86, 0.75][i] }),
        T(TH(1 + (i % 2)), { trim: 1, g: -4, rate: 1.2 }),
      ],
      drive: 2,
      len: 0.5,
      out: 0.2,
      room: [0.4, -19],
    })),
    counter: [0, 1].map((i) => ({
      L: [0, 1, 2]
        .map((k) =>
          T(TH(1 + ((k + i) % 2)), {
            at: k * 0.075,
            trim: 1,
            rate: (i ? 0.95 : 1) * [0.9, 1.05, 1.25][k],
            g: k * 2 - 4,
          }),
        )
        .concat([T(CS(1 + i), { at: 0.15, g: -11 })]),
      drive: 2,
      len: 0.6,
      out: 0.25,
      room: [0.5, -19],
    })),
    ko: [0, 1].map((i) => ({
      L: [
        T(TL(1), { trim: 1, g: -4 }),
        T(BF, { at: 0.1, trim: 1 }),
        T(BD(1 + i), { at: 0.1 }),
        T(CF, { at: 0.1, g: -5, dur: 1.4, out: 1.1, rate: i ? 0.94 : 1 }),
        T(TI(2), { at: 0.1, g: -5, rate: 0.9 }),
      ],
      drive: 3,
      len: 1.6,
      out: 0.9,
      room: [1.1, -15],
    })),
    effect: [
      {
        L: [
          T(CM, { rev: 1, dur: 0.4, g: -5, hp: 300 }),
          T(TI(4), { at: 0.36, g: -2 }),
          T(FL(1), { at: 0.36, g: -4 }),
        ],
        len: 1,
        out: 0.5,
        room: [0.9, -16],
      },
    ],
    trigger: [
      {
        L: [
          T(ROLL, { from: 2, dur: 0.55, in: 0.45, out: 0.04, g: -1 }),
          T(TI(3), { at: 0.52 }),
          T(BD(1), { at: 0.52, g: -1 }),
          T(CS(1), { at: 0.52, g: -5 }),
        ],
        drive: 2,
        len: 1.4,
        out: 0.7,
        room: [0.9, -16],
      },
    ],
    myTurn: [
      {
        L: [
          T(BD(2), { g: -1 }),
          T(GF, { trim: 1, g: -1, dur: 1.5, out: 1, rate: 1.3 }),
          T(BD(1), { at: 0.2, g: -3, rate: 1.1 }),
        ],
        len: 1.5,
        out: 0.8,
        room: [0.9, -18],
      },
    ],
    theirTurn: [
      {
        L: [
          T(BM, { trim: 1 }),
          T(FL(2), { g: -5, rate: 0.8 }),
          T(BM, { at: 0.28, trim: 1, g: 1, rate: 0.95 }),
          T(FL(1), { at: 0.28, g: -5, rate: 0.75 }),
        ],
        drive: 3,
        len: 1,
        out: 0.45,
        room: [0.8, -18],
      },
    ],
    step: [
      {
        L: [
          T(TH(1), { trim: 1, rate: 1.05 }),
          T(TH(2), { at: 0.12, trim: 1, rate: 1.4, g: 1 }),
          T(CS(2), { at: 0.12, g: -13 }),
        ],
        len: 0.6,
        out: 0.25,
        room: [0.5, -19],
      },
    ],
    notYet: [
      {
        L: [T(FM(1), { rate: 0.9 }), T(FM(2), { at: 0.17, rate: 0.7, g: 1 })],
        drive: 2,
        len: 0.6,
        out: 0.25,
      },
    ],
    win: [
      {
        L: [
          [0, -4],
          [0.13, -3],
          [0.26, -2],
          [0.52, 0],
        ]
          .map(([at, g], k) => T(TL(1 + (k % 2)), { at, g, trim: 1, rate: 1 + k * 0.08 }))
          .concat([
            T(ROLL, { from: 2, dur: 0.75, in: 0.6, out: 0.05, g: -3 }),
            T(BD(1), { at: 0.78, g: 2 }),
            T(BF, { at: 0.78, trim: 1 }),
            T(CF, { at: 0.78, dur: 2.2, out: 1.6, g: -1 }),
            T(TI(3), { at: 0.78, g: -2 }),
            T(GG, { at: 0.78, trim: 1, dur: 2.2, out: 1.5, g: -7 }),
          ]),
        drive: 2,
        len: 3,
        out: 1.5,
        room: [1.3, -15],
      },
    ],
    loss: [
      {
        L: [
          T(BF, { trim: 1 }),
          T(GG, { trim: 1, rate: 0.7, dur: 2.4, out: 1.5, g: -3 }),
          T(TI(1), { at: 0.5, rate: 0.75, g: -3 }),
          T(BM, { at: 0.5, trim: 1, g: -3, rate: 0.9 }),
          T(BM, { at: 1, trim: 1, g: -5, rate: 0.8 }),
        ],
        drive: 2,
        len: 2.5,
        out: 1.4,
        room: [1.4, -16],
      },
    ],
  },
  steel: {
    attack: three((i) => ({
      L: [
        T(K(['Small Knife - Unsheath 2', 'Big Knife - Scrape 6', 'Big Knife - Scrape 7'][i]), {
          from: [0.33, 0, 0][i],
          dur: 0.35,
          out: 0.2,
          rate: 0.75,
          hp: 500,
        }),
        T(W(['Swish 1', 'Swish 6', 'Swish 2'][i]), { at: 0.03, trim: 1, g: 0 }),
        T(I(`Soft_heavy_00${i}`), { at: 0.12, g: -8 }),
      ],
      len: 0.5,
      out: 0.18,
      room: [0.5, -20],
    })),
    hitThem: three((i) => ({
      L: [
        T(R(i % 2 ? 'knifeSlice2' : 'knifeSlice'), { trim: 1, rate: [0.85, 0.9, 0.78][i], g: -3 }),
        T(R('chop'), { at: 0.03, trim: 1, rate: 0.8, g: -2 }),
        T(I(`Punch_heavy_00${i + 1}`), { at: 0.03, g: 1 }),
      ],
      drive: 3,
      len: 0.6,
      out: 0.25,
      room: [0.6, -19],
    })),
    hitMe: three((i) => ({
      L: [
        T(M(['Woom 3', 'Woom 5', 'Woom 4'][i]), { from: [0.15, 0.95, 0.25][i], g: 0 }),
        T(X('explosionCrunch_004'), { g: -4, dur: 0.6, out: 0.4 }),
        T(R('metalPot' + (i + 1)), {
          from: [0.3, 0.33, 0.42][i],
          rate: 0.5,
          g: -11,
          dur: 0.5,
          out: 0.4,
        }),
        T(I(`Punch_heavy_00${i}`), { rate: 0.7, g: -1 }),
      ],
      drive: 3,
      len: 0.95,
      out: 0.45,
      room: [0.9, -17],
    })),
    block: three((i) => ({
      L: [
        T(AN(i + 1), { trim: 1, rate: [0.55, 0.5, 0.6][i], g: -3, dur: 0.7, out: 0.5 }),
        T(K('Big Knife - Tap ' + (i + 1)), { rate: 0.6, g: -6, dur: 0.6, out: 0.4 }),
        T(I(`Plate_heavy_00${[0, 2, 4][i]}`), { g: -1 }),
        T(BR, { trim: 1, g: -8 }),
      ],
      drive: 2,
      len: 0.8,
      out: 0.4,
      room: [0.6, -18],
    })),
    counter: [0, 1].map((i) => ({
      L: [
        T(K('Big Knife - Tap ' + (3 - i)), { rate: 0.8, dur: 0.3, out: 0.2, g: -2 }),
        T(W('Slash'), { at: 0.07, rate: 0.9, g: 0 }),
        T(K('Big Knife - Scrape ' + (6 + i)), { at: 0.13, rate: 0.8, dur: 0.4, out: 0.3, g: -3 }),
        T(AN(3), { at: 0.17, trim: 1, rate: 0.8, g: -4, dur: 0.5, out: 0.4 }),
        T(I(`Punch_heavy_00${i}`), { at: 0.17, g: -2 }),
      ],
      drive: 2,
      len: 0.75,
      out: 0.35,
      room: [0.6, -18],
    })),
    ko: [0, 1].map((i) => ({
      L: [
        T(R('knifeSlice2'), { trim: 1, rate: 0.75, g: -3 }),
        T(X(`explosionCrunch_00${i ? 1 : 4}`), { at: 0.12, g: 1 }),
        T(M('Fake Thunder 1'), { at: 0.12, from: 7, dur: 1.5, out: 1.2, g: -2 }),
        T(I('Punch_heavy_002'), { at: 0.12, rate: 0.7, g: 1 }),
        T(AN(3), { at: 0.12, trim: 1, rate: 0.45, g: -10 }),
      ],
      drive: 4,
      len: 1.7,
      out: 1,
      room: [1.2, -15],
    })),
    effect: [
      {
        L: [
          T(W('Whistle 4'), { trim: 1, rate: 0.8 }),
          T(AN(2), { at: 0.22, trim: 1, rate: 0.7, g: -9, dur: 0.7, out: 0.6 }),
          T(M('Woom 2'), { at: 0.18, from: 0.18, g: -3 }),
        ],
        len: 1,
        out: 0.5,
        room: [1, -14],
      },
    ],
    trigger: [
      {
        L: [
          T(K('Big Knife - Scrape 9'), { from: 0.55, dur: 0.5, in: 0.3, rate: 1, g: -4 }),
          T(X('explosionCrunch_000'), { at: 0.46 }),
          T(AN(3), { at: 0.46, trim: 1, rate: 0.55, g: -4 }),
          T(M('Fake Thunder 2'), { at: 0.46, from: 5, dur: 0.9, out: 0.7, g: -3 }),
        ],
        drive: 3,
        len: 1.4,
        out: 0.7,
        room: [1, -16],
      },
    ],
    myTurn: [
      {
        L: [
          T(K('Big Knife - Scrape 5'), { from: 0.4, dur: 0.45, out: 0.25, rate: 0.8, g: -4 }),
          T(AN(3), { at: 0.24, trim: 1, rate: 0.6, g: -1 }),
          T(I('Plate_heavy_000'), { at: 0.24, g: -2 }),
          T(M('Woom 3'), { at: 0.24, from: 0.18, g: -4 }),
        ],
        len: 1.2,
        out: 0.6,
        room: [0.9, -17],
      },
    ],
    theirTurn: [
      {
        L: [
          T(M('Fake Thunder 1'), { from: 6.9, dur: 1.1, out: 0.7, g: 0 }),
          T(I('Metal_heavy_001'), { rate: 0.45, g: -10 }),
          T(M('Woom 5'), { from: 0.95, g: -2 }),
        ],
        drive: 4,
        len: 1.1,
        out: 0.6,
        room: [0.8, -18],
      },
    ],
    step: [
      {
        L: [
          T(K('Big Knife - Tap 3'), { rate: 0.9, dur: 0.4, out: 0.3 }),
          T(AN(3), { at: 0.11, trim: 1, rate: 1, g: -4, dur: 0.5, out: 0.4 }),
          T(I('Punch_medium_001'), { at: 0.11, g: -3 }),
        ],
        len: 0.65,
        out: 0.3,
        room: [0.5, -19],
      },
    ],
    notYet: [
      {
        L: [
          T(I('Plate_heavy_001'), { rate: 0.8 }),
          T(I('Plate_heavy_003'), { at: 0.17, rate: 0.6 }),
        ],
        drive: 2,
        len: 0.6,
        out: 0.25,
      },
    ],
    win: [
      {
        L: [
          T(K('Big Knife - Tap 3'), { rate: 0.7, dur: 0.5, out: 0.4, g: -3 }),
          T(AN(1), { trim: 1, rate: 0.6, g: -5 }),
          T(W('Slash'), { at: 0.14 }),
          T(K('Big Knife - Tap 2'), { at: 0.2, rate: 0.65, dur: 0.5, out: 0.4, g: -2 }),
          T(AN(2), { at: 0.2, trim: 1, rate: 0.6, g: -4 }),
          T(K('Big Knife - Scrape 5'), { at: 0.38, from: 0.45, dur: 0.5, in: 0.2, g: -3 }),
          T(AN(3), { at: 0.74, trim: 1, rate: 0.45, g: -3 }),
          T(X('explosionCrunch_004'), { at: 0.74, g: 2 }),
          T(M('Fake Thunder 2'), { at: 0.74, from: 5, dur: 2, out: 1.6, g: 1 }),
          T(I('Punch_heavy_002'), { at: 0.74, rate: 0.7, g: 1 }),
        ],
        drive: 3,
        len: 2.9,
        out: 1.5,
        room: [1.4, -15],
      },
    ],
    loss: [
      {
        L: [
          T(X('lowFrequency_explosion_000'), { trim: 1, rate: 0.8 }),
          T(M('Fake Thunder 1'), { from: 6.9, dur: 2.2, out: 1.6, g: 1 }),
          T(R('metalPot3'), { from: 0.42, rate: 0.35, g: -12, lp: 1500 }),
          T(I('Plate_heavy_001'), { at: 0.7, rate: 0.5, g: -4 }),
          T(I('Plate_heavy_003'), { at: 1.15, rate: 0.45, g: -6 }),
        ],
        drive: 3,
        len: 2.3,
        out: 1.2,
        room: [1.4, -16],
      },
    ],
  },
};
export const VOICE = {
  myTurn: V('fight'),
  ko: V('combo_breaker'),
  win: V('you_win'),
  loss: V('you_lose'),
  ready: V('ready'),
};
export const TODAY = [
  'draw',
  'play',
  'don',
  'rest',
  'attack',
  'block',
  'counter',
  'hitThem',
  'hitMe',
  'ko',
  'trigger',
  'myTurn',
  'theirTurn',
  'win',
  'loss',
  'step',
  'notYet',
];
/**
 * A hit on either Leader (owner, 2026-12-31): slashes and swishes only, no thud and no explosion, and
 * the same whoever is hit. Everything is cut below 180 Hz or higher, so that no low body is left.
 */
const cut = (n, o) => T(R('knifeSlice' + (n > 1 ? 2 : '')), { trim: 1, hp: 250, ...o });
const air = (n, o) => T(W(n), { trim: 1, hp: 180, ...o });
export const HIT = {
  // One fast cut
  clean: three((i) => ({
    L: [
      air(['Swish 1', 'Swish 6', 'Classic Swish 2'][i], { rate: [1.25, 1.35, 1.2][i], g: -2 }),
      cut(1 + (i % 2), { at: 0.06, rate: [1, 0.95, 1.08][i] }),
    ],
    len: 0.75,
    out: 0.15,
    room: [0.4, -20],
  })),
  // A big sword: slower and deeper
  heavy: three((i) => ({
    L: [
      air(['Swish 2', 'Swish 3', 'Swish 2'][i], { rate: [0.75, 0.8, 0.7][i] }),
      cut(2 - (i % 2), { at: 0.12, rate: [0.62, 0.58, 0.66][i] }),
      cut(1 + (i % 2), { at: 0.13, rate: 0.85, g: -6 }),
    ],
    drive: 2,
    len: 0.85,
    out: 0.35,
    room: [0.8, -17],
  })),
  // Two cuts, one across the other
  double: three((i) => ({
    L: [
      air('Slash', { rate: 1.1, g: -1 }),
      cut(1, { at: 0.03, rate: [1.15, 1.2, 1.1][i], g: -3 }),
      air(['Swish 1', 'Swish 6', 'Swish 4'][i], { at: 0.15, rate: 1.1, g: -1 }),
      cut(2, { at: 0.19, rate: [0.88, 0.92, 0.84][i] }),
    ],
    len: 0.7,
    out: 0.25,
    room: [0.5, -19],
  })),
  // A cut that leaves the blade ringing
  ring: three((i) => ({
    L: [
      air(['Swish 1', 'Swish 6', 'Swish 2'][i], { rate: 1.25, g: -3 }),
      cut(1 + (i % 2), { at: 0.05, rate: 0.9 }),
      T(K('Big Knife - Tap ' + (3 - (i % 2) * 2)), {
        at: 0.07,
        rate: [0.75, 0.8, 0.7][i],
        hp: 500,
        dur: 0.9,
        out: 0.8,
        g: -6,
      }),
    ],
    len: 1,
    out: 0.6,
    room: [0.8, -18],
  })),
  // Air alone: a rush that ends in a crack
  wind: three((i) => ({
    L: [
      air(['Combo 1', 'Swish 3', 'Twirl Smol 3'][i], {
        trim: 0,
        from: [0.12, 0, 0.1][i],
        dur: 0.28,
        in: 0.15,
        rate: 1.2,
        g: -4,
      }),
      air('Slash', { at: 0.2, rate: [1, 0.92, 1.08][i], g: 2 }),
      air(['Swish 1', 'Swish 2', 'Swish 6'][i], { at: 0.2, rate: 1.5, g: 0 }),
    ],
    drive: 3,
    len: 0.65,
    out: 0.25,
    room: [0.6, -17],
  })),
  // A flurry: three quick cuts, the last the strongest
  flurry: [0, 1].map((i) => ({
    L: [0, 0.09, 0.2].flatMap((at, k) => [
      air(['Slash', 'Swish 4', 'Swish 1'][k], { at, rate: 1.3 - k * 0.12, g: k * 2 - 6 }),
      cut(1 + ((k + i) % 2), { at: at + 0.03, rate: 1.3 - k * 0.17, g: k * 2.5 - 5 }),
    ]),
    len: 0.8,
    out: 0.3,
    room: [0.5, -18],
  })),
};
/**
 * Hits, second round (owner, 2026-12-31): punches that land, not swords; the swish must run into the
 * blow (`on`) and start softly. Still no boom: the bodies are cut at 120 Hz or more.
 */
const rush = (n, on, o = {}) =>
  T(W(n), { on, in: 0.09, out: 0.05, dur: on / (o.rate ?? 1) + 0.12, hp: 200, ...o });
/** A swing that swells: a swish played backward rises for its whole length and stops at the blow. */
const swing = (n, on, o = {}) =>
  T(W(n), { rev: 1, on, dur: on + 0.05, in: on * 0.6, out: 0.03, hp: 200, ...o });
const fist = (n, on, o = {}) => T(I(`Punch_${n}`), { on, hp: 130, ...o });
const smack = (on, o = {}) => T(R('chop'), { on, hp: 500, ...o });
const glove = (n, on, o = {}) => T(R('bookPlace' + n), { on, hp: 250, ...o });
const crisp = (n, on, o = {}) => T(C('cardPlace' + n), { on, hp: 1800, ...o });
export const PUNCH = {
  // Straight to the contact: sharp and dry
  jab: three((i) => ({
    L: [
      fist(`medium_00${i}`, 0.03, { rate: 1.1 }),
      smack(0.028, { g: -1, rate: [1.1, 1.2, 1][i] }),
      glove(i + 1, 0.03, { g: -3, rate: 1.15 }),
      crisp(2 + i, 0.028, { g: -8 }),
    ],
    drive: 2,
    len: 0.4,
    out: 0.15,
    room: [0.35, -21],
  })),
  // The film punch: the swish swells and is cut off by the blow
  film: three((i) => ({
    L: [
      swing(['Swish 2', 'Swish 6', 'Swish 1'][i], 0.155, { g: -2 }),
      swing('Classic Swish 1', 0.15, { rate: [0.9, 0.8, 1][i], g: -5 }),
      fist(`medium_00${i + 1}`, 0.17, { g: 1 }),
      fist(`heavy_00${i}`, 0.17, { g: -3, hp: 160 }),
      smack(0.168, { g: 0 }),
      glove(i + 1, 0.17, { g: -2 }),
    ],
    drive: 2.5,
    len: 0.6,
    out: 0.25,
    room: [0.5, -19],
  })),
  // A big hook: more weight and a longer swing
  hook: three((i) => ({
    L: [
      swing(['Swish 3', 'Swish 2', 'Swish 3'][i], 0.235, { rate: [0.75, 0.8, 0.7][i], g: -1 }),
      fist(`heavy_00${i + 1}`, 0.25, { g: 0, hp: 120, rate: 0.95 }),
      fist(`medium_00${i + 2}`, 0.25, { g: 0, rate: 0.85 }),
      smack(0.248, { g: -1, rate: 0.8, hp: 350 }),
      glove(i + 1, 0.25, { g: -2, rate: 0.8 }),
    ],
    drive: 3,
    len: 0.8,
    out: 0.35,
    room: [0.7, -18],
  })),
  // Two fast ones, the second the harder
  oneTwo: three((i) => ({
    L: [
      fist(`medium_00${i}`, 0.03, { g: -4, rate: 1.2 }),
      smack(0.028, { g: -5, rate: 1.25 }),
      swing('Swish 1', 0.155, { rate: 1.1, g: -4, dur: 0.14, in: 0.05 }),
      fist(`medium_00${i + 2}`, 0.17, { g: 1 }),
      smack(0.168, { g: 0 }),
      glove(3 - i, 0.17, { g: -1 }),
    ],
    drive: 2.5,
    len: 0.6,
    out: 0.25,
    room: [0.45, -20],
  })),
  // The film punch with a gritty crunch in it
  crunch: three((i) => ({
    L: [
      swing(['Swish 6', 'Swish 1', 'Swish 2'][i], 0.135, { g: -2 }),
      fist(`medium_00${i}`, 0.15, { g: 1 }),
      smack(0.148, { g: -2 }),
      T(`kenney/kenney_impactsounds__Audio__footstep_snow_00${i}`, { on: 0.17, g: -2, rate: 1.3 }),
      T(I(`Plank_medium_00${i + 1}`), { on: 0.15, hp: 250, g: -4, rate: 1.2 }),
    ],
    drive: 2.5,
    len: 0.55,
    out: 0.2,
    room: [0.4, -20],
  })),
  // The sword again, put right: one swing that runs into the cut
  slash: three((i) => ({
    L: [
      rush(['Swish 2', 'Swish 6', 'Swish 1'][i], 0.13, { rate: 0.9, g: -2, in: 0.11 }),
      T(R(i % 2 ? 'knifeSlice2' : 'knifeSlice'), {
        on: 0.18,
        hp: 300,
        in: 0.05,
        rate: [0.95, 0.9, 1.05][i],
      }),
      smack(0.17, { g: -7 }),
    ],
    len: 0.7,
    out: 0.25,
    room: [0.5, -19],
  })),
};
/** The attack without its punch, so that the hit is the only blow. */
export const AIR = three((i) => ({
  L: [
    rush(['Swish 1', 'Swish 2', 'Swish 6'][i], 0.12, {
      rate: [1.05, 0.95, 1][i],
      dur: 0.4,
      out: 0.2,
    }),
    rush('Slash', 0.13, { g: -3, dur: 0.3, out: 0.15 }),
  ],
  len: 0.45,
  out: 0.15,
  room: [0.4, -20],
}));
/**
 * The turn's name plate (owner, 2026-12-31): one sound for either side, not aggressive. The plate
 * is there at 0.15 s and leaves at 0.97 s; `whole` keeps the quiet start, so the sounds keep that time.
 */
const STOP = 0.15;
export const PLATE = {
  // Air only: the plate rushes in and eases to a stop
  whoosh: [1, 2].map((i) => ({
    L: [
      swing(i > 1 ? 'Swish 6' : 'Swish 2', STOP, { rate: 0.8 }),
      T(W(i > 1 ? 'Swish 2' : 'Swish 3'), { on: STOP, in: 0.02, hp: 200, rate: 0.8, g: -5 }),
    ],
    whole: true,
    len: 0.8,
    out: 0.35,
    room: [0.6, -18],
  })),
  // The same rush, and a card snapped down as it stops
  snap: [1, 2].map((i) => ({
    L: [
      swing(i > 1 ? 'Swish 6' : 'Swish 2', STOP, { rate: 0.9, g: -3 }),
      T(C('cardPlace' + (i + 1)), { on: STOP, hp: 250, g: 1 }),
      T(I('Wood_light_000'), { on: STOP, g: -8, rate: 1.1 }),
    ],
    whole: true,
    len: 0.55,
    out: 0.2,
    room: [0.4, -20],
  })),
  // In and out: a second, lighter pass as the plate leaves
  inOut: [
    {
      L: [
        swing('Swish 2', STOP, { rate: 0.9 }),
        T(W('Swish 6'), { on: 1.03, in: 0.06, hp: 250, rate: 0.95, g: -5 }),
      ],
      whole: true,
      len: 1.4,
      out: 0.3,
      room: [0.5, -19],
    },
  ],
  // A soft cymbal swell that opens as the plate stops
  shine: [
    {
      L: [
        T(CM, { rev: 1, on: STOP, dur: STOP, in: 0.18, out: 0.02, hp: 900, g: -3 }),
        swing('Swish 2', STOP, { g: -5 }),
        T(CM, { at: STOP, from: 0.05, dur: 0.9, in: 0.01, out: 0.8, hp: 1500, g: -8 }),
      ],
      whole: true,
      len: 1.1,
      out: 0.5,
      room: [0.8, -18],
    },
  ],
  // A hand of cards fanned open, closed with a tap
  fan: [
    {
      L: [
        T(C('cardFan2'), { from: 0.95, dur: 0.17, in: 0.05, out: 0.03, hp: 250 }),
        T(C('cardPlace4'), { on: 0.17, hp: 250, g: 0 }),
      ],
      whole: true,
      len: 0.6,
      out: 0.2,
      room: [0.4, -20],
    },
  ],
};

/** The end of a game, and right or wrong in lessons (owner, 2026-12-31): no thuds or booms. */
const crash = (at, o = {}) => T(CF, { at, trim: 1, dur: 2, out: 1.7, hp: 300, ...o });
/**
 * The door bell's high ring, 3951.5 Hz, dies in a tenth of a second and leaves a hum at 743 Hz. Here
 * the hum is thinned, and real glockenspiel bars tuned to the ring go on in its place: one at the same
 * pitch, softly again as the first dies, and one an octave below. (The file named C7 sounds at
 * 4243.5 Hz and C6 at 2111 Hz, as measured.)
 */
const AGAIN = 395 / 3951.5 + 0.05 / 0.9312; // whole waves later, or the two would cancel out
const ring = (low) => [
  T('quiz/doorbell', { from: 0.31, dur: 0.35, in: 0.004, out: 0.28, hp: 2200 }),
  T('quiz/glockC7', { trim: 1, dur: 1.1, out: 0.6, rate: 0.9312, g: -1 }),
  T('quiz/glockC7', { at: AGAIN, from: 0.05, dur: 0.95, in: 0.12, out: 0.6, rate: 0.9312, g: -10 }),
  T('quiz/glockC6', { trim: 1, dur: 1.15, out: 0.6, rate: 0.9359, g: low }),
];
export const ENDS = {
  win: {
    // A room full of friends: one group cheer laid over itself a little higher and lower, with claps
    friends: [
      {
        L: [
          T('crowd/hurray', { from: 6.1, dur: 3, in: 0.12, out: 1, hp: 150 }),
          T('crowd/hurray', {
            from: 6.3,
            at: 0.05,
            dur: 2.9,
            rate: 0.92,
            in: 0.15,
            out: 1,
            hp: 150,
            g: -3,
          }),
          T('crowd/hurray', {
            from: 6.0,
            at: 0.09,
            dur: 2.7,
            rate: 1.08,
            in: 0.15,
            out: 1,
            hp: 200,
            g: -4,
          }),
          T('crowd/concert', { from: 30, dur: 3.2, in: 0.35, out: 1.6, hp: 300, g: -11 }),
        ],
        len: 3.2,
        out: 1.3,
        room: [0.9, -18],
      },
    ],
    // Thousands outdoors: two fireworks crowds, calls and whistles, the rumble taken out
    crowd: [
      {
        L: [
          T('crowd/fireworks', { from: 12.9, dur: 3.4, in: 0.25, out: 1.4, hp: 450 }),
          T('crowd/slow', { from: 10.4, dur: 3.4, in: 0.25, out: 1.4, hp: 400, g: -1 }),
          T('crowd/slow', { from: 8.55, at: 0.25, dur: 1, in: 0.05, out: 0.3, hp: 500, g: -4 }),
          T('crowd/concert', { from: 0.2, dur: 3.4, in: 0.3, out: 1.6, hp: 300, g: -9 }),
        ],
        len: 3.4,
        out: 1.4,
        room: [1.2, -18],
      },
    ],
    // The cymbal crash, and the crowd goes up with it
    crashCheer: [
      {
        L: [
          crash(0.06, { g: -3 }),
          T('crowd/hurray', { from: 6.2, at: 0.1, dur: 2.8, in: 0.12, out: 1, hp: 150, g: -1 }),
          T('crowd/hurray', {
            from: 6.4,
            at: 0.16,
            dur: 2.7,
            rate: 0.93,
            in: 0.15,
            out: 1,
            hp: 150,
            g: -4,
          }),
          T('crowd/slow', { from: 10.4, at: 0.05, dur: 3.1, in: 0.25, out: 1.4, hp: 400, g: -5 }),
          T('crowd/concert', { from: 0.2, at: 0.05, dur: 3.1, in: 0.25, out: 1.4, hp: 300, g: -9 }),
        ],
        len: 3.2,
        out: 1.3,
        room: [1, -18],
      },
    ],
    // A concert hall applauding, one "woo" over it
    applause: [
      {
        L: [
          T('crowd/concert', { from: 0.1, dur: 3.2, in: 0.2, out: 1.4, hp: 180 }),
          T('crowd/doelen', { from: 1.6, dur: 3.2, in: 0.2, out: 1.4, hp: 180, g: -3 }),
          T('crowd/hurray', { from: 10.3, at: 0.45, dur: 1, in: 0.05, out: 0.25, hp: 200, g: -5 }),
        ],
        len: 3.2,
        out: 1.4,
      },
    ],
  },
  loss: {
    // A crowd let down: voices from the fireworks crowd, slowed so they sink
    aww: [
      {
        L: [
          T('crowd/fireworks', {
            from: 13.4,
            dur: 1.9,
            rate: 0.95,
            to: 0.6,
            in: 0.12,
            out: 0.9,
            hp: 350,
            lp: 3500,
          }),
          T('crowd/hurray', {
            from: 10.3,
            dur: 1.5,
            rate: 0.7,
            to: 0.45,
            in: 0.1,
            out: 0.7,
            hp: 120,
            lp: 2500,
            g: -7,
          }),
          T('crowd/slow', {
            from: 11,
            dur: 1.9,
            rate: 0.85,
            to: 0.55,
            in: 0.12,
            out: 0.9,
            hp: 300,
            lp: 3000,
            g: -4,
          }),
        ],
        len: 1.9,
        out: 0.8,
        room: [0.9, -16],
      },
    ],
    // The stadium's displeasure, rising quickly and dying off (CC BY-SA 3.0)
    stadium: [
      {
        L: [T('crowd/stadium', { from: 50.6, dur: 2.8, in: 0.2, out: 1.5, hp: 120 })],
        len: 2.8,
        out: 1.5,
      },
    ],
    // The same crowd, sinking as it goes (CC BY-SA 3.0)
    stadiumSink: [
      {
        L: [
          T('crowd/stadium', {
            from: 77.6,
            dur: 2.2,
            rate: 1.05,
            to: 0.6,
            in: 0.15,
            out: 1.2,
            hp: 100,
          }),
        ],
        len: 2.2,
        out: 1.2,
        room: [0.8, -20],
      },
    ],
    // One person letting out a breath
    sigh: [
      {
        L: [T('crowd/sighs3', { from: 6.22, dur: 0.95, in: 0.01, out: 0.25, hp: 100 })],
        len: 1.2,
        out: 0.2,
        room: [0.4, -22],
      },
    ],
  },
  step: {
    // The first stroke of an electric door bell, let ring
    bell: [
      {
        L: [T('quiz/doorbell', { from: 0.31, dur: 0.62, in: 0.004, out: 0.45, hp: 250 })],
        len: 0.62,
        out: 0.3,
        room: [0.6, -20],
      },
    ],
    // The same stroke kept bright (owner: "it gets lower too quickly"): see `ring`
    bright: [{ L: ring(-7), len: 1.15, out: 0.5, room: [0.6, -20] }],
    // With more of the octave below: as bright, less thin
    brightFull: [{ L: ring(0), len: 1.15, out: 0.5, room: [0.6, -20] }],
    // One bright note on a glockenspiel
    ting: [
      {
        L: [
          T('quiz/glockC7', { trim: 1, dur: 0.8, out: 0.6 }),
          T('quiz/glockC6', { trim: 1, dur: 0.8, out: 0.6, g: -8 }),
        ],
        len: 0.8,
        out: 0.4,
      },
    ],
    // Two quick notes, the second higher, like a quiz show
    double: [
      {
        L: [
          T('quiz/glockC6', { trim: 1, dur: 0.5, out: 0.35 }),
          T('quiz/glockC6', { at: 0.12, trim: 1, dur: 0.85, rate: 1.335, out: 0.6, g: 1 }),
        ],
        len: 0.9,
        out: 0.4,
      },
    ],
    // The whole ding-dong
    dingDong: [
      { L: [T('quiz/dingdong', { trim: 1, dur: 1.1, out: 0.7, hp: 200 })], len: 1.1, out: 0.5 },
    ],
  },
  notYet: {
    // One flat buzz
    buzz: [
      {
        L: [T('quiz/buzzer2', { from: 0.3, dur: 0.5, in: 0.008, out: 0.05, hp: 120 })],
        len: 0.55,
        out: 0.05,
        room: [0.3, -22],
      },
    ],
    // Two short ones: "eh-eh"
    double: [
      {
        L: [
          T('quiz/buzzer2', { from: 0.3, dur: 0.15, in: 0.006, out: 0.03, hp: 120 }),
          T('quiz/buzzer2', { at: 0.22, from: 0.5, dur: 0.3, in: 0.006, out: 0.05, hp: 120 }),
        ],
        len: 0.56,
        out: 0.05,
        room: [0.3, -22],
      },
    ],
    // Lower and rounder, like a game show
    show: [
      {
        L: [
          T('quiz/buzzer2', {
            from: 0.25,
            dur: 0.6,
            rate: 0.62,
            in: 0.01,
            out: 0.08,
            hp: 90,
            lp: 3500,
          }),
          T('quiz/buzzer', {
            from: 0.05,
            dur: 0.6,
            rate: 0.8,
            in: 0.01,
            out: 0.08,
            hp: 120,
            g: -6,
          }),
        ],
        len: 0.65,
        out: 0.07,
        room: [0.3, -22],
      },
    ],
    // A parking ticket machine
    machine: [
      {
        L: [T('quiz/ticket', { from: 0.3, dur: 0.5, in: 0.01, out: 0.06, hp: 100 })],
        len: 0.55,
        out: 0.05,
      },
    ],
  },
};
