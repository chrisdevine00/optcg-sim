/**
 * Playmat mode when the iPad is turned in the middle of a game, and turned back: the board is laid out
 * again, and what the player was asked, had chosen and had open is as it was, on the screen and clear of
 * the status bar and the home indicator.
 */
import { expect, test, type Locator, type Page } from '@playwright/test';
import { SCENARIOS } from '../src/play/setup/scenarios.ts';
import { nextDecision, serveArt } from './game-support.ts';
import { settledBox } from './support/drag.ts';
import { press, spotOn } from './support/finger.ts';
import { matGame, openMat } from './support/mat.ts';
import { listen, notched, state, turn, turned, wrong, type Size } from './support/turn.ts';

const json = (s: unknown) =>
  `scenario=json:${Buffer.from(JSON.stringify(s)).toString('base64url')}`;
const FILLER = 'ST05-007';
const many = (id: string, n: number) => Array.from({ length: n }, () => id);
const LATE = 'scenario=late&seed=7&speed=step';
/** Saul's search of the deck: a choice in the bottom sheet. */
const SEARCH = json({
  mode: 'ai',
  seed: 9,
  turn: 3,
  activePlayer: 'p1',
  firstPlayer: 'p1',
  p1: {
    leader: 'OP17-058',
    life: many(FILLER, 3),
    hand: ['OP17-089', FILLER, 'OP17-094', FILLER],
    costArea: { active: 6, rested: 2 },
    deck: [FILLER, 'OP17-094', FILLER, ...many(FILLER, 10)],
  },
  p2: { leader: 'ST04-001', life: many(FILLER, 2), hand: [], deck: many('OP01-012', 10) },
});
/** Player 2 attacks; Player 1 has Counters in hand and nothing to block with. */
const siege = () => {
  const s = structuredClone(SCENARIOS['defend']!);
  s.p1.leader = 'OP17-039';
  s.p1.hand = ['OP01-010', 'ST01-003', 'OP01-012', 'OP01-023', 'OP01-010', 'OP17-055', 'OP17-056'];
  s.p1.characters = [];
  s.p1.costArea = { active: 3, rested: 0 };
  return json(s);
};

const MY_LEADER = '[data-zone="my-row"].bc-leader';
const OPP_LEADER = '[data-zone="opp-row"].bc-leader';
const MINE = '[data-zone="my-chars"].bc';
const prompt = (page: Page) => page.locator('#decision.floating');
/** A finger on the part of it that is on the screen (the hand peeks sideways). */
async function touch(l: Locator) {
  const b = (await l.boundingBox())!;
  await l.tap({ position: { x: b.width / 2, y: 14 } });
}
/** How far the prompt is from the card it is about: not where it was before the turn, but near it. */
const NEAR = 240;
const away = async (page: Page, card: string) => {
  const p = await settledBox(prompt(page));
  const c = (await page.locator(card).boundingBox())!;
  return Math.hypot(
    Math.max(c.x - p.x - p.width, p.x - c.x - c.width, 0),
    Math.max(c.y - p.y - p.height, p.y - c.y - c.height, 0),
  );
};
const attack = async (page: Page) => {
  await page.locator(MY_LEADER).tap();
  await page.getByRole('menuitem', { name: /^Attack/ }).tap();
  await page.locator(OPP_LEADER).tap();
  await expect(page.locator('#confirm-attack')).toBeVisible();
};
const besieged = async (page: Page, size: Size) => {
  await openMat(page, `${siege()}&speed=4`, size);
  expect(await nextDecision(page)).toBe('main');
  await attack(page);
  await page.locator('#confirm-attack').tap();
  expect(await nextDecision(page)).toBe('counter');
  await touch(page.locator('.hand-veil'));
};

test.describe.configure({ mode: 'parallel' });
test.beforeEach(async ({ page }, info) => {
  test.skip(info.project.name !== '720p', 'sets its own sizes: one run is enough');
  await notched(page);
});

for (const [device, use, sideways] of [
  ['1194x834', { hasTouch: true }, { width: 1194, height: 834 }],
  // An iPad 10th generation, as Chromium imitates a touch device: the runtime viewport meta applies.
  [
    '1180x820 touch',
    { hasTouch: true, isMobile: true, screen: { width: 820, height: 1180 } },
    { width: 1180, height: 820 },
  ],
  ['1366x1024', { hasTouch: true }, { width: 1366, height: 1024 }],
] as const)
  for (const [first, start] of [
    ['sideways first', sideways],
    ['upright first', turned(sideways)],
  ] as const)
    test.describe(`${device}, ${first}`, () => {
      test.use(use);

      /** Turned, and turned back: `same` is as it was, and nothing is out of place. */
      const survives = async (page: Page, errors: string[], also?: () => Promise<void>) => {
        await page.waitForTimeout(800);
        expect(await wrong(page), 'before').toEqual([]);
        const before = await state(page);
        expect(before.focus, 'focus before').not.toBeNull();
        for (const [where, to] of [
          ['turned', turned(start)],
          ['back', start],
        ] as const) {
          await turn(page, to);
          expect(await state(page), where).toEqual(before);
          await expect.poll(() => wrong(page), where).toEqual([]);
          await also?.();
        }
        expect(errors).toEqual([]);
      };

      test('a selected card keeps its bar', async ({ page }) => {
        const errors = listen(page);
        await matGame(page, LATE, start);
        await page.locator(MINE).first().tap();
        await expect(page.getByRole('menuitem', { name: /^Attack/ })).toBeVisible();
        await survives(page, errors);
        // Its bar works where it now is.
        await turn(page, turned(start));
        await page.getByRole('menuitem', { name: /^Attack/ }).tap();
        await expect(page.locator('[data-glyph="target"]').first()).toBeVisible();
        // So does aiming, from here.
        await turn(page, start);
        await survives(page, errors);
      });

      test('the count of DON!! to give', async ({ page }) => {
        const errors = listen(page);
        await matGame(page, LATE, start);
        await page.locator(MY_LEADER).focus();
        await page.keyboard.press('+');
        await page.keyboard.press('3');
        await expect(page.getByRole('spinbutton')).toBeFocused();
        await survives(page, errors, () =>
          expect(page.getByRole('spinbutton')).toHaveAttribute('aria-valuenow', '3'),
        );
      });

      test('an attack waiting to be confirmed', async ({ page }) => {
        const errors = listen(page);
        await matGame(page, LATE, start);
        await attack(page);
        await survives(page, errors, async () => {
          // (At 834 px wide, which no iPad's page is, the only room clear of both is over the hand.)
          if (page.viewportSize()!.width !== 834)
            expect(await away(page, OPP_LEADER)).toBeLessThan(NEAR);
        });
        await turn(page, turned(start));
        await page.locator('#confirm-attack').tap();
        await expect(page.locator('.log-ol')).toContainText(/attack/i);
      });

      test('the Counter step with cards staged', async ({ page }) => {
        const errors = listen(page);
        const staged = page.locator('.board [data-zone="hand"] .tg.you');
        await besieged(page, start);
        const lit = page.locator('[data-zone="hand"][data-glyph="play"]');
        await touch(lit.first());
        await touch(lit.nth(1));
        await expect(staged).toHaveCount(2);
        const marks = await staged.allTextContents();
        await survives(page, errors, async () => {
          expect(await staged.allTextContents()).toEqual(marks);
          expect(await away(page, MY_LEADER)).toBeLessThan(NEAR);
          // Every control of the panel, without scrolling. (An iPad is never 834 px wide: the page is
          // laid out 1024 px wide there.)
          if (page.viewportSize()!.width === 834) return;
          expect(
            await prompt(page)
              .locator('.dec-body')
              .evaluate((e) => e.scrollHeight - e.clientHeight),
          ).toBeLessThanOrEqual(1);
        });
        await turn(page, turned(start));
        // The staged cards are what is used.
        await expect(page.locator('[data-zone="hand"].bc')).toHaveCount(7);
        await page.locator('#play-anyway').tap();
        await expect(page.locator('.log-ol')).toContainText(/Counter/);
      });

      test('a choice in the sheet with a card chosen', async ({ page }) => {
        const errors = listen(page);
        await matGame(page, `${SEARCH}&speed=4`, start);
        await touch(page.locator('[data-zone="hand"][data-card="OP17-089"]'));
        await page.getByRole('menuitem', { name: /^Play/ }).tap();
        if ((await nextDecision(page)) === 'optional') await page.locator('#use-btn').tap();
        await page.locator('.mat-sheet-cards .bc.legal').first().tap();
        const count = page.locator('#decision.sheet .count-line');
        await expect(count).toContainText('1 of');
        const words = (await count.textContent())!;
        await survives(page, errors, () => expect(count).toHaveText(words));
        await turn(page, turned(start));
        await page.locator('#choose-done').tap();
        await expect(page.locator('#decision.sheet .count-line')).toHaveCount(0);
      });

      test('the opening hand', async ({ page }) => {
        const errors = listen(page);
        await openMat(page, 'p1=training%3Afranky-base&p2=OP17-039-rocks%231&seed=7', start);
        if ((await nextDecision(page)) === 'chooseFirst') {
          await survives(page, errors);
          await page.locator('#first-btn').tap();
        }
        expect(await nextDecision(page)).toBe('mulligan');
        await expect(page.locator('.bc-spread')).toHaveCount(5);
        await survives(page, errors, () => expect(page.locator('.bc-spread')).toHaveCount(5));
        // Put away, the question is a prompt.
        await page.getByRole('button', { name: 'See the board' }).tap();
        await expect(prompt(page)).toBeVisible();
        await survives(page, errors);
      });

      test('Watch: the drawer, with a note half written', async ({ page }) => {
        const errors = listen(page);
        await page.setViewportSize(start);
        await page.addInitScript(() => window.localStorage.setItem('optcg.playmat.v1', 'on'));
        await serveArt(page);
        await page.goto(
          './watch?a=training%3Afranky-base&b=training%3Afranky-gp&ta=rookie&tb=rookie&seed=7&start=1',
        );
        await expect(page.locator('.mat-plate')).toHaveCount(1, { timeout: 30_000 });
        await page.locator('.mat-plate #next-btn').tap();
        await expect(page.getByTestId('watch-status')).toHaveText('Stopped before the next move.', {
          timeout: 30_000,
        });
        await page.getByRole('button', { name: 'Reasons', exact: true }).tap();
        await page.getByTestId('watch-flag').tap();
        const note = page.getByTestId('watch-note');
        await note.tap();
        await page.keyboard.type('Keep the block');
        for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowLeft');
        const caret = () => note.evaluate((e: HTMLTextAreaElement) => e.selectionStart);
        expect(await caret()).toBe(9);
        await survives(page, errors, async () => expect(await caret()).toBe(9));
        await page.keyboard.type('whole ');
        await expect(note).toHaveValue('Keep the whole block');
      });

      test('the menu', async ({ page }) => {
        const errors = listen(page);
        await matGame(page, LATE, start);
        await page.locator('.mat-menu').tap();
        const menu = page.locator('.game-menu');
        await expect(menu).toBeVisible();
        await page.keyboard.press('ArrowDown');
        await survives(page, errors, () => expect(menu).toBeVisible());
        await page.keyboard.press('Escape');
        await expect(menu).toHaveCount(0);
        await expect(page.locator('.mat-menu')).toBeFocused();
      });

      for (const how of ['real', 'safari'] as const)
        test(`a held card closes, and the lift does nothing (${how})`, async ({ page }) => {
          const errors = listen(page);
          await matGame(page, LATE, start);
          await page.locator(MY_LEADER).focus();
          // (High up, so that the finger is on the screen both ways.)
          const card = page.locator(OPP_LEADER);
          const before = await state(page);
          for (const to of [turned(start), start]) {
            const f = await press(page, await spotOn(card), how);
            await expect(page.locator('.mat-hold')).toBeVisible();
            await turn(page, to);
            await expect(page.locator('.mat-hold')).toHaveCount(0);
            await f.up();
            await page.waitForTimeout(150);
            expect(await state(page)).toEqual(before);
            expect(await wrong(page)).toEqual([]);
          }
          expect(errors).toEqual([]);
        });
    });
