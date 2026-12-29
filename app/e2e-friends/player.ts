/**
 * One player in the test with the real server: a browser context, all that its pages receive and send, and
 * a fixed way to play. Everything is done on the screen; the messages are only read.
 */
import {
  expect,
  type Browser,
  type BrowserContext,
  type Locator,
  type Page,
} from '@playwright/test';
import type { PlayerId } from '@optcg/engine';
import type {
  GameClientMsg,
  GameServerMsg,
  GroupClientMsg,
  SeatSnapshot,
} from '../../server/src/protocol.ts';
import { serveArt } from '../e2e/game-support.ts';
import { spotOn } from '../e2e/support/finger.ts';

const QUICKLY = { intervals: [10, 20, 40] };

type Received<T extends GameServerMsg['t']> = Extract<GameServerMsg, { t: T }>;
export interface Frame {
  /** The last part of the socket's path: `group`, or the game's id. */
  from: string;
  text: string;
}
/** What the page was, and how many frames had come by then. */
export interface Look {
  after: number;
  html: string;
}

type Size = { width: number; height: number };

export class Player {
  readonly frames: Frame[] = [];
  readonly sent: { to: string; msg: GameClientMsg | GroupClientMsg }[] = [];
  readonly looks: Look[] = [];
  readonly problems: string[] = [];
  /** The last position received. */
  now: { seat: PlayerId; snapshot: SeatSnapshot } | null = null;
  over: Received<'over'> | null = null;
  /** How many positions, or ends, have come. */
  private news = 0;
  /** A move is on its way. */
  private unanswered = false;
  /** What this player did this turn already, and is not to try again. */
  private tried = new Set<string>();
  private turn = -1;
  private countered = false;

  private constructor(
    readonly name: string,
    readonly context: BrowserContext,
    readonly page: Page,
    /** In playmat mode. */
    readonly mat: boolean,
  ) {}

  /** `storage`: what another context of the same device had kept. `mat`: playmat mode, at this size. */
  static async open(
    browser: Browser,
    name: string,
    storage?: Storage,
    mat?: Size,
  ): Promise<Player> {
    const context = await browser.newContext({
      ...(storage ? { storageState: storage } : {}),
      ...(mat ? { viewport: mat } : {}),
    });
    if (mat) await context.addInitScript(() => localStorage.setItem('optcg.playmat.v1', 'on'));
    const page = await context.newPage();
    await serveArt(page);
    const player = new Player(name, context, page, !!mat);
    page.on('pageerror', (e) => player.problems.push(e.message));
    page.on('websocket', (ws) => {
      const from = new URL(ws.url()).pathname.split('/').at(-1)!;
      ws.on('framereceived', ({ payload }) => player.receive(from, String(payload)));
      ws.on('framesent', ({ payload }) => {
        if (payload === 'ping') return;
        const msg = JSON.parse(String(payload)) as GameClientMsg | GroupClientMsg;
        player.sent.push({ to: from, msg });
        if (msg.t === 'act') player.unanswered = true;
      });
    });
    return player;
  }

  private receive(from: string, text: string): void {
    if (text === 'pong') return;
    this.frames.push({ from, text });
    if (from === 'group') return;
    const msg = JSON.parse(text) as GameServerMsg;
    if (msg.t === 'refused') this.unanswered = false;
    if (msg.t === 'state') {
      this.now = msg;
      this.over = null;
    } else if (msg.t === 'over') this.over = msg;
    else return;
    this.unanswered = false;
    this.news++;
  }

  /** Closes the browser, and opens it again as the same device. */
  async leave(): Promise<Storage> {
    const kept = await this.context.storageState({ indexedDB: true });
    await this.context.close();
    return kept;
  }

  // -------------------------------------------------------------------------------------------
  // The friends pages
  // -------------------------------------------------------------------------------------------

  row = (name: string) => this.page.locator(`[data-member="${name}"]`);
  main = () => this.page.getByRole('main');
  button = (name: string) => this.page.getByRole('button', { name, exact: true });
  /** What the friend game says of the two connections. */
  banner = () => this.page.locator('.friend-banner');

  async join(secret: string): Promise<void> {
    await this.page.goto(`friends#k=${secret}`);
    await this.page.getByLabel('Your name').fill(this.name);
    await this.button('Join').click();
    await expect(this.main()).toContainText(`You're in the group as ${this.name}.`);
  }
  async challenge(other: Player, format = 'Standard'): Promise<void> {
    await this.button(`Challenge ${other.name}`).click();
    const dialog = this.page.getByRole('dialog');
    await dialog.getByLabel(format).check();
    await dialog.getByRole('button', { name: 'Challenge' }).click();
    await other.button(`Accept ${this.name}'s challenge`).click();
    for (const p of [this, other])
      await expect(p.main()).toContainText(`Pick your deck for this ${format} game.`);
  }
  async pick(deck: RegExp): Promise<void> {
    await this.page.getByRole('button', { name: deck }).first().click();
  }
  async concede(): Promise<void> {
    await this.button('Game menu').click();
    await this.page.getByRole('menuitem', { name: 'Concede…' }).click();
    await this.page.getByRole('dialog').getByRole('button', { name: 'Concede' }).click();
  }
  /** History's rows of games with `name`, on a page of its own: the game's page stays open. */
  async history(name: string): Promise<string[]> {
    const page = await this.context.newPage();
    await serveArt(page);
    await page.goto('reviews?all=1');
    await expect(page.getByTestId('history-table')).toBeVisible();
    const rows = page.getByTestId('history-table').locator('tbody tr');
    const found = await rows.filter({ hasText: `vs ${name}` }).allInnerTexts();
    expect(await rows.count()).toBe(found.length);
    await page.close();
    return found;
  }
  /** Away from the ending screen, which lies over the board and its buttons. */
  async toBoard(): Promise<void> {
    await this.button('Return to board').click();
    await expect(this.page.getByTestId('ending')).toHaveCount(0);
  }
  /** The board is there. */
  playing = () => expect(this.page.locator('#decision')).toBeVisible();

  // -------------------------------------------------------------------------------------------
  // The game
  // -------------------------------------------------------------------------------------------

  get count(): number {
    return this.now?.snapshot.actionCount ?? -1;
  }
  get toMove(): boolean {
    return this.now !== null && !this.over && this.now.snapshot.decider === this.now.seat;
  }
  decision = () => this.page.locator('#decision');
  /**
   * What the screen asks: its kind and all its words. Not the last move, which only a page that saw it
   * tells, nor a card's face, which is text until its picture is there.
   */
  asked(): Promise<string> {
    return this.decision().evaluate((panel) => {
      const words = panel.cloneNode(true) as HTMLElement;
      for (const face of words.querySelectorAll('.face')) face.remove();
      for (const p of words.querySelectorAll('p'))
        if (p.textContent.startsWith('Last: ')) p.remove();
      return `${panel.dataset.kind}: ${words.textContent}`;
    });
  }

  /**
   * The page shows the last position received (once the dice lie still, and who goes first was read), and has nothing more to send by itself (a Counter is two
   * moves). The test hears of a message before the page has drawn it: what it would press then is gone the
   * next moment.
   */
  async drawn(): Promise<void> {
    await expect
      .poll(async () => {
        // Two frames, for the page to have heard, answered and drawn it.
        await this.twoFrames();
        const shown = await this.decision().getAttribute('data-kind');
        const kind = this.toMove ? this.now!.snapshot.view.decision!.kind : 'waiting';
        // The mat's buttons take no tap in their first moment, in place of the ones before.
        if (await this.page.locator('#decision [data-waits]').count()) return false;
        return !this.unanswered && shown === (this.over ? 'over' : kind);
      }, QUICKLY)
      .toBe(true);
  }

  private twoFrames = () =>
    this.page.evaluate(
      () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
    );

  async look(): Promise<void> {
    await this.drawn();
    await expect(this.page.locator('.mat-bar')).toHaveCount(this.mat ? 1 : 0);
    const after = this.frames.length;
    this.looks.push({ after, html: await this.page.content() });
  }

  /**
   * One move, by a fixed rule: play the first card that can be played, give one DON!! to the Leader once a
   * turn, attack the Leader with the first card that can, end the turn. Counter once, then take every hit;
   * take every Trigger into the hand; use every effect that can be used, with the first choices there are.
   */
  async move(): Promise<void> {
    const { page } = this;
    const before = this.news;
    await this.drawn();
    const kind = this.now!.snapshot.view.decision!.kind;
    const press = (id: string) => page.locator(`#${id}`).click();
    switch (kind) {
      case 'roll':
        await press('roll-btn');
        break;
      case 'chooseFirst':
        await press('first-btn');
        break;
      case 'mulligan':
        await press('keep-btn');
        break;
      case 'main':
        await this.mainPhase();
        break;
      case 'counter':
        if (!(await this.counter())) await this.takeHit();
        break;
      case 'block':
        await this.takeHit();
        break;
      case 'trigger':
        await press('trigger-hand');
        break;
      case 'optional':
        await press((await usable(page, 'use-btn')) ? 'use-btn' : 'skip-btn');
        break;
      case 'choose':
        await this.choose();
        break;
      case 'order': {
        // The mat asks for the order all at once, or which is first in words.
        if (this.mat) {
          await page.locator('#order-keep, #option-0').first().click();
          break;
        }
        const sheet = page.locator('#decision.sheet .bc').first();
        await ((await sheet.count()) ? this.card(sheet) : press('order-0'));
        break;
      }
    }
    await expect
      .poll(() => this.news, { ...QUICKLY, message: `an answer to a move at ${kind}` })
      .toBeGreaterThan(before);
    await this.drawn();
  }

  /** A card, where no other one lies over it: the mat's hand is a fan. */
  private async card(card: Locator): Promise<void> {
    if (!this.mat) return card.click();
    const at = await spotOn(card);
    const box = (await card.boundingBox())!;
    await card.click({ position: { x: at.x - box.x, y: at.y - box.y } });
  }

  private async takeHit(): Promise<void> {
    await this.page.locator('#take-hit').click();
    if (!this.mat) return;
    // The one that loses the game is asked about once more.
    await this.twoFrames();
    const sure = this.page.locator('#take-hit-sure');
    if (await sure.count()) await this.page.locator('#take-hit-sure:not([data-waits])').click();
  }

  /** On the mat the cards themselves are picked, on the board or in the sheet. */
  private async chooseOnMat(): Promise<void> {
    const cards = this.page.locator(
      '.mat .bc[data-glyph="target"]:not(.selected), .mat-tray .legal:not(.selected)',
    );
    const words = this.page.locator('[id^="option-"]');
    const done = this.page.locator('#choose-done');
    const ready = this.page.locator('#choose-done:not([aria-disabled="true"])');
    await expect(cards.or(words).or(ready).first()).toBeVisible();
    // A named option is an answer by itself.
    if (await words.count()) return words.first().click();
    // With one pick to make, the tap is the answer.
    const sent = this.sent.length;
    while (!(await ready.count())) {
      await this.card(cards.first());
      await this.twoFrames();
      if (this.sent.length > sent || !(await done.count())) return;
    }
    await ready.click();
  }

  /** Picks from the first on, until that is enough. */
  private async choose(): Promise<void> {
    if (this.mat) return this.chooseOnMat();
    const sent = this.sent.length;
    const options = this.page.locator('#decision .opts button:not([aria-disabled="true"])');
    for (let i = 0; i < (await options.count()); i++) {
      await options.nth(i).click();
      await this.twoFrames();
      // A named option is an answer by itself.
      if (this.sent.length > sent) return;
      if (await usable(this.page, 'choose-done')) break;
    }
    await this.page.locator('#choose-done').click();
  }

  /** The first card in the hand that counters goes into the first battle where there is one. */
  private async counter(): Promise<boolean> {
    const card = this.page.locator('[data-zone="hand"][data-glyph="play"]').first();
    if (this.countered || !(await card.count())) return false;
    this.countered = true;
    await this.card(card);
    const commit = this.page.locator('#commit-defence, #play-anyway').first();
    if (await commit.count()) {
      await commit.click();
      return true;
    }
    // An Event, which asks for more. (On the mat Escape closes a card's preview first.)
    if (this.mat) await this.page.locator('#cancel-btn').click();
    else await this.page.keyboard.press('Escape');
    return false;
  }

  private async mainPhase(): Promise<void> {
    const { page } = this;
    const { number } = this.now!.snapshot.view.turn;
    if (number !== this.turn) {
      this.turn = number;
      this.tried.clear();
    }
    for (const card of await page.locator('[data-zone="hand"][data-glyph="play"]').all()) {
      const handle = (await card.getAttribute('data-handle'))!;
      if (this.tried.has(handle)) continue;
      this.tried.add(handle);
      await this.card(card);
      if (this.mat) {
        // The bar has Play. One for no effect asks again in a dialog: it stays in the hand.
        const sent = this.sent.length;
        const button = page.locator('#play-btn:not([aria-disabled="true"])');
        if (await button.count()) await button.click();
        await this.twoFrames();
        if (this.sent.length > sent) return;
        await page.keyboard.press('Escape');
        await this.twoFrames();
        if (await page.locator('#cancel-btn').count()) await page.keyboard.press('Escape');
        continue;
      }
      const play = page.getByRole('menuitem', { name: /^Play/ });
      // One whose effect would do nothing asks for a second press: it stays in the hand.
      if ((await play.count()) && !/for no effect/.test((await play.textContent()) ?? ''))
        return play.click();
      await page.keyboard.press('Escape');
    }
    const don = page.locator('[data-zone="my-row"].rowbtn.legal, .costarea .rowbtn.legal').first();
    if (!this.tried.has('don') && (await don.count())) {
      this.tried.add('don');
      const count = this.news;
      await don.click();
      await this.card(page.locator('[data-zone="my-row"].bc-leader[data-glyph="don"]'));
      await expect.poll(() => this.news, QUICKLY).toBeGreaterThan(count);
      await this.drawn();
      // With none left it is over by itself.
      if (await page.locator('#don-done').count()) await page.locator('#don-done').click();
      return;
    }
    const attacker = page.locator('[data-glyph="attack"]').first();
    if (await attacker.count()) {
      await this.card(attacker);
      // (On the mat a tap on it is enough.)
      if (!this.mat) await page.getByRole('menuitem', { name: /^Attack/ }).click();
      // The Leader, or a rested Character where only those can be attacked.
      const leader = page.locator('[data-zone="opp-row"].bc-leader[data-glyph="target"]');
      const target = page.locator('[data-zone="opp-chars"][data-glyph="target"]').first();
      await this.card((await leader.count()) ? leader : target);
      return page.locator('#confirm-attack').click();
    }
    await page.locator('#endturn-btn:not([data-waits])').click();
  }
}

export type Storage = Awaited<ReturnType<BrowserContext['storageState']>>;

const usable = async (page: Page, id: string): Promise<boolean> => {
  const button = page.locator(`#${id}`);
  return (await button.count()) > 0 && (await button.getAttribute('aria-disabled')) !== 'true';
};

/** Both have heard of the same position. Then whoever is to move, or null at the end. */
export async function whoseMove(players: readonly [Player, Player]): Promise<Player | null> {
  const [a, b] = players;
  await expect.poll(() => a.count === b.count && !!a.over === !!b.over, QUICKLY).toBe(true);
  return players.find((p) => p.toMove) ?? null;
}

/** Plays on until `stop` (asked before each move) or the end. Says how many moves that took. */
export async function playOn(
  players: readonly [Player, Player],
  { max = 600, stop = () => false }: { max?: number; stop?: (next: Player) => boolean } = {},
  each: (n: number) => Promise<void> = () => Promise.resolve(),
): Promise<number> {
  for (let n = 0; n < max; n++) {
    const next = await whoseMove(players);
    if (!next || stop(next)) return n;
    await each(n);
    await next.move();
  }
  throw new Error(`The game went on after ${max} moves`);
}
