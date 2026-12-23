/**
 * Pixel baselines of playmat mode, as screens.spec.ts has them for the other screens (same rules: when
 * they run, why they skip, and why no card art is in one). The mat is a tablet's, so each is taken at an
 * iPad's size, both ways up, by touch, and once: the project's own window size is not used.
 *
 * Revert that fails it: move a control of the plate (app/src/play/mat/mat.css) with a baseline present.
 */
import { expect, test, type Page } from '@playwright/test';
import { nextDecision, withDeck } from '../game-support.ts';
import { SCENARIOS } from '../../src/play/setup/scenarios.ts';
import { spotOn } from '../support/finger.ts';
import { SIDEWAYS, UPRIGHT } from '../support/mat.ts';
import { prepare, settle, skipReason } from './support.ts';

test.use({ hasTouch: true, isMobile: true });

async function play(page: Page, query: string): Promise<string> {
  await page.addInitScript(() => window.localStorage.setItem('optcg.playmat.v1', 'on'));
  await page.goto(
    `./play?${withDeck(query)}&speed=step&opp=rookie&seed=7&aibudget=iterations&start=1`,
  );
  await expect(page.locator('.mat-plate')).toHaveCount(1, { timeout: 15_000 });
  return nextDecision(page);
}

/** Your first turn, the opening hand kept: the empty board, the plate and the hand. */
async function opening(page: Page) {
  if ((await play(page, 'first=me')) === 'chooseFirst') await page.locator('#first-btn').tap();
  await page.locator('#keep-btn').tap();
  await expect(page.locator('.mat-plate').getByTestId('end-turn')).toBeEnabled();
  await expect(page.locator('.zone.spread')).toHaveCount(0);
}

/** Late in a game, with cards rested and given DON!!: their Leader attacks yours, and you hold Counters. */
const attacked = () => {
  const s = structuredClone(SCENARIOS['lateHotseat']!);
  s.turn = 8;
  s.activePlayer = 'p2';
  // (A Leader that asks nothing of its own when it is attacked.)
  s.p1.leader = 'ST01-001';
  s.p1.hand = ['OP01-010', 'ST01-003', 'OP01-012', 'OP17-055', 'OP17-056'];
  s.p1.characters = [{ card: 'OP17-040', rested: true, don: 1 }, 'OP17-044', 'OP09-072'];
  s.p1.trash = ['OP17-046', 'OP17-052'];
  s.p1.costArea = { active: 3, rested: 3 };
  s.p2.leader = { card: 'OP17-058', don: 2 };
  s.p2.characters = [{ card: 'EB04-031', rested: true }, 'OP17-074'];
  s.p2.trash = ['OP17-073'];
  s.p2.costArea = { active: 2, rested: 4 };
  return `scenario=json:${Buffer.from(JSON.stringify(s)).toString('base64url')}`;
};

/** The defense: the hand shown, one Counter added, the prompt beside the battle. */
async function battle(page: Page) {
  expect(await play(page, attacked())).toBe('main');
  await page.locator('[data-zone="my-row"].bc-leader').tap();
  await page.getByRole('menuitem', { name: /^Attack/ }).tap();
  await page.locator('[data-zone="opp-row"].bc-leader').tap();
  await page.locator('#confirm-attack').tap();
  // (The attacker's own effect, declined.)
  if ((await nextDecision(page)) === 'optional') await page.locator('#skip-btn').tap();
  await expect(page.locator('#decision')).toHaveAttribute('data-kind', 'block');
  await page.locator('.hand-veil').tap();
  // (Where the finger lands on the card itself: a hand's cards overlap, and slide in.)
  const counter = page.locator('[data-zone="hand"][data-glyph="play"]').first();
  const at = await spotOn(counter);
  await page.touchscreen.tap(at.x, at.y);
  await expect(page.locator('.board [data-zone="hand"] .tg.you')).toHaveCount(1);
}

/** The file names, in the order of screens.spec.ts, and what is on each. */
const SCREENS = [
  { name: '16-mat-sideways-opening', size: SIDEWAYS, show: opening },
  { name: '17-mat-sideways-battle', size: SIDEWAYS, show: battle },
  { name: '18-mat-upright-opening', size: UPRIGHT, show: opening },
  { name: '19-mat-upright-battle', size: UPRIGHT, show: battle },
];

for (const { name, size, show } of SCREENS)
  test(`screen ${name}`, async ({ page }, info) => {
    test.skip(info.project.name !== '720p', 'sets its own sizes: one run is enough');
    const why = skipReason(info, name);
    test.skip(why !== null, why ?? '');
    await page.setViewportSize(size);
    await prepare(page);
    // Nor the three official images the app ships: large on the mat, they would be Bandai art in one
    // more place, and the renderer scales them in one of two ways from run to run.
    await page.route('**/card-backs/**', (r) => r.abort());
    await show(page);
    await settle(page);
    await expect(page).toHaveScreenshot(`${name}.png`);
  });
