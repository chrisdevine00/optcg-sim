/**
 * Whole games in playmat mode, played on the mat alone: every decision is answered where the player
 * sees it (a card, its bar, the prompt or the plate), and the side panel never shows.
 *
 * The player here follows rules, not a script: the seed makes a run repeatable, and the game may still
 * change (a new AI, a new list) without the test having to. What such a game shows only by luck, a
 * Counter and a [Trigger], has a planted position of its own.
 */
import { expect, test, type Locator, type Page } from '@playwright/test';
import { decisionKind, nextDecision } from './game-support.ts';
import { spotOn } from './support/finger.ts';
import { box, openMat } from './support/mat.ts';
import { listen } from './support/turn.ts';

test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== '720p', 'sets its own sizes: one run is enough');
});
test.use({ actionTimeout: 15_000 });

const MY_LEADER = '[data-zone="my-row"].bc-leader';
const LIT_HAND = '[data-zone="hand"][data-glyph="play"]';

/** (The button may go as it is pressed.) */
const SOON = { timeout: 1000 };

type Did =
  | 'keep'
  | 'play'
  | 'rewind'
  | 'attack'
  | 'counter'
  | 'trigger'
  | 'end turn'
  | 'next move'
  | 'faster';

class Player {
  readonly did = new Set<Did>();
  /** Hand cards looked at this turn and left. */
  private readonly passed = new Set<string>();
  readonly errors: string[];

  constructor(
    private readonly page: Page,
    private readonly finger: boolean,
  ) {
    this.errors = listen(page);
  }

  /** The mat, no side panel, and nothing gone wrong: looked at before and after every step. */
  async look() {
    const rail = this.page.locator('.rail');
    await expect(rail).toHaveClass(/mat-rail/);
    const r = await box(rail);
    expect(Math.max(r.width, r.height)).toBeLessThanOrEqual(1);
    await expect(this.page.locator('.mat-plate')).toHaveCount(1);
    expect(this.errors).toEqual([]);
  }

  /** A finger or the mouse on a button. */
  async press(l: Locator) {
    await (this.finger ? l.tap() : l.click());
  }

  /** On a card, where it is not under another one. */
  async card(l: Locator) {
    const at = await spotOn(l);
    const b = await box(l);
    const position = { x: at.x - b.x, y: at.y - b.y };
    await (this.finger ? l.tap({ position }) : l.click({ position }));
  }

  private prompt = () => this.page.locator('#decision.floating');
  private plate = (id: string) => this.page.locator(`.mat-plate #${id}`);

  /** Plays until a question of the kind `until` is asked, or until the game is over. */
  async play(until = 'over') {
    for (let i = 0; i < 600; i++) {
      await this.look();
      const k = await this.asked();
      await this.look();
      if (k === 'over' || k === until) return k;
      await this.answer(k);
    }
    throw new Error('The game did not end');
  }

  /** The next question. At Step pace the plate's Next move is pressed until then. */
  private async asked(): Promise<string> {
    const next = this.page.locator('#next-btn:not([aria-disabled="true"])');
    for (const t0 = Date.now(); Date.now() - t0 < 60_000;) {
      const k = await decisionKind(this.page);
      if (k && k !== 'waiting' && k !== 'none') return k;
      if (await next.count()) {
        // (It may go as this presses it: a question of an attack comes first.)
        await (this.finger ? next.tap(SOON) : next.click(SOON)).then(
          () => this.did.add('next move'),
          () => undefined,
        );
      }
      await this.page.waitForTimeout(40);
    }
    throw new Error('Nothing was asked for a minute');
  }

  async answer(k: string) {
    const { page } = this;
    switch (k) {
      case 'chooseFirst':
        return this.press(page.locator('#first-btn'));
      case 'mulligan':
        await expect(page.locator('.zone.spread.opening [data-handle]')).toHaveCount(5);
        await this.press(page.locator('#keep-btn'));
        await expect(page.locator('.zone.spread')).toHaveCount(0);
        this.did.add('keep');
        return;
      case 'main':
        return this.main();
      case 'block':
      case 'counter':
        return this.defend();
      case 'trigger': {
        const use = this.prompt().locator('#trigger-activate:not([aria-disabled="true"])');
        await expect(page.getByTestId('life-card')).toBeVisible();
        if (!(await use.count())) return this.press(this.prompt().locator('#trigger-hand'));
        await this.press(use);
        this.did.add('trigger');
        return;
      }
      case 'optional':
        return this.press(this.prompt().locator('#use-btn, #skip-btn').last());
      case 'choose':
        return this.choose();
      case 'order':
        return this.order();
      default:
        throw new Error(`Unexpected decision ${k}`);
    }
  }

  /** One thing of a Main phase: a card, then the DON!! to the Leader, then the attacks, then its end. */
  private async main() {
    const { page } = this;
    // The rest at 4×, once the opponent has moved and answered an attack at Step pace.
    if (this.did.has('next move') && this.did.has('attack') && !this.did.has('faster'))
      await this.faster();
    for (const c of await page.locator(LIT_HAND).all()) {
      const id = (await c.getAttribute('data-handle'))!;
      if (this.passed.has(id)) continue;
      this.passed.add(id);
      const card = page.locator(`[data-zone="hand"][data-handle="${id}"]`);
      await this.card(card);
      const play = page.getByRole('menuitem', { name: /^Play/ });
      if (!(await play.count()) || /no effect/.test((await play.textContent())!)) {
        // (Left: its bar goes as the next thing is tapped.)
        continue;
      }
      await this.press(play);
      // (A sixth Character waits in the hand until there is room for it.)
      await expect
        .poll(async () => (await card.count()) === 0 || (await decisionKind(page)) !== 'main')
        .toBe(true);
      this.did.add('play');
      return;
    }
    const row = page.locator('.costarea .rowbtn.legal');
    if (await row.count()) return this.giveDon(row);
    if (await page.locator('[data-glyph="attack"]').count()) return this.attack();
    await this.press(page.locator('.mat-plate').getByTestId('end-turn'));
    await expect(page.locator('.mid-turn')).toContainText('Opponent’s turn');
    this.passed.clear();
    this.did.add('end turn');
  }

  /** With the first card that can, on the Leader where it can be attacked. */
  async attack() {
    const { page } = this;
    await this.card(page.locator('[data-glyph="attack"]').first());
    await this.press(page.getByRole('menuitem', { name: /^Attack/ }));
    const target = page
      .locator('[data-zone="opp-row"].bc-leader[data-glyph="target"]')
      .or(page.locator('[data-zone="opp-chars"][data-glyph="target"]'))
      .first();
    await this.card(target);
    await this.press(this.prompt().locator('#confirm-attack'));
    await expect(page.locator('#confirm-attack')).toHaveCount(0);
    this.did.add('attack');
  }

  /** The fastest pace, from the ≡ menu. */
  private async faster() {
    const { page } = this;
    await this.press(page.locator('.mat-menu'));
    const pace = page.getByRole('radiogroup', { name: 'AI speed' }).getByRole('radio').last();
    await this.press(pace);
    await expect(pace).toBeChecked();
    await this.look();
    // (Put away from the board's corner, where nothing is.)
    const { width, height } = page.viewportSize()!;
    await page.mouse.click(width - 10, height - 10);
    await expect(page.locator('.game-menu')).toHaveCount(0);
    this.did.add('faster');
  }

  /** From the ≡ menu, and the question it asks. */
  async concede() {
    const { page } = this;
    await this.press(page.locator('.mat-menu'));
    await this.press(page.getByRole('menuitem', { name: 'Concede…' }));
    await this.look();
    const sure = page.getByRole('dialog', { name: 'Concede this game?' });
    await this.press(sure.getByRole('button', { name: /^Concede/ }));
    await expect(page.locator('#decision')).toHaveAttribute('data-kind', 'over');
    await this.look();
  }

  /**
   * All of it to the Leader, tap by tap. The first time it is taken back with Rewind, and given again
   * with Forward: the menu's, as the toast's goes after 5 s (playmat-prompts.spec.ts presses that one).
   */
  private async giveDon(row: Locator) {
    const { page } = this;
    const leader = page.locator(MY_LEADER);
    const power = async () =>
      /\d+ power(, \d+ DON!!)?/.exec((await leader.locator('.sr-only').first().textContent())!)![0];
    const before = await power();
    await this.card(row.first());
    while ((await leader.getAttribute('data-glyph')) === 'don') await this.card(leader);
    const done = this.plate('don-done');
    if (await done.count()) await this.press(done);
    const after = await power();
    expect(after).not.toBe(before);
    if (this.did.has('rewind')) return;
    await this.press(this.plate('rewind-btn'));
    await expect.poll(power).toBe(before);
    await this.look();
    await this.press(page.locator('.mat-menu'));
    await this.press(page.getByRole('menuitem', { name: 'Forward one move' }));
    await expect.poll(power).toBe(after);
    this.did.add('rewind');
  }

  /** A Counter where one card stops the attack; else the hit is taken. */
  async defend() {
    const { page } = this;
    const p = this.prompt();
    for (const c of await page.locator(LIT_HAND).all()) {
      const id = (await c.getAttribute('data-handle'))!;
      await this.card(page.locator(`[data-zone="hand"][data-handle="${id}"]`));
      const event = page.locator('.actionbar.event');
      const staged = page.locator(`[data-zone="hand"][data-handle="${id}"][data-glyph="pick"]`);
      await expect(event.or(staged).first()).toBeVisible();
      if (await event.count()) {
        await this.card(page.locator(`[data-zone="hand"][data-handle="${id}"]`));
        await expect(event).toHaveCount(0);
        continue;
      }
      const stops = p.locator('#commit-defence');
      if (await stops.count()) {
        await expect(stops).toContainText('Counter +');
        await this.press(stops);
        await expect(page.locator('.log-row').filter({ hasText: 'Attack fails' })).not.toHaveCount(
          0,
        );
        this.did.add('counter');
        return;
      }
      await this.press(p.getByRole('button', { name: /^Clear/ }));
      break;
    }
    await this.press(p.locator('#take-hit'));
  }

  /** The first card shown goes first: in the sheet, or by name where there is none. */
  private async order() {
    const p = this.prompt();
    const sheet = /\bsheet\b/.test((await p.getAttribute('class'))!);
    await (sheet ? this.card(p.locator('.bc').first()) : this.press(p.locator('#order-0')));
  }

  /** The fewest cards that will do, on the board, in the hand or in the sheet. */
  private async choose() {
    const { page } = this;
    const p = this.prompt();
    const done = p.locator('#choose-done');
    const cards = page.locator('.bc[data-glyph="target"]:not(.selected)');
    const words = p.locator('.opts .opt:not([aria-disabled="true"])');
    const ready = p.locator('#choose-done:not([aria-disabled="true"])');
    await expect(cards.or(words).or(ready).first()).toBeVisible();
    if (!(await done.count())) return this.press(words.first());
    while (!(await ready.count())) await this.card(cards.first());
    await this.press(ready);
  }
}

const DEALT =
  'p1=OP14-041-boa-hancock%231&p2=OP17-039-rocks%231&seed=2&first=me&speed=step&aibudget=iterations';
const EVERYTHING: Did[] = ['keep', 'play', 'rewind', 'attack', 'end turn', 'next move', 'faster'];

/** Won or lost by play, and every way on from there can be pressed. */
async function decided(page: Page) {
  const result = page.locator('#decision.floating');
  await expect(result).toContainText(/You (win|lose) · Turn \d+/);
  await expect(result).not.toContainText(/concede/i);
  await waysOn(page);
}
async function waysOn(page: Page) {
  for (const id of ['#rematch-btn', '#newgame-btn', '#home-btn']) {
    await expect(page.locator(id)).toBeInViewport({ ratio: 1 });
    // (Checked, not pressed: nothing is over it.)
    await page.locator(id).click({ trial: true });
  }
}

test('sideways: a whole game to its result, a rematch, and that one conceded', async ({ page }) => {
  test.setTimeout(300_000);
  const me = new Player(page, false);
  await openMat(page, DEALT, { width: 1194, height: 834 });
  expect(await me.play()).toBe('over');
  await decided(page);
  expect([...me.did]).toEqual(expect.arrayContaining(EVERYTHING));

  await me.press(page.locator('#rematch-btn'));
  await expect(page.locator('.mid-turn')).toContainText('Setup');
  expect(await me.play('main')).toBe('main');
  await expect(page.locator('.mid-turn')).toContainText(/Turn [12]\b/);
  await me.concede();
  await expect(page.locator('#decision.floating')).toContainText(/You lose/);
  await waysOn(page);
  await me.press(page.locator('#home-btn'));
  await expect(page.getByRole('heading', { level: 1, name: 'OPTCG Sim' })).toBeVisible();
  expect(me.errors).toEqual([]);
});

/** Two attacks of 5000 on Player 1, who holds one Counter that stops one, and has a [Trigger] in their Life. */
const ATTACKED = {
  mode: 'hotseat',
  seed: 7,
  turn: 4,
  activePlayer: 'p2',
  firstPlayer: 'p1',
  p1: {
    leader: 'ST01-001',
    life: ['OP06-078', 'ST01-003'],
    hand: ['ST01-003'],
    deck: Array.from({ length: 10 }, () => 'ST01-003'),
    costArea: { active: 0, rested: 3 },
  },
  p2: {
    leader: 'ST01-001',
    life: ['ST01-003', 'ST01-003'],
    hand: ['ST01-003'],
    characters: [{ card: 'ST01-003', don: 2 }],
    deck: Array.from({ length: 10 }, () => 'ST01-003'),
    costArea: { active: 0, rested: 2 },
  },
};

const IPAD = { width: 1194, height: 834 };
async function stopAndTrigger(page: Page, finger: boolean) {
  const me = new Player(page, finger);
  const spec = Buffer.from(JSON.stringify(ATTACKED)).toString('base64url');
  await openMat(page, `scenario=json:${spec}&speed=4`, IPAD);
  // (A tap shows the hand until it is hidden again; with a mouse R is held.)
  const reveal = async () => {
    if (finger) return me.press(page.locator('.hand-veil'));
    await page.keyboard.up('r');
    await page.keyboard.down('r');
  };

  expect(await nextDecision(page)).toBe('main');
  await me.attack();
  expect(await nextDecision(page)).toMatch(/block|counter/);
  await reveal();
  await expect(page.locator(LIT_HAND)).toHaveCount(1);
  await me.defend();
  expect([...me.did]).toContain('counter');
  await me.look();

  expect(await nextDecision(page)).toBe('main');
  await me.attack();
  // (Straight to the hit: with an empty hand there is nothing to answer it with.)
  expect(await nextDecision(page)).toBe('trigger');
  await reveal();
  await me.answer('trigger');
  expect([...me.did]).toContain('trigger');
  // It drew its card: that hand was empty. (The board has turned back to Player 2.)
  await expect(page.getByRole('button', { name: 'Player 1’s hand, 1 card' })).toBeVisible();
  await me.look();
}

test('by mouse: a Counter stops one attack, and the next one turns up a [Trigger]', async ({
  page,
}) => {
  await stopAndTrigger(page, false);
});

test.describe('by finger, on an 11-inch iPad held sideways', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: IPAD, screen: IPAD });

  test('a Counter stops one attack, and the next one turns up a [Trigger]', async ({ page }) => {
    await stopAndTrigger(page, true);
  });
});

test.describe('by finger, on an 11-inch iPad held upright', () => {
  const size = { width: 834, height: 1194 };
  test.use({ hasTouch: true, isMobile: true, viewport: size, screen: size });

  test('upright: a late game to its result, then a new game', async ({ page }) => {
    test.setTimeout(240_000);
    const me = new Player(page, true);
    await openMat(page, 'scenario=late&seed=7&speed=4&aibudget=iterations', size);
    expect(await page.evaluate(() => window.innerWidth)).toBe(1024);
    expect(await me.play()).toBe('over');
    await decided(page);
    expect([...me.did]).toEqual(expect.arrayContaining(['play', 'rewind', 'attack', 'end turn']));
    // (The address starts a game by itself, and again; a player's does not.)
    await page.evaluate(() => window.history.replaceState(null, '', window.location.pathname));
    await me.press(page.locator('#newgame-btn'));
    await expect(page.getByRole('heading', { level: 1, name: 'New game' })).toBeVisible();
    expect(me.errors).toEqual([]);
  });
});
