import { describe, expect, it } from 'vitest';
import { BAR_H, railStack, type Span, type StackIn } from '../src/play/rail/stack.ts';
import { DEFAULT_SECTIONS, parseSections } from '../src/play/rail/sections.ts';

const base: StackIn = {
  top: 76,
  end: 720,
  details: null,
  detailsMax: 384,
  log: 'open',
  coach: 48,
  coachMin: 48,
  main: 248,
  mainMin: 248,
};

describe('the side panel is a stack', () => {
  it('with no card shown, keeps the places of board.md §3.1', () => {
    const s = railStack(base);
    expect(s.log).toEqual({ top: 76, h: 348 });
    expect(s.coach).toEqual({ top: 424, h: 48 });
    expect(s.main).toEqual({ top: 472, h: 248 });
  });

  it('no two sections overlap, whatever is open, at any height', () => {
    for (const end of [600, 720, 820, 1080, 1376])
      for (const details of [null, 32, 150, 270, 500, 900])
        for (const log of ['open', 'min', 'off'] as const)
          for (const coach of [0, 48, 244, 368])
            for (const main of [0, 100, 248, 500, end - 76])
              for (const mainMin of [0, 240, 430, 640]) {
                if (coach + main > end - 76) continue;
                const s = railStack({
                  ...base,
                  end,
                  details,
                  log,
                  coach,
                  coachMin: Math.min(coach, 132),
                  main,
                  mainMin,
                });
                const at = JSON.stringify({ end, details, log, coach, main, mainMin, s });
                const order = [s.details, s.log, s.coach, s.main].filter((x): x is Span => !!x);
                let y = 76;
                for (const x of order) {
                  if (x.h === 0) continue;
                  expect(x.h, at).toBeGreaterThan(0);
                  expect(x.top, at).toBeGreaterThanOrEqual(y);
                  y = x.top + x.h;
                }
                expect(y, at).toBeLessThanOrEqual(end);
                // What must be read keeps its height, unless a title bar alone does not fit.
                const min = Math.min(main, mainMin);
                if (end - 76 - min - Math.min(coach, 132) >= BAR_H + 8)
                  expect(s.main.h, at).toBeGreaterThanOrEqual(min);
              }
  });

  it('the log gives way first, then the open coach, and the decision never does', () => {
    const s = railStack({ ...base, coach: 244, coachMin: 132, details: 300 });
    expect(s.coach.h).toBeGreaterThanOrEqual(132);
    expect(s.main).toEqual({ top: 472, h: 248 });
  });

  it('the latest move stays in sight beside tall card details', () => {
    const s = railStack({ ...base, details: 900 });
    expect(s.log.h).toBeGreaterThanOrEqual(56);
    expect(s.details!.h).toBeGreaterThanOrEqual(200);
  });

  it('with no room for its text, card details are a title bar', () => {
    const s = railStack({ ...base, coach: 0, main: 644, mainMin: 590, details: 300 });
    expect(s.details!.h).toBe(BAR_H);
    expect(s.main.h).toBeGreaterThanOrEqual(590);
  });

  it('a minimized log is its title bar; a removed one is nothing', () => {
    expect(railStack({ ...base, log: 'min' }).log.h).toBe(BAR_H);
    expect(railStack({ ...base, log: 'off' }).log.h).toBe(0);
  });
});

describe('the sections kept in this browser', () => {
  it('reads what it wrote, and takes anything else as the default', () => {
    expect(parseSections('{"log":"min","coach":"off"}')).toEqual({
      ...DEFAULT_SECTIONS,
      log: 'min',
      coach: 'off',
    });
    for (const bad of [null, '', '{', 'null', '7', '{"log":3,"main":"off"}'])
      expect(parseSections(bad)).toEqual(DEFAULT_SECTIONS);
  });
});
