/**
 * Playmat mode: what a staged Counter adds can be read on its card, whatever the hand's size and the
 * window's, and is over no card (board.md §2.6).
 */
import { expect, test, type Page } from '@playwright/test';
import { SCENARIOS } from '../src/play/setup/scenarios.ts';
import { nextDecision } from './game-support.ts';
import { openMat } from './support/mat.ts';
import { notched, type Size } from './support/turn.ts';

const MY_LEADER = '[data-zone="my-row"].bc-leader';
const OPP_LEADER = '[data-zone="opp-row"].bc-leader';
const LIT = '.board .bc[data-zone="hand"][data-glyph="play"]';
const MARK = '.board .bc[data-zone="hand"] .tg.you';

test.describe.configure({ mode: 'parallel' });
test.use({ hasTouch: true });
test.beforeEach(async ({ page }, info) => {
  test.skip(info.project.name !== '720p', 'sets its own sizes: one run is enough');
  await notched(page);
});

/** Player 1 defends with `n` cards in hand, each a Counter. */
async function defending(page: Page, n: number, size: Size) {
  const s = structuredClone(SCENARIOS['defend']!);
  s.p1.hand = Array.from({ length: n }, () => 'OP01-010');
  s.p1.characters = [];
  s.p1.costArea = { active: 5, rested: 5 };
  // (Too strong to stop: every Counter stays worth staging.)
  s.p2.leader = { card: 'ST04-001', don: 10 };
  s.p2.costArea = { active: 0, rested: 0 };
  const query = Buffer.from(JSON.stringify(s)).toString('base64url');
  await openMat(page, `scenario=json:${query}&speed=4`, size);
  expect(await nextDecision(page)).toBe('main');
  await page.locator(MY_LEADER).tap();
  await page.getByRole('menuitem', { name: /^Attack/ }).tap();
  await page.locator(OPP_LEADER).tap();
  await page.locator('#confirm-attack').tap();
  expect(await nextDecision(page)).toBe('counter');
  await page.locator('.hand-veil').tap();
  await expect(page.locator(LIT)).toHaveCount(n);
}

/**
 * What keeps a staged card's mark from being read, or what it covers: looked at point by point, in the
 * order things are painted.
 */
const hiddenMarks = (page: Page) =>
  page.evaluate(() => {
    const all = document.createElement('style');
    all.textContent = '* { pointer-events: auto !important; }';
    document.head.append(all);
    const out = new Set<string>();
    const cards = [...document.querySelectorAll<HTMLElement>('.board .bc[data-zone="hand"]')];
    cards.forEach((card, i) => {
      for (const tag of card.querySelectorAll<HTMLElement>('.tags.above .tg.you')) {
        const r = tag.getBoundingClientRect();
        const turn =
          (parseFloat(getComputedStyle(card).getPropertyValue('--fan-rot')) || 0) * (Math.PI / 180);
        const [w, h] = [tag.offsetWidth / 2 - 2, tag.offsetHeight / 2 - 2];
        for (let a = -1; a <= 1; a += 0.125)
          for (const b of [-1, 0, 1]) {
            const [dx, dy] = [a * w, b * h];
            const stack = document
              .elementsFromPoint(
                r.x + r.width / 2 + dx * Math.cos(turn) - dy * Math.sin(turn),
                r.y + r.height / 2 + dx * Math.sin(turn) + dy * Math.cos(turn),
              )
              // (Layers over the whole board that paint nothing here: a drag's, the arrow's.)
              .filter((e) => !(e instanceof SVGSVGElement) && !e.closest('[class^="drag-"]'));
            const at = stack.findIndex((e) => tag.contains(e));
            const name = (e: Element) => `${e.tagName}.${e.className}`;
            const what = `mark ${i + 1} of ${cards.length} (${tag.textContent})`;
            if (at < 0) out.add(`${what} is off the window`);
            else if (at > 0) out.add(`${what} is under ${name(stack[0]!)}`);
            for (const e of stack)
              if (e.matches('.bc-face, .tok, .hand-out, .dplate, .btn, .tg') && !tag.contains(e))
                out.add(`${what} is over ${name(e)}`);
          }
      }
    });
    all.remove();
    return [...out];
  });

for (const [width, height] of [
  [1180, 820],
  [1194, 834],
  [1366, 1024],
  [1024, 1366],
  [1024, 1473],
] as const)
  for (const hands of [
    [1, 2, 3, 4, 5],
    [6, 7, 8, 9, 10],
  ])
    test(`${width}x${height}: the marks of ${hands[0]} to ${hands.at(-1)} cards in hand`, async ({
      page,
    }) => {
      const found: string[] = [];
      for (const n of hands) {
        await defending(page, n, { width, height });
        const cards = page.locator('.board .bc[data-zone="hand"]');
        for (let i = 0; i < n; i++) {
          // (Pressed, not tapped: a finger leaves its hover behind, which lifts the card.)
          await cards.nth(i).evaluate((e: HTMLElement) => e.click());
          await expect(page.locator(MARK)).toHaveCount(i + 1);
          // The first alone, then the whole hand.
          if (i > 0 && i < n - 1) continue;
          await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
          await page.waitForTimeout(700);
          found.push(...(await hiddenMarks(page)));
        }
      }
      expect(found).toEqual([]);
    });
