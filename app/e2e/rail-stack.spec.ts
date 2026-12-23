/**
 * The side panel is a stack (owner, 2026-12-22): reading a card never hides what the player must
 * read or press. Each check opens card details, then asks the browser what is drawn on top at points
 * across every instruction and button.
 */
import { expect, test, type Page } from '@playwright/test';
import { chooseAttack, nextDecision, serveArt, startGame } from './game-support.ts';
import { fresh, startAt } from './tutorial-support.ts';
import { load, planted, status } from './review-m8-support.ts';

const SIZES = [
  { width: 1280, height: 720 },
  { width: 1180, height: 820 },
  { width: 1920, height: 1080 },
  { width: 1032, height: 1376 },
];

/** Which of these are covered by something else, or outside their panel, at any sampled point. */
async function covered(page: Page, selectors: string[]): Promise<string[]> {
  return page.evaluate((sels) => {
    const bad: string[] = [];
    for (const sel of sels)
      for (const el of document.querySelectorAll<HTMLElement>(sel)) {
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) continue;
        for (const fx of [0.05, 0.5, 0.95])
          for (const fy of [0.1, 0.5, 0.9]) {
            const x = r.left + r.width * fx;
            const y = r.top + r.height * fy;
            // A passing preview takes no pointer, so its box is tested, not the hit.
            const d = document.querySelector('.dock')?.getBoundingClientRect();
            const under = !!d && x > d.left && x < d.right && y > d.top && y < d.bottom;
            const hit = document.elementFromPoint(x, y);
            if (under || !hit || !(el.contains(hit) || hit.contains(el)))
              bad.push(`${sel} "${(el.textContent ?? '').trim().slice(0, 30)}" at ${fx},${fy}`);
          }
      }
    return bad;
  }, selectors);
}

const details = (page: Page) => page.locator('.dock');

/** A face-up card on the board, hovered: its details open in passing. */
async function readACard(page: Page) {
  await page.mouse.move(2, 2);
  await page.locator('.bc-leader[data-zone="my-row"]').first().hover();
  await expect(details(page)).toBeVisible();
}

for (const size of SIZES) {
  const at = `${size.width}×${size.height}`;
  test.describe(at, () => {
    test.beforeEach(async ({ page }, info) => {
      test.skip(info.project.name !== '720p', 'sets its own sizes: once is enough');
      await page.setViewportSize(size);
    });

    for (let n = 1; n <= 8; n++)
      test(`tutorial step ${n}: the instruction and its buttons stay in sight`, async ({
        page,
      }) => {
        await fresh(page);
        await startAt(page, n);
        await readACard(page);
        const must = ['.tut-card h3', '.tut-prompt', '.tut-actions button', '.dec-foot button'];
        await expect.poll(() => covered(page, must)).toEqual([]);
      });

    test('a game with the coach open: the coach and the decision stay in sight', async ({
      page,
    }) => {
      await startGame(page, 'scenario=late');
      const open = page.getByRole('button', { name: 'Open the coach' });
      if (await open.count()) await open.click();
      await readACard(page);
      await expect
        .poll(() => covered(page, ['.coach-btn', '#decision-title', '.dec-foot button']))
        .toEqual([]);
    });

    test('defending: the choice and its buttons stay in sight', async ({ page }) => {
      await startGame(page, 'scenario=defend&speed=4');
      expect(await nextDecision(page)).toBe('main');
      await page.locator('[data-zone="my-row"].bc-leader').click();
      await chooseAttack(page);
      await page.locator('[data-zone="opp-row"].bc-leader').click();
      await page.locator('#confirm-attack').click();
      expect(await nextDecision(page)).toBe('block');
      await readACard(page);
      await expect
        .poll(() => covered(page, ['#decision-title', '#decision .dec-foot button']))
        .toEqual([]);
    });

    test('Watch: the side panel stays in sight', async ({ page }) => {
      await serveArt(page);
      await page.goto(
        './watch?a=training%3Afranky-base&b=training%3Afranky-gp&ta=rookie&tb=rookie&seed=7&start=1',
      );
      await expect(page.getByTestId('watch-panel')).toBeVisible({ timeout: 30_000 });
      await readACard(page);
      await expect
        .poll(() =>
          covered(page, ['.watch-title', '.watch-controls button', '.watch-detail .watch-h2']),
        )
        .toEqual([]);
    });

    test('Watch: new moves never scroll the buttons away', async ({ page }) => {
      await serveArt(page);
      await page.goto(
        './watch?a=training%3Afranky-base&b=training%3Afranky-gp&ta=rookie&tb=rookie&seed=7&start=1',
      );
      const next = page.getByTestId('watch-next');
      await expect(next).toBeEnabled({ timeout: 30_000 });
      await readACard(page);
      for (let i = 0; i < 6; i++) {
        // By script: a real click would scroll the button back into sight and hide the fault.
        await next.evaluate((el: HTMLElement) => el.click());
        await expect(page.locator('.watch-row')).not.toHaveCount(i, { timeout: 30_000 });
        await expect(next).toBeEnabled({ timeout: 30_000 });
      }
      await expect
        .poll(() => covered(page, ['.watch-title', '.watch-controls button']))
        .toEqual([]);
      // The newest decision is still the one in sight in the list.
      const atEnd = await page
        .locator('.watch-list')
        .evaluate((el) => el.scrollHeight - el.clientHeight - el.scrollTop);
      expect(atEnd).toBeLessThan(4);
    });

    test('Study: the side panel stays in sight', async ({ page }) => {
      const g = planted()['missed-lethal']!;
      await load(page, [g], `./reviews/${g.id}`);
      await page.reload();
      await expect(status(page)).toContainText(/\d flags?/, { timeout: 45_000 });
      const flags = page.getByRole('listbox', { name: /^Flags/ });
      await flags.getByRole('option').first().click();
      await flags.focus();
      await page.keyboard.press('Enter');
      await expect(page.getByTestId('study-rail')).toBeVisible();
      await readACard(page);
      await expect
        .poll(() => covered(page, ['.study-head button', '.study-note', '.study-foot button']))
        .toEqual([]);
    });
  });
}

test.describe('minimize and remove', () => {
  test.beforeEach(() => {
    test.skip(test.info().project.name !== '720p', 'the same controls at every size');
  });

  test('the log minimizes, is removed, and comes back from the menu; a reload remembers', async ({
    page,
  }) => {
    await startGame(page, 'scenario=late');
    const log = page.getByRole('region', { name: 'Event log' });
    await page.getByRole('button', { name: 'Minimize the event log' }).click();
    await expect(page.locator('.log-list')).toBeHidden();
    expect((await log.boundingBox())!.height).toBe(32);
    await page.reload();
    await page.getByRole('button', { name: 'Open the event log' }).click();
    await expect(page.locator('.log-list')).toBeVisible();
    await page.getByRole('button', { name: 'Remove the event log' }).click();
    await expect(log).toHaveCount(0);
    await page.getByRole('button', { name: 'Game menu' }).click();
    await page.getByRole('menuitem', { name: 'Show: Event log' }).click();
    await expect(page.locator('.log-list')).toBeVisible();
  });

  test('the coach is removed from the menu, and C brings it back', async ({ page }) => {
    await startGame(page, 'scenario=late');
    await page.getByRole('button', { name: 'Game menu' }).click();
    await page.getByRole('menuitem', { name: '✓ Show: Coach' }).click();
    await expect(page.locator('.coach')).toHaveCount(0);
    await page.keyboard.press('c');
    await expect(page.locator('.coach')).toBeVisible();
  });

  test('card details minimize to the name, and I opens them again', async ({ page }) => {
    await startGame(page, 'scenario=late');
    const leader = page.locator('.bc-leader[data-zone="my-row"]').first();
    await leader.click();
    await page.getByRole('button', { name: 'Minimize the card details' }).click();
    await expect(details(page).locator('.dock-bar-name')).toBeVisible();
    await expect(details(page).locator('.dock-text')).toBeHidden();
    expect((await details(page).boundingBox())!.height).toBeLessThanOrEqual(36);
    await leader.focus();
    await page.keyboard.press('i');
    await expect(details(page).locator('.dock-text')).toBeVisible();
  });

  test('the game menu is over an open card, never under it', async ({ page }) => {
    await startGame(page, 'scenario=late');
    await page.locator('.bc-leader[data-zone="my-row"]').first().click();
    await expect(details(page)).toBeVisible();
    await page.getByRole('button', { name: 'Game menu' }).click();
    await expect(page.locator('.game-menu .mi').last()).toBeVisible();
    const hidden = await page.locator('.game-menu .mi').evaluateAll((els) =>
      els
        .filter((el) => {
          const r = el.getBoundingClientRect();
          const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
          return !el.contains(hit);
        })
        .map((el) => el.textContent),
    );
    expect(hidden).toEqual([]);
  });

  test('a tutorial step minimizes to its title and "Do this"', async ({ page }) => {
    await fresh(page);
    await startAt(page, 1);
    await page.getByRole('button', { name: 'Minimize the tutorial step' }).click();
    await expect(page.locator('.tut-intro')).toBeHidden();
    await expect(page.locator('.tut-prompt')).toBeVisible();
    await page.getByRole('button', { name: 'Open the tutorial step' }).click();
    await expect(page.locator('.tut-intro')).toBeVisible();
  });
});
