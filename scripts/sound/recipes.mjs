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
  turn: -23,
  hitThem: -13.5,
  hitMe: -13,
  block: -15,
  counter: -16,
  ko: -11.5,
  effect: -19,
  trigger: -15,
  myTurn: -15,
  theirTurn: -17,
  step: -18,
  notYet: -20,
  win: -12,
  loss: -13.5,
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
/** The start of a turn (owner, 2026-12-31): nothing aggressive, and it goes with something seen. */
const soft = { len: 1.1, out: 0.6 };
export const TURN = {
  // Air moving toward you, or away
  waveMine: [
    {
      L: [
        air('Twirl Smol 3', { from: 0.1, trim: 0, dur: 0.7, in: 0.25, out: 0.4, rate: 0.9 }),
        T(CM, { from: 0.3, dur: 1, in: 0.4, out: 0.6, hp: 3500, g: -14 }),
      ],
      ...soft,
      room: [1, -14],
    },
  ],
  waveTheirs: [
    {
      L: [
        air('Twirl Smol 3', {
          from: 0.1,
          trim: 0,
          dur: 0.75,
          in: 0.2,
          out: 0.45,
          rate: 0.6,
          lp: 1600,
        }),
      ],
      ...soft,
      room: [1, -14],
    },
  ],
  // A player's knuckles on the table: "go ahead"
  tapMine: [
    {
      L: [
        T(I('Wood_light_000'), { rate: 0.8 }),
        T(I('Wood_light_002'), { at: 0.15, rate: 0.95, g: 1 }),
        T(C('cardSlide7'), { at: 0.24, trim: 1, g: -7 }),
      ],
      len: 0.7,
      out: 0.25,
      room: [0.4, -20],
    },
  ],
  tapTheirs: [
    { L: [T(I('Wood_light_003'), { rate: 0.62 })], len: 0.5, out: 0.2, room: [0.4, -18] },
  ],
  // A plate slid across the table, with a faint shimmer when it is yours
  plateMine: [
    {
      L: [
        T(C('cardSlide8'), { trim: 1, rate: 0.9 }),
        T(CM, { at: 0.12, from: 0.4, dur: 1.1, in: 0.12, out: 0.9, hp: 2500, g: -9 }),
      ],
      len: 1.2,
      out: 0.7,
      room: [0.8, -17],
    },
  ],
  plateTheirs: [
    {
      L: [T(C('cardSlide8'), { trim: 1, rate: 0.72, lp: 3000 })],
      len: 0.6,
      out: 0.25,
      room: [0.5, -18],
    },
  ],
};
