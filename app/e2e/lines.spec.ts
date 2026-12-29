/**
 * Board lessons for a deck's own lines, and combos by turn (owner, 2026-12-05). A lesson is played
 * with the mouse on the real board: the wrong order is refused in words, the taught order finishes
 * it, and the Train page remembers. In a real game the coach's Combos tab says what to look for on
 * this turn and the board marks the cards of a ready combo.
 */
import { expect, test, type Page } from '@playwright/test';
import { serveArt, startGame } from './game-support.ts';
import { axe } from './m9-support.ts';

const card = (page: Page) => page.getByTestId('line-card');
const kind = (page: Page) => page.locator('#decision').getAttribute('data-kind');
const leader = '[data-zone="my-row"].bc-leader';

/** Wait for the player's decision; the cards a search did not take keep the order shown. */
async function mine(page: Page, want?: string) {
  await expect
    .poll(
      async () => {
        const k = await kind(page);
        if (k === 'order') {
          await page.locator('.bar-btns .bbtn:not([data-waits])', { hasText: 'Done' }).click();
          return false;
        }
        return want ? k === want : k !== 'waiting' && k !== 'none' && k !== null;
      },
      { timeout: 30_000 },
    )
    .toBe(true);
}

async function open(page: Page, lesson: string) {
  await serveArt(page);
  await page.goto(`./train/franky-base/lines/${lesson}`);
  await expect(card(page)).toHaveAttribute('data-lesson', lesson, { timeout: 30_000 });
  await expect(page.locator('#decision')).toBeVisible();
}

/** Tap a card of mine and press what the bar offers for it. */
async function bar(page: Page, sel: string, word: RegExp) {
  await page.locator(sel).first().click();
  // A card that can attack too is asked about its attack first; its effect is beside it.
  const btns = page.locator('.bar-btns');
  await expect(btns.getByRole('button').first()).toBeVisible();
  const activate = page.locator('#activate-btn');
  if (String(word).includes('Activate')) {
    if (await activate.count()) await activate.click();
    await press(page, '#use-btn');
  } else await btns.getByRole('button', { name: word }).click();
}
/** An answer: a word on the bar or in its list, or a card to tap, laid out or on the mat. */
const option = (page: Page, name: RegExp) =>
  page
    .locator('.bar-btns .bbtn, .bar-options button')
    .filter({ hasText: name })
    .or(
      page.locator('.mat-tray .bc.legal, .board .bc.legal').and(page.getByRole('button', { name })),
    )
    .first();
const answers = (page: Page) =>
  page.locator('[id^="option-"], .bar-options button, .mat-tray .bc.legal, .board .bc.legal');
/** A bar's button, once it takes a tap. */
const press = (page: Page, id: string) => page.locator(`${id}:not([data-waits])`).click();

/** Through the start of a real game to the player's first Main Phase. */
async function toMain(page: Page) {
  await expect
    .poll(
      async () => {
        const k = await kind(page);
        if (k === 'chooseFirst') await press(page, '#first-btn');
        if (k === 'mulligan') await press(page, '#keep-btn');
        return k;
      },
      { timeout: 30_000 },
    )
    .toBe('main');
}

test('a free Stage every turn: the order is taught, the wrong order is refused', async ({
  page,
}, info) => {
  await open(page, 'free-stage');
  await mine(page, 'main');
  await expect(card(page)).toContainText('A free Stage every turn');
  await expect(card(page)).toHaveAttribute('data-stage', '0');
  // End turn is not this step's action: it is shown unavailable, with why (owner, 2026-12-09).
  await expect(page.locator('#endturn-btn')).toHaveAttribute('aria-disabled', 'true');
  await expect(page.locator('#endturn-btn')).toContainText('not in this step');

  // The Leader before Nami: refused, with the reason.
  await page.locator(leader).click();
  await expect(page.getByTestId('line-notice')).toContainText('Not yet: play Nami first');
  if (info.project.name === '720p') await axe(page, info, 'line-free-stage');

  // Nami, a Stage from the five, the rest in the order shown.
  await bar(page, '[data-zone="hand"][data-tutorial-lit]', /Play/);
  await mine(page, 'choose');
  await option(page, /Thousand Sunny/).click();
  await press(page, '#choose-done');
  await mine(page, 'main');
  await expect(card(page)).toHaveAttribute('data-stage', '1');
  await expect(page.getByTestId('line-notice')).toHaveCount(0);

  // The Leader: only the rested DON!! is offered to return; "choose none" is refused.
  await bar(page, leader, /Activate/);
  await mine(page, 'choose');
  await expect(answers(page)).toHaveCount(1);
  await option(page, /Rested DON!!/).click();
  await mine(page, 'choose');
  await option(page, /Shark Submerge 3/).click();
  await press(page, '#choose-done');
  // The Stage's own question: the DON!! it adds.
  await expect
    .poll(async () => {
      if ((await card(page).getAttribute('data-stage')) === '2') return true;
      const one = answers(page).first();
      if ((await kind(page)) === 'choose' && (await one.count())) await one.click();
      return false;
    })
    .toBe(true);

  // The DON!! that was kept pays for Trafalgar Law.
  await mine(page, 'main');
  await bar(page, '[data-zone="hand"][data-tutorial-lit]', /Play/);
  await mine(page, 'choose');
  await press(page, '#choose-done');
  await mine(page, 'main');
  await expect(page.getByTestId('line-done')).toContainText('Two DON!! bought Nami', {
    timeout: 30_000,
  });
  await expect(card(page)).toHaveAttribute('data-done', '');

  // On to the next lesson, and the Train page remembers this one.
  await page.getByTestId('line-next').click();
  await expect(card(page)).toHaveAttribute('data-lesson', 'stage-counter', { timeout: 30_000 });
  await page.goto('./train/franky-base');
  await expect(page.locator('[data-lesson="free-stage"]')).toHaveAttribute('data-done', '');
  await expect(page.locator('[data-lesson="zambai-swap"]')).not.toHaveAttribute('data-done', '');
  await expect(page.getByTestId('train-path-lines')).toContainText('1 of 6 done');
});

test('Stages are your Counters: taking the hit is refused, one Stage is enough', async ({
  page,
}) => {
  await open(page, 'stage-counter');
  await mine(page, 'optional');
  // Their Leader attacks at 8000; Shark Submerge 3 asks first.
  await press(page, '#use-btn');
  await mine(page, 'choose');
  await press(page, '#choose-done');
  await mine(page, 'counter');
  await expect(card(page)).toHaveAttribute('data-stage', '1');
  await press(page, '#take-hit');
  await expect(page.getByTestId('line-notice')).toContainText('play exactly one Stage');
  // A Stage from hand is +3000 with this Leader: 9000 against 8000.
  await page.getByRole('button', { name: /^Your Mini-Merry/ }).click();
  await expect(page.getByTestId('battle-number')).toHaveText('+0');
  await press(page, '#commit-defence');
  await expect(page.getByTestId('line-done')).toContainText('9000 against 8000', {
    timeout: 30_000,
  });
  await expect(page.locator('#take-hit')).toHaveCount(0);
});

/** Answer a choice by its word: a card pick is confirmed with Done, a named option acts on click. */
async function choose(page: Page, name: RegExp) {
  await mine(page, 'choose');
  const word = page.locator('[id^="option-"], .bar-options button').filter({ hasText: name });
  await expect(option(page, name)).toBeVisible();
  await expect(page.locator('.bbtn[data-waits]')).toHaveCount(0);
  if (await word.count()) return word.first().click();
  await option(page, name).click();
  await press(page, '#choose-done');
}
const stageIs = (page: Page, n: number) =>
  expect(card(page)).toHaveAttribute('data-stage', String(n), { timeout: 30_000 });
const myLit = '[data-zone="my-chars"][data-tutorial-lit]';
const theirLeader = '[data-zone="opp-row"].bc-leader';

/** Attack with a card of mine: its action bar, the target, then the confirmation. */
async function attack(page: Page, attacker: string, target: string) {
  await mine(page, 'main');
  await page.locator(attacker).first().click();
  await page.locator(target).first().click();
  await press(page, '#confirm-attack');
}

test('Zambai: the Stage is traded for Rush before the Leader replaces it', async ({ page }) => {
  await open(page, 'zambai-swap');
  await mine(page, 'main');
  // The Leader first would trash the Stage for nothing: refused.
  await page.locator(leader).click();
  await expect(page.getByTestId('line-notice')).toContainText('play Zambai first');
  await bar(page, '[data-zone="hand"][data-tutorial-lit]', /Play/);
  await stageIs(page, 1);
  await bar(page, myLit, /Activate/);
  await stageIs(page, 2);
  await attack(page, myLit, theirLeader);
  await stageIs(page, 3);
  await mine(page, 'main');
  await bar(page, leader, /Activate/);
  await choose(page, /Rested DON!!/);
  await choose(page, /White Hobby Horse 1/);
  await expect
    .poll(async () => {
      if ((await card(page).getAttribute('data-done')) === '') return true;
      const one = answers(page).first();
      if ((await kind(page)) === 'choose' && (await one.count())) await one.click();
      return false;
    })
    .toBe(true);
  await expect(page.getByTestId('line-done')).toContainText(
    'Zambai attacked the turn he was played',
  );
});

test('Franky rests their Blocker and attacks it with White Hobby Horse 1', async ({ page }) => {
  await open(page, 'franky-rest');
  await mine(page, 'main');
  await bar(page, '[data-zone="hand"][data-tutorial-lit]', /Play/);
  // Only The Franky Family is offered as the free card (a second Stage would trash the first).
  await mine(page, 'choose');
  await expect(answers(page)).toHaveCount(1);
  await choose(page, /The Franky Family/);
  await stageIs(page, 1);
  await choose(page, /Wanda/);
  await stageIs(page, 2);
  await mine(page, 'main');
  await bar(page, '.board [data-tutorial-lit]:not([data-zone="my-chars"])', /Activate/);
  await choose(page, /Franky/);
  await stageIs(page, 3);
  await attack(page, myLit, '[data-zone="opp-chars"][data-glyph="target"]');
  await expect(page.getByTestId('line-done')).toContainText('removed their Blocker', {
    timeout: 30_000,
  });
});

test('Thousand Sunny: Franky attacks twice, with no DON!! on him the first time', async ({
  page,
}) => {
  await open(page, 'sunny-double');
  await mine(page, 'main');
  await attack(page, myLit, theirLeader);
  await stageIs(page, 1);
  await mine(page, 'main');
  await bar(page, '.board [data-tutorial-lit]', /Activate/);
  // Two rested DON!! go back (asked one at a time), then Franky is set active.
  await expect
    .poll(async () => {
      if ((await card(page).getAttribute('data-stage')) === '2') return true;
      if ((await kind(page)) !== 'choose') return false;
      const franky = option(page, /Franky/);
      const rested = option(page, /Rested DON!!/);
      if (await franky.count()) {
        await franky.click();
        await press(page, '#choose-done');
      } else if (await rested.count()) await rested.click();
      return false;
    })
    .toBe(true);
  await attack(page, myLit, theirLeader);
  await attack(page, leader, theirLeader);
  await expect(page.getByTestId('line-done')).toContainText('Three hits from two attackers', {
    timeout: 30_000,
  });
});

test('Monkey.D.Luffy: their Blocker cannot block, and two attacks win', async ({ page }) => {
  await open(page, 'luffy-lock');
  await mine(page, 'main');
  await bar(page, '[data-zone="hand"][data-tutorial-lit]', /Play/);
  await choose(page, /^3/);
  await choose(page, /Wanda/);
  await stageIs(page, 1);
  await attack(page, myLit, theirLeader);
  await attack(page, leader, theirLeader);
  await expect(page.getByTestId('line-done')).toContainText('their Blocker could not block', {
    timeout: 30_000,
  });
  // The last lesson goes back to the deck's page.
  await page.getByTestId('line-next').click();
  await expect(page).toHaveURL(/\/train\/franky-base$/);
});

test('the Train page lists the lessons and the combos by turn', async ({ page }, info) => {
  await serveArt(page);
  await page.goto('./train/franky-base');
  const lessons = page.getByTestId('train-lines');
  await expect(lessons.locator('li')).toHaveCount(6);
  await expect(lessons.getByRole('link', { name: 'A free Stage every turn' })).toHaveAttribute(
    'href',
    /\/train\/franky-base\/lines\/free-stage$/,
  );
  const combos = page.getByTestId('train-combos');
  await expect(combos.locator('tbody tr')).toHaveCount(5);
  await expect(combos.locator('tbody tr').nth(3)).toContainText('Franky: his free card');
  await expect(combos.locator('tbody tr').nth(4)).toContainText('5 and later');
  await expect(combos).toContainText('Zambai: trade your Stage for Rush');
  if (info.project.name === '720p') await axe(page, info, 'train-lines', true);

  // The Sanji & Pudding list runs no Zambai: the lesson says so and the combo is not listed.
  await page.goto('./train/franky-gp-pudding');
  await expect(page.locator('[data-lesson="zambai-swap"]')).toContainText(
    'Uses Zambai, which this list does not run.',
  );
  await expect(page.getByTestId('train-combos')).not.toContainText('Zambai: trade your Stage');

  // A deck with no lessons written shows neither section.
  await page.goto('./train/luffy-gp');
  await expect(page.locator('h1')).toBeVisible();
  await expect(page.getByTestId('train-lines')).toHaveCount(0);
  await expect(page.getByTestId('train-combos')).toHaveCount(0);
});

test('in a game: the Combos tab says what to look for and the board marks it', async ({
  page,
}, info) => {
  await serveArt(page);
  await page.goto(
    './play?p1=training%3Afranky-base&p2=OP17-039-rocks%231&opp=rookie&seed=7&start=1',
  );
  await expect(page.locator('#decision')).toBeVisible({ timeout: 20_000 });
  await toMain(page);

  // Turn 1 with a Stage in hand: the free Stage is ready, and its cards say so on the board.
  await expect(page.getByTestId('combos-badge')).toContainText('1');
  // Nothing is marked on the board until a combo is opened in the tab (D4).
  await expect(page.locator('.board', { hasText: 'Free Stage' })).toHaveCount(0);
  await page.locator('#coach-combos').click();
  const tab = page.getByTestId('coach-combos');
  await expect(tab).toContainText('Your turn 1. A searcher, then a free Stage from the Leader.');
  const free = tab.locator('[data-combo="free-stage"]');
  await expect(free).toHaveAttribute('data-ready', '');
  // Picking it numbers its cards in order and shows the steps.
  await free.getByRole('button').click();
  await expect(free.locator('.combo-steps li')).toHaveCount(3);
  // Only the Stage carries the combo's name; the Leader's step reads "Combo" (owner, 2026-12-09).
  await expect(page.locator('.board .tg.you').filter({ hasText: 'Free Stage' })).toHaveCount(1);
  await expect(page.locator(leader)).toContainText('1 · Combo');
  if (info.project.name === '720p') await axe(page, info, 'combos-tab');
  await free.getByRole('button').click();

  // Closed again, the board carries no combo mark.
  await expect(page.locator('.board', { hasText: 'Free Stage' })).toHaveCount(0);
});

test('a deck with no combos written has no Combos tab', async ({ page }) => {
  await serveArt(page);
  await page.goto('./play?p1=OP17-039-rocks%231&p2=OP17-058-kaido%231&opp=rookie&seed=7&start=1');
  await expect(page.locator('#decision')).toBeVisible({ timeout: 20_000 });
  await expect(page.locator('#coach-hint')).toBeVisible();
  await expect(page.locator('#coach-combos')).toHaveCount(0);
});

test('Spandam is an opponent: its matchup page, the tech list’s note, and a game that starts', async ({
  page,
}) => {
  await serveArt(page);
  await page.goto('./train/franky-trigger/OP18-079');
  await expect(page.locator('h1')).toContainText('Spandam');
  await expect(page.getByTestId('mu-plan')).toContainText('Buster Call');
  await expect(page.getByTestId('mu-note')).toContainText('Nola');
  await expect(page.locator('main')).toContainText('Hard matchup');
  await expect(page.locator('main')).toContainText('Spandam · Official list');

  // Setup lists it with the meta decks, and a game against it starts with every card automated.
  await page.goto('./play?p1=training%3Afranky-trigger&p2=OP18-079-spandam%231');
  await expect(page.getByTestId('side-theirs')).toHaveAttribute('data-deck', 'OP18-079-spandam#1');
  await page.getByRole('button', { name: 'Change opponent' }).click();
  await page.getByRole('button', { name: 'Game options' }).click();
  await page.getByText('What plays automatically').click();
  await expect(page.getByTestId('automation')).toContainText('The AI’s deck');
  await expect(page.getByTestId('automation')).not.toContainText('not automated');
  await page.goto(
    './play?p1=training%3Afranky-trigger&p2=OP18-079-spandam%231&opp=rookie&seed=3&start=1',
  );
  await toMain(page);
  await expect(page.locator('#coach-combos')).toBeVisible();
});

test('a selected card’s preview lists its moves, and they work from there', async ({ page }) => {
  // (A game on the side panel: lessons are on the mat, which has its bar.)
  await startGame(page, 'scenario=late');
  await page.locator('[data-zone="hand"][data-glyph="play"]').first().click();
  const dock = page.locator('.dock.pinned');
  await expect(dock).toBeVisible();
  const moves = dock.getByTestId('dock-moves');
  await expect(moves).toContainText('You can');
  await expect(page.getByRole('menuitem', { name: /Play/ })).toBeVisible();
  const played = await page.locator('.bc.selected[data-zone="hand"]').getAttribute('data-handle');
  await moves.getByRole('button', { name: /Play · rest \d+ DON!!/ }).click();
  await expect(page.locator(`[data-zone="hand"][data-handle="${played}"]`)).toHaveCount(0);
});
