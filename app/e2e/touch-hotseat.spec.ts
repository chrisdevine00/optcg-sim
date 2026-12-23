/**
 * Touch hotseat defence (review M3-32), with real touch input: a tap on the veil shows the hand
 * until "Hide my hand" or the commit, and taps stage Counters while it is shown. In both layouts: on
 * the mat (a tablet's default) and beside the side panel.
 */
import { expect, test, type Page } from '@playwright/test';
import { nextDecision, startGame } from './game-support.ts';

test.use({ hasTouch: true, viewport: { width: 1024, height: 690 } });

async function open(page: Page, mode: 'on' | 'off') {
  await page.addInitScript((v) => window.localStorage.setItem('optcg.playmat.v1', v), mode);
  await startGame(page, 'scenario=defend&speed=4');
  await expect(page.locator('.mat-plate')).toHaveCount(mode === 'on' ? 1 : 0);
}

for (const [where, mode] of [
  ['on the mat', 'on'],
  ['beside the side panel', 'off'],
] as const) {
  test(`${where}: a defender on a touch screen can see their hand and stage Counters`, async ({
    page,
  }) => {
    await open(page, mode);
    expect(await nextDecision(page)).toBe('main');
    await page.locator('[data-zone="my-row"].bc-leader').tap();
    // A tap shows the card's action bar (PD-9); Attack there starts targeting.
    await page.getByRole('menuitem', { name: /^Attack/ }).tap();
    await page.locator('[data-zone="opp-row"].bc-leader').tap();
    await page.locator('#confirm-attack').tap();
    expect(await nextDecision(page)).toBe('block');
    // Tap: the hand shows, and stays shown with no finger down.
    await page.locator('.hand-veil').tap();
    const counters = page.locator('[data-zone="hand"][data-glyph="play"]');
    await expect(counters).toHaveCount(4);
    await counters.first().tap();
    await expect(page.locator('[data-zone="hand"][data-glyph="pick"]')).toHaveCount(1);
    // Hide my hand: veiled again; the staging is kept, as a count.
    await page.locator('#hide-hand').tap();
    await expect(page.locator('.hand-veil')).toBeVisible();
    await expect(page.locator('#decision')).toContainText('1 staged');
    // Show again and stage enough to stop the attack (8000 vs 7000), then commit.
    await page.locator('.hand-veil').tap();
    await page.locator('[data-zone="hand"][data-glyph="play"]').first().tap();
    await page.locator('[data-zone="hand"][data-glyph="play"]').first().tap();
    await expect(page.locator('#commit-defence')).toContainText('Counter +3000');
    await page.locator('#commit-defence').tap();
    await expect(page.locator('.log-row').filter({ hasText: 'Attack fails' })).toHaveCount(1);
    // The commit ended the reveal: no hand is on screen for whoever looks next.
    await expect(page.locator('.bc[data-zone="hand"]')).toHaveCount(0);
  });

  test(`${where}: the commit ends a touch reveal before a same-seat decision (M3-38)`, async ({
    page,
  }) => {
    await open(page, mode);
    expect(await nextDecision(page)).toBe('main');
    await page.locator('[data-zone="my-row"].bc-leader').tap();
    // A tap shows the card's action bar (PD-9); Attack there starts targeting.
    await page.getByRole('menuitem', { name: /^Attack/ }).tap();
    await page.locator('[data-zone="opp-row"].bc-leader').tap();
    await page.locator('#confirm-attack').tap();
    expect(await nextDecision(page)).toBe('block');
    await page.locator('.hand-veil').tap();
    await expect(page.locator('[data-zone="hand"][data-glyph="play"]')).toHaveCount(4);
    // Taking the hit is a commit; the damage decision is the same seat's, so only the commit
    // itself can have hidden the hand.
    await page.locator('#take-hit').tap();
    expect(await nextDecision(page)).toBe('trigger');
    await expect(page.locator('.hand-veil')).toBeVisible();
    await expect(page.locator('.bc[data-zone="hand"]')).toHaveCount(0);
    await expect(page.getByTestId('life-card')).toHaveCount(0);
  });
}
