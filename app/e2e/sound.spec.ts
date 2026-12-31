/**
 * Sound effects (docs/design/sound.md) in the browser: the switch in Settings and in both boards'
 * menus, what a move, a lesson and a rewind make heard, and a browser that has no sound to give.
 * The player tells the page what it played (`optcg:sound`); the sounds themselves are measured in
 * app/test/sound.test.ts.
 */
import { expect, test, type Page } from '@playwright/test';
import { nextDecision, serveArt, startGame } from './game-support.ts';
import { matGame } from './support/mat.ts';

const KEY = 'optcg.sound.v1';
type Win = Window & { heard: string[] };

/** Everything heard since, and every error the page made. */
async function listen(page: Page, on: boolean) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.addInitScript(
    ([key, v]) => {
      const w = window as unknown as Win;
      w.heard = [];
      window.addEventListener('optcg:sound', (e) =>
        w.heard.push((e as CustomEvent<string>).detail),
      );
      // Only the first time: what the test then switches is what is remembered.
      if (v && !window.localStorage.getItem(key!)) window.localStorage.setItem(key!, v);
    },
    [KEY, on ? 'on' : ''] as const,
  );
  return errors;
}
const heard = (page: Page) => page.evaluate(() => (window as unknown as Win).heard);
const forget = (page: Page) =>
  page.evaluate(() => {
    (window as unknown as Win).heard.length = 0;
  });
const player = (page: Page) => {
  const got: string[] = [];
  page.on('request', (r) => /\/player-[\w-]+\.js|\.m4a$/.test(r.url()) && got.push(r.url()));
  return got;
};

test.describe.configure({ mode: 'parallel' });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== '720p', 'sets its own sizes: one run is enough');
});

test('off until it is turned on in Settings: a sample then, and it is remembered', async ({
  page,
}) => {
  const errors = await listen(page, false);
  const fetched = player(page);
  await serveArt(page);
  await page.goto('./settings');
  const group = page.getByRole('group', { name: 'Sound effects' });
  await expect(group.getByRole('radio', { name: 'Off' })).toBeChecked();
  expect(fetched).toEqual([]);
  await group.getByRole('radio', { name: 'On', exact: true }).check();
  await expect.poll(() => heard(page)).toEqual(['turn']);
  await page.reload();
  await expect(group.getByRole('radio', { name: 'On', exact: true })).toBeChecked();
  // Nothing is played for opening the page again.
  expect(await heard(page)).toEqual([]);
  await group.getByRole('radio', { name: 'Off' }).check();
  await page.reload();
  await expect(group.getByRole('radio', { name: 'Off' })).toBeChecked();
  expect(errors).toEqual([]);
});

for (const board of ['mat', 'classic'] as const) {
  test(`${board}: the switch in the menu, a move heard, and a rewind silent`, async ({ page }) => {
    const errors = await listen(page, false);
    const fetched = player(page);
    const q = 'scenario=full&speed=4';
    if (board === 'mat') await matGame(page, q);
    else {
      await page.addInitScript(() => window.localStorage.setItem('optcg.playmat.v1', 'off'));
      await startGame(page, q);
      await expect(page.locator('.mat-bar')).toHaveCount(0);
    }
    expect(await nextDecision(page)).toBe('main');
    const leader = page.locator('[data-zone="my-row"].bc-leader');
    const give = async () => {
      await page
        .locator('[data-zone="my-row"].rowbtn.legal, .costarea .rowbtn.legal')
        .first()
        .click();
      await leader.click();
      await expect(leader).toHaveAccessibleName(/6000 power, 1 DON!!/);
      await page.keyboard.press('Escape');
    };
    const undo = async () => {
      await page.locator('#decision-title').focus();
      await page.keyboard.press('u');
      await expect(leader).toHaveAccessibleName(/5000 power/);
    };
    const flip = async () => {
      await page.getByRole('button', { name: 'Game menu' }).click();
      await page.getByRole('switch', { name: 'Sound effects' }).click();
    };
    // Off: nothing is heard, and nothing was loaded for it.
    await give();
    await undo();
    expect(await heard(page)).toEqual([]);
    expect(fetched).toEqual([]);

    await flip();
    await expect.poll(() => heard(page)).toEqual(['turn']);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(700);
    await forget(page);
    await give();
    await expect.poll(() => heard(page)).toEqual(['don']);
    await undo();
    await page.waitForTimeout(700);
    expect(await heard(page)).toEqual(['don']);

    await flip();
    await page.keyboard.press('Escape');
    await forget(page);
    await give();
    await page.waitForTimeout(700);
    expect(await heard(page)).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test('a lesson: a step missed and a step done', async ({ page }) => {
  const errors = await listen(page, true);
  await page.setViewportSize({ width: 1194, height: 790 });
  await serveArt(page);
  await page.goto('./learn/L04/play');
  const card = page.getByTestId('scene-card');
  await expect(card).toHaveAttribute('data-state', 'playing', { timeout: 30_000 });
  const attack = async (id: string) => {
    await page.locator('[data-zone="my-row"].bc-leader').click();
    await page.locator(`.board .bc[data-card="${id}"]`).first().click();
    await page.locator('#confirm-attack').click();
  };
  await attack('ST22-013');
  await expect(card).toHaveAttribute('data-state', 'missed', { timeout: 15_000 });
  await expect.poll(() => heard(page)).toContain('notYet');
  expect(await heard(page)).toContain('attack');
  await forget(page);
  await page.getByTestId('scene-retry').click();
  await expect(card).toHaveAttribute('data-state', 'playing');
  await page.waitForTimeout(700);
  expect(await heard(page)).toEqual([]);
  await attack('ST22-004');
  await expect(card).toHaveAttribute('data-state', 'done', { timeout: 15_000 });
  await expect.poll(() => heard(page)).toContain('step');
  expect(await heard(page)).not.toContain('notYet');
  expect(errors).toEqual([]);
});

test('a watched game is heard as it is played; skipped to its end, only the end is', async ({
  page,
}) => {
  test.setTimeout(180_000);
  const errors = await listen(page, true);
  await serveArt(page);
  await page.goto(
    './watch?a=training%3Afranky-base&b=training%3Afranky-gp&ta=rookie&tb=rookie&seed=7&start=1',
  );
  const panel = page.getByTestId('watch-panel');
  await expect(panel).toBeVisible({ timeout: 30_000 });
  await panel.getByRole('button', { name: 'Play', exact: true }).click();
  await expect.poll(() => heard(page), { timeout: 60_000 }).not.toEqual([]);
  await page.getByRole('button', { name: /Skip to the end/ }).click();
  // (What had started before the press is over.)
  await page.waitForTimeout(300);
  await forget(page);
  await expect(page.getByTestId('watch-status')).toContainText(/won on turn|draw/, {
    timeout: 150_000,
  });
  await page.waitForTimeout(500);
  expect(['', 'win']).toContain((await heard(page)).join());
  expect(errors).toEqual([]);
});

for (const how of ['missing', 'refused'] as const) {
  test(`audio ${how}: the game goes on without an error`, async ({ page }) => {
    const errors = await listen(page, true);
    await page.addInitScript((h) => {
      const w = window as unknown as { AudioContext?: unknown };
      if (h === 'missing') delete w.AudioContext;
      else
        w.AudioContext = function () {
          throw new Error('no audio device');
        };
    }, how);
    await matGame(page, 'scenario=full&speed=4');
    const leader = page.locator('[data-zone="my-row"].bc-leader');
    await page
      .locator('[data-zone="my-row"].rowbtn.legal, .costarea .rowbtn.legal')
      .first()
      .click();
    await leader.click();
    await expect(leader).toHaveAccessibleName(/6000 power, 1 DON!!/);
    expect(await heard(page)).toEqual([]);
    expect(errors).toEqual([]);
  });
}

for (const motion of ['full', 'reduced'] as const) {
  test(`mat: the name plate of a turn, ${motion} motion`, async ({ page }) => {
    const errors = await listen(page, true);
    await page.emulateMedia({ reducedMotion: motion === 'full' ? 'no-preference' : 'reduce' });
    await page.addInitScript(() => {
      const w = window as unknown as { plates: string[] };
      w.plates = [];
      new MutationObserver((l) => {
        for (const m of l)
          for (const n of m.addedNodes)
            if (n instanceof HTMLElement && n.matches('.mat-turn'))
              w.plates.push(`${n.classList[1]}: ${n.textContent}`);
      }).observe(document, { childList: true, subtree: true });
    });
    const plates = () => page.evaluate(() => (window as unknown as { plates: string[] }).plates);
    await matGame(page, 'scenario=full&speed=4');
    expect(await nextDecision(page)).toBe('main');
    // Opening a game in progress is no turn's start.
    expect(await plates()).toEqual([]);
    await page.locator('#endturn-btn').click();
    if (motion === 'full') {
      await expect.poll(plates).toEqual(['opp: Opp turn']);
      // It is gone by itself, and is never in the way of a press.
      await expect(page.locator('.mat-turn')).toHaveCount(0, { timeout: 5000 });
    }
    await expect.poll(() => heard(page)).toContain('turn');
    if (motion === 'reduced') expect(await plates()).toEqual([]);
    expect(errors).toEqual([]);
  });
}
