/**
 * The game's options (slice 10; on the face-off since 2026-12-28): every option of the old setup page
 * is reachable from Play, and reaches the game. Watch keeps its own setup, with steps.
 */
import { expect, test } from '@playwright/test';
import { serveArt } from './game-support.ts';
import { axe } from './m9-support.ts';

test('Play: the options are behind the opponent, and reach the game', async ({ page }, info) => {
  await serveArt(page);
  await page.goto('./play?p1=training%3Afranky-base&p2=OP17-058-kaido%231&opp=rookie');
  await expect(page.getByTestId('play')).toBeEnabled({ timeout: 20_000 });
  await page.getByRole('button', { name: 'Change opponent' }).click();
  await page.getByRole('button', { name: 'Game options' }).click();
  await expect(page.getByRole('heading', { level: 2, name: 'Game options' })).toBeFocused();
  await expect(page.getByRole('switch', { name: 'Skip steps where you can’t act' })).toBeChecked();
  await page.getByText('I choose', { exact: true }).click();
  await page.getByRole('switch', { name: 'Skip to my decisions' }).check();
  await page.getByLabel(/^Seed/).fill('4x2');
  await expect(page.getByLabel(/^Seed/)).toHaveValue('42');
  await page.getByText('About the levels').click();
  await page.getByText('What plays automatically').click();
  await expect(page.getByTestId('automation').getByRole('listitem')).toHaveCount(2);
  // (Once the list has faded in.)
  await page.waitForFunction(() =>
    document
      .getAnimations()
      .every(
        (a) => a.playState !== 'running' || a.effect?.getComputedTiming().iterations === Infinity,
      ),
  );
  await axe(page, info, 'game-options');
  await page.getByRole('button', { name: 'Against' }).click();
  await expect(page.getByRole('heading', { level: 2, name: 'Against' })).toBeFocused();
  await page.getByRole('button', { name: 'Done' }).click();
  await page.getByTestId('play').click();
  await expect(page.locator('#decision')).toHaveAttribute('data-kind', 'chooseFirst', {
    timeout: 30_000,
  });
  await expect(page.locator('.oppname')).toContainText('Rookie AI');
});

test('Watch uses the same setup: summary, steps, summary', async ({ page }, info) => {
  await serveArt(page);
  await page.goto('./watch');
  await expect(page.getByRole('heading', { level: 2, name: 'This game' })).toBeVisible();
  await expect(page.getByTestId('setup-row-a')).toContainText('Franky');
  await axe(page, info, 'watch-summary');
  await page.getByRole('button', { name: 'Go through the details' }).click();
  await expect(page.locator('select[name="a-archetype"]')).toBeVisible();
  await page.locator('input[name="ta"]').first().check();
  await page.getByRole('button', { name: 'Next: Side B' }).click();
  await expect(page.locator('select[name="b-list"]')).toBeVisible();
  await expect(page.locator('input[name="tb"]')).toHaveCount(3);
  await page.getByRole('button', { name: 'Next: Game options' }).click();
  await page.getByRole('radio', { name: 'Side B chooses' }).check();
  await expect(page.getByRole('checkbox', { name: /Repeatable/ })).toBeVisible();
  await page.locator('input[name="seed"]').fill('7');
  await axe(page, info, 'watch-step-game');
  await page.getByRole('button', { name: 'See the summary' }).click();
  await expect(page.getByTestId('setup-row-game')).toContainText('Side B chooses first or second');
  await expect(page.getByTestId('setup-row-game')).toContainText('seed 7');
  await expect(page.getByRole('button', { name: 'Start watching' })).toBeEnabled();
});
