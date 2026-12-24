/**
 * The board column (board.md §1, §3): both fields, the midline band and your hand, at the exact
 * rectangles from `layout.ts`. One tab stop per zone, in reading order (accessibility.md §3.1); the
 * zones are `role="group"` inside the `role="application"` board.
 */
import {
  useRef,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from 'react';
import type { Card } from '@optcg/cards';
import type { PlayerId, ProjectedView, ViewCard } from '@optcg/engine';
import { CardFace } from '../../art/index.ts';
import { cardAccessibleName, num, opponent, other, type Names } from '../game/text.ts';
import type { Legal } from '../game/legal.ts';
import { BoardCard, CardBack, GLYPHS, type Chip, type Glyph } from './BoardCard.tsx';
import { PLAYMAT_HAND_PEEK, type Layout, type Rect } from './layout.ts';

export type ZoneKey =
  'opp-id' | 'opp-row' | 'opp-chars' | 'mid' | 'my-chars' | 'my-row' | 'hand' | 'spread';

/**
 * Cards laid out large across the middle of the board (board.md §3.16): the cards a search or
 * another effect is showing this player, or their whole hand pulled out to read.
 */
export interface Spread {
  /** `opening`: the opening hand, or the new hand after a redraw (owner, 2026-12-14). */
  kind: 'look' | 'hand' | 'opening';
  title: string;
  prompt?: string;
  count?: string;
  cards: ViewCard[];
  /** Cards shown that the effect does not let this player choose. */
  off: ReadonlySet<string>;
  buttons: {
    label: string;
    onClick: () => void;
    disabled?: boolean;
    primary?: boolean;
    id?: string;
    keys?: string;
    /** Takes the focus when the spread opens. */
    focus?: boolean;
  }[];
  /** A click on the dimmed board behind the cards (the hand: put it back). */
  onScrim?: () => void;
}
export const ZONE_ORDER: ZoneKey[] = [
  'opp-id',
  'opp-row',
  'opp-chars',
  'mid',
  'my-chars',
  'my-row',
  'hand',
];

export interface CardDeco {
  glyph?: Glyph | null;
  legal?: boolean;
  subject?: boolean;
  pick?: boolean;
  selected?: boolean;
  dim?: boolean;
  acting?: string | null;
  battle?: boolean;
  raised?: boolean;
  chips?: Chip[];
  extraName?: string[];
  /** A staged value (defence planner) shown in place of the live power. */
  power?: number | null;
}

export interface BoardProps {
  view: ProjectedView;
  L: Layout;
  cards: ReadonlyMap<string, Card>;
  names: Names;
  legal: Legal;
  slots: Record<PlayerId, number[]>;
  deco: (handle: string) => CardDeco;
  roving: Record<string, number>;
  onRove: (zone: ZoneKey, i: number) => void;
  onCard: (handle: string, e: MouseEvent<HTMLElement>) => void;
  onCardKey: (handle: string, e: KeyboardEvent<HTMLElement>) => void;
  onPreview: (handle: string | null, how: 'hover' | 'focus') => void;
  onCostArea: () => void;
  onTrash: (p: PlayerId) => void;
  costLegal: boolean;
  donMode: boolean;
  /** The bottom hand is hidden (hotseat) and why. */
  handHidden: 'none' | 'hold' | 'click';
  onShowHand: () => void;
  /** Hotseat defence: a press and hold on the veil reveals the hand until released (M3-06). */
  onRevealStart: (pointerId: number) => void;
  /** Touch, pen or keyboard on the veil: a reveal that stays until hidden. */
  onRevealSticky: () => void;

  /** The opening hand is laid out large: to decide on it, or `new` after a redraw. */
  mulligan: boolean | 'new';
  /** What the game waits on, in a few words, and whether it waits on this player. */
  next?: string;
  nextMine?: boolean;
  midline: ReactNode;
  oppActivity: string;
  oppThinking: boolean;
  /** The AI tier's name for the identity chip ("Pirate"), when playing against the AI. */
  oppTier?: string;
  arrow: { from: string; to: string; dashed: boolean; label?: string } | null;
  banner: string | null;
  label: string;
  /** The board element, for the drag layer's coordinates. */
  rootRef?: Ref<HTMLDivElement>;
  /** Drawn over the cards in board coordinates (drop spots and the dragged card). */
  overlay?: ReactNode;
  /** Cards spread across the middle of the board, when there are some to read. */
  spread?: Spread | null;
  /** A spread that is put away for a moment: the button that brings it back. */
  spreadBack?: { label: string; onClick: () => void } | null;
  /** Pull the whole hand out into the middle (absent where that is not offered). */
  onHandOut?: () => void;
}

const PHASES = ['Refresh', 'Draw', 'DON!!', 'Main', 'End'];

export function Board({ rootRef, ...b }: BoardProps) {
  const { view, L } = b;
  const me = view.player;
  const op = other(me);
  const roomy = L.density === 'roomy';
  const pm = L.arrangement === 'playmat';
  /** Playmat mode: no rail, and zones with sizes of their own (matLayout.ts). */
  const mat = !!L.mat;
  const ownersTurn = (p: PlayerId) => view.turn.activePlayer === p;
  const pos = new Map<string, Rect>();

  const tab = (zone: ZoneKey, i: number) => ((b.roving[zone] ?? 0) === i ? 0 : -1);
  const item = (zone: ZoneKey, i: number) => ({
    tabIndex: tab(zone, i),
    'data-item': i,
    'data-zone': zone,
    onFocus: () => b.onRove(zone, i),
  });

  const whoseWord = (p: PlayerId, cap = true) =>
    b.names.hotseat
      ? `${b.names.player[p]}’s`
      : p === me
        ? cap
          ? 'Your'
          : 'your'
        : `${opponent(b.names)}’s`;

  // Between a card and the next one, which may be rested and so fill its slot: a narrow gutter turns
  // the numbers beside a card on their side; a wider one has them in the size that fits.
  const tagRoom = (L.slot - L.card.w) / 2 + L.gap + L.tagGutter;
  const tagSize = Math.min(14, Math.floor(tagRoom / 4) - 1);

  const card = (
    c: ViewCard,
    slot: Rect,
    zone: 'leader' | 'characters' | 'stage' | 'hand',
    owner: PlayerId,
    zk: ZoneKey,
    i: number,
    size = L.card,
    style?: CSSProperties,
    more: { className?: string; extra?: string[] } = {},
  ) => {
    const d = b.deco(c.handle);
    const def = c.card ? b.cards.get(c.card) : undefined;
    const extra = [...(d.extraName ?? []), ...(more.extra ?? [])];
    if (d.glyph) extra.push(GLYPHS[d.glyph][1]);
    const label = cardAccessibleName(c, {
      cards: b.cards,
      owner: whoseWord(owner),
      zone,
      ownersTurn: ownersTurn(owner),
      extra,
    });
    const k = L.restScale ?? 1;
    // The mat, upright: a rested card starts at its slot's left and fills its own gutter.
    const box = L.restScale && c.rested && zone !== 'hand' ? { ...slot, w: size.h * k } : slot;
    const bw = c.rested && zone !== 'hand' ? size.h * k : size.w;
    const bh = c.rested && zone !== 'hand' ? size.w * k : size.h;
    pos.set(c.handle, { x: box.x + (box.w - bw) / 2, y: box.y + (box.h - bh) / 2, w: bw, h: bh });
    return (
      <BoardCard
        key={c.handle}
        view={d.power !== undefined ? { ...c, power: d.power } : c}
        def={def}
        box={box}
        size={size}
        restScale={L.restScale}
        style={style}
        className={more.className}
        roomy={roomy}
        label={label}
        zone={zone}
        donLive={ownersTurn(owner)}
        glyph={d.glyph ?? null}
        legal={d.legal ?? false}
        subject={d.subject ?? false}
        pick={d.pick ?? false}
        selected={d.selected ?? false}
        dim={d.dim ?? false}
        acting={d.acting ?? null}
        battle={d.battle ?? false}
        raised={d.raised ?? false}
        chips={d.chips ?? []}
        tabIndex={tab(zk, i)}
        dataZone={zk}
        dataItem={i}
        onClick={(e) => b.onCard(c.handle, e)}
        onKeyDown={(e) => b.onCardKey(c.handle, e)}
        onFocus={() => {
          b.onRove(zk, i);
          b.onPreview(c.handle, 'focus');
        }}
        onPointerEnter={() => b.onPreview(c.handle, 'hover')}
        onPointerLeave={() => b.onPreview(null, 'hover')}
      ></BoardCard>
    );
  };

  // ---------------- Leader rows ----------------
  const leaderRow = (p: PlayerId, R: Layout['me'], zk: ZoneKey) => {
    const z = view.zones[p];
    const d = view.don[p];
    const mine = p === me;
    const W = whoseWord(p);
    const leader = z.leader[0];
    const stage = z.stage[0];
    const trashTop = z.trash[0];
    const lifeN = z.life.length;
    const setupPhase = view.turn.phase === 'setup';
    let i = 0;
    const { w: tw, h: th } = R.don?.token ?? L.token;
    // Playmat: this side's DON!! deck and Trash are card-sized piles (the opponent's are smaller).
    const pile = R.pile ?? L.card;
    const pk = pile.w / L.card.w;
    const donDeck = R.don?.deck ?? { w: tw * pk, h: th * pk };
    const labW = L.costLabelW;
    const inner = R.cost.w - labW - 6;
    const pitch = (n: number, w: number, gap: number) =>
      n <= 1 ? 0 : Math.min(w + gap, (inner - w) / (n - 1));
    const aTop = roomy ? 8 : 5;
    const rTop = aTop + th + (roomy ? 10 : 7);
    const gTop = rTop + tw + (roomy ? 10 : 7);
    // Playmat cost area (board.md §3.4): one row. Active count and upright tokens, a divider, rested
    // count and turned tokens, "given" at the right end.
    const labA = roomy ? 70 : 52;
    const labR = roomy ? 66 : 50;
    const xA = 6 + labA;
    const RH = R.cost.h;
    const sepW = roomy ? 34 : 26;
    // A thin row's "given" stays clear of the zone's label at the row's end; the mat's are both thin.
    const givenRight = mine && !mat ? (roomy ? 14 : 10) : roomy ? 110 : 96;
    const givenW = (roomy ? 136 : 114) + givenRight;
    // Playmat: DON!! cards are the size of every other card and overlap like a spread of cards.
    // Both groups close up together when the row is short of room.
    const room = R.cost.w - xA - sepW - labR - givenW - 8;
    const wantA = Math.max(0, d.active - 1) * tw * 0.42;
    const wantR = Math.max(0, d.rested - 1) * th * 0.36;
    const slack = room - tw - (d.rested ? th : 0);
    const squeeze = wantA + wantR > 0 ? Math.min(1, Math.max(0.05, slack / (wantA + wantR))) : 1;
    const pA = tw * 0.42 * squeeze;
    const pR = th * 0.36 * squeeze;
    const xR = pm
      ? xA + tw + Math.max(0, d.active - 1) * pA + sepW
      : xA + Math.max(1, d.active) * (tw + 3) + sepW;
    // This player's row is a card high. The opponent's is short: their cards hang from under its
    // top edge, cut off by the row (board.md §3.4).
    // The mat, sideways: your cost area is a narrow box beside your Characters. Active DON!! stand
    // over rested ones, each row with its count at the left, and "given" is the last line.
    const narrow = mat && mine && R.cost.h >= th + tw;
    const nGap = (RH - th - tw - 14) / 4;
    const nX = 4 + labR;
    const nStep = (n: number, w: number) =>
      n <= 1 ? 0 : Math.min(w * 0.42, (R.cost.w - nX - 4 - w) / (n - 1));
    const nRest = 2 * nGap + th;
    const ca = narrow
      ? {
          btn: { left: 2, top: 2, height: th + 2 * nGap - 4, width: R.cost.w - 4 },
          act: { left: 6, top: nGap, width: labR, height: th },
          aTok: (k: number) => ({ left: nX + k * nStep(d.active, tw), top: nGap }),
          rest: { left: 6, top: nRest, width: labR, height: tw },
          rTok: (k: number) => ({ left: nX + k * nStep(d.rested, th), top: nRest }),
          given: { left: 6, top: nRest + tw + nGap },
        }
      : pm
        ? {
            btn: { left: 3, top: 3, height: RH - 6, width: xR - (roomy ? 26 : 21) },
            act: { left: 6, top: 0, width: labA, height: RH },
            // (The mat's DON!! fit their thin row whole, so nothing hangs from its edge.)
            aTok: (k: number) => ({ left: xA + k * pA, top: mat ? (RH - th) / 2 : RH - th }),
            rest: { left: xR, top: 0, width: labR, height: RH },
            rTok: (k: number) => ({
              left: xR + labR + k * pR,
              top: mat ? (RH - tw) / 2 : RH - tw - (mine ? (th - tw) / 2 : 0),
            }),
            given: { top: 0, height: RH, right: givenRight, left: 'auto' as const },
          }
        : {
            btn: { top: aTop - 3, height: th + 6 },
            act: { top: aTop, width: labW, height: th },
            aTok: (k: number) => ({ left: labW + k * pitch(d.active, tw, 1), top: aTop }),
            rest: { top: rTop - (roomy ? 4 : 3), width: labW, height: tw + (roomy ? 8 : 6) },
            rTok: (k: number) => ({ left: labW + k * pitch(d.rested, th, 2), top: rTop }),
            given: { top: gTop },
          };
    // With a face-up card in the stack the tiles are card-sized, and the face-up cards fan on
    // their own wider step so each one's top strip (its name) stays readable; the backs stay in
    // a tight stack beneath them (review M4b-19).
    const upN = z.life.filter((lc) => lc.card).length;
    const anyUp = upN > 0;
    // Playmat: Life is a column of portrait cards (board.md §3.3); rows: landscape cards in a box.
    const lifeCard = R.lifeCard ?? L.card;
    const lifeBackH = pm ? lifeCard.h : anyUp ? L.card.w : Math.round(L.card.w * 0.92);
    const lifeBackW = pm ? lifeCard.w : R.life.w - 8;
    const lifeBackX = pm ? (R.life.w - lifeCard.w) / 2 : 4;
    const stepFor = (n: number, want: number) =>
      n > 1 ? Math.min(want, (R.life.h - 8 - lifeBackH) / (n - 1)) : 0;
    const lifeStep = stepFor(lifeN, pm ? lifeCard.h * 0.34 : L.card.w * 0.1);
    const upStep = stepFor(upN, pm ? lifeCard.h * 0.34 : L.card.w * 0.34);
    const stackTop = (j: number, step: number) =>
      mine ? 4 + j * step : R.life.h - 4 - lifeBackH - j * step;
    const lifeTop = (k: number) => stackTop(k, lifeStep);
    const upSeen = (k: number) => z.life.slice(0, k).filter((lc) => lc.card).length;
    const items: ReactNode[] = [];
    items.push(
      <button
        key="dd"
        type="button"
        className="z dondeck"
        data-zid={mine ? 'donDeck' : undefined}
        style={rect(R.donDeck)}
        {...item(zk, i++)}
      >
        <span className="sr-only">{`${W} DON!! deck, ${d.deck}`}</span>
        <span className="vis" aria-hidden="true">
          <span
            className="tok faded"
            style={{
              ...tok(donDeck.w, donDeck.h),
              left: (R.donDeck.w - donDeck.w) / 2 - 3,
              top: pm ? -3 : 6,
            }}
          />
          <span
            className="tok"
            style={{
              ...tok(donDeck.w, donDeck.h),
              left: (R.donDeck.w - donDeck.w) / 2,
              top: pm ? 0 : 10,
            }}
          />
          <span className="dplate" aria-hidden="true">
            <span>DON!! deck</span>
            <b>{d.deck}</b>
          </span>
        </span>
      </button>,
    );
    items.push(
      <div
        key="ca"
        className={`z costarea ${pm ? 'pm' : ''}${narrow ? ' narrow' : ''}`}
        data-zid={mine ? 'costArea' : undefined}
        style={rect(R.cost)}
      >
        <button
          type="button"
          className={`rowbtn ${mine && b.costLegal ? 'legal' : ''} ${mine && b.donMode ? 'selected' : ''}`}
          style={ca.btn}
          aria-pressed={mine ? b.donMode : undefined}
          title={
            mine && b.costLegal
              ? 'Drag a DON!! onto a card. Press one further left to carry every DON!! on top of it.'
              : undefined
          }
          onClick={mine ? b.onCostArea : undefined}
          {...item(zk, i++)}
        >
          <span className="sr-only">{`${d.active} active DON!!${mine && b.costLegal ? ', select to give DON!!' : ''}`}</span>
          <span className="vis" aria-hidden="true">
            {mine && b.costLegal && (
              <span className="glyph g-don" aria-hidden="true">
                ◆
              </span>
            )}
          </span>
        </button>
        <span className="dl act" style={ca.act} aria-hidden="true">
          <b className="dn">{d.active}</b>
          <span>active</span>
        </span>
        {pm && !narrow && (
          <span className="ca-sep" style={{ left: xR - (roomy ? 12 : 9) }} aria-hidden="true" />
        )}
        <span className="dl rest" style={ca.rest} aria-hidden="true">
          <b>
            <span className="dl-ic" aria-hidden="true">
              ⟳
            </span>{' '}
            {d.rested}
          </b>
          <span>rested</span>
        </span>
        <span className={`ca-toks ${mine || mat ? '' : 'clip'}`} aria-hidden="true">
          {Array.from({ length: d.active }, (_, k) => (
            <span
              key={`a${k}`}
              className="tok"
              style={{ ...tok(tw, th), ...ca.aTok(k) }}
              aria-hidden="true"
            >
              ◆
            </span>
          ))}
          {Array.from({ length: d.rested }, (_, k) => (
            <span
              key={`r${k}`}
              className="tok r"
              style={{ ...tok(th, tw), ...ca.rTok(k) }}
              aria-hidden="true"
            >
              ◆
            </span>
          ))}
        </span>
        <button type="button" className="dl given" style={ca.given} {...item(zk, i++)}>
          <span className="sr-only">{`${d.rested} rested DON!!, ${d.given} given to cards`}</span>
          <span className="vis" aria-hidden="true">
            {d.given ? `+${d.given} given${narrow ? '' : ' to cards'}` : 'none given'}
          </span>
        </button>
        {mine && b.donMode && <span className="cchip don below-zone">◆ Giving DON!!</span>}
      </div>,
    );
    items.push(
      setupPhase && lifeN === 0 ? (
        <button
          key="life"
          type="button"
          className="z slot empty"
          data-zid={mine ? 'life' : undefined}
          style={rect(R.life)}
          {...item(zk, i++)}
        >
          <span className="sr-only">{`${W} Life, placed after the mulligan`}</span>
          <span className="vis" aria-hidden="true">
            <span className="zlabel">Life · placed after the mulligan</span>
          </span>
        </button>
      ) : lifeN === 0 ? (
        <button
          key="life"
          type="button"
          className="z slot empty warn"
          data-zid={mine ? 'life' : undefined}
          style={rect(R.life)}
          {...item(zk, i++)}
        >
          <span className="sr-only">{`${W} Life, 0, next hit loses`}</span>
          <span className="vis" aria-hidden="true">
            <span className="plate warn static">
              ⚠ 0 <small>Life · next hit loses</small>
            </span>
          </span>
        </button>
      ) : (
        <button
          key="life"
          type="button"
          className={`z life ${pm ? 'col' : ''}`}
          data-zid={mine ? 'life' : undefined}
          style={rect(R.life)}
          {...item(zk, i++)}
        >
          <span className="sr-only">{lifeName(W, z.life, b.cards)}</span>
          <span className="vis" aria-hidden="true">
            {z.life.map((lc, k) =>
              lc.card ? null : (
                <CardBack
                  key={k}
                  className={pm ? '' : 'land'}
                  style={{
                    left: lifeBackX,
                    top: lifeTop(k),
                    width: lifeBackW,
                    height: lifeBackH,
                    zIndex: 10 - k,
                  }}
                />
              ),
            )}
            <span
              className={`plate life-count ${pm && !mine ? 'top' : 'bottom'}`}
              aria-hidden="true"
            >
              {lifeN} <small>Life</small>
            </span>
          </span>
        </button>
      ),
    );
    // Face-up Life cards are public: each is its own inspectable card (hover, focus, "I", the
    // card menu) drawn over the stack with its art. Face-down ones stay inside the Life button.
    z.life.forEach((lc, k) => {
      if (!lc.card) return;
      const def = b.cards.get(lc.card);
      const d = b.deco(lc.handle);
      const label = cardAccessibleName(lc, {
        cards: b.cards,
        owner: W,
        zone: 'life',
        ownersTurn: ownersTurn(p),
        extra: d.glyph ? [GLYPHS[d.glyph][1]] : [],
      });
      const u = upSeen(k);
      const top = R.life.y + stackTop(u, upStep);
      const idx = i++;
      // Lower on the screen is higher in the stack, so every card shows its top strip.
      const rank = mine ? u : upN - u;
      const upBox = {
        x: R.life.x + (pm ? lifeBackX : 0),
        y: top,
        w: pm ? lifeBackW : R.life.w,
        h: lifeBackH,
      };
      pos.set(lc.handle, upBox);
      items.push(
        <BoardCard
          key={lc.handle}
          view={lc}
          def={def}
          box={upBox}
          size={lifeCard}
          roomy={roomy}
          label={label}
          zone="life"
          turned={!pm}
          className="lface"
          style={{ ['--rank' as string]: rank }}
          donLive={ownersTurn(p)}
          glyph={d.glyph ?? null}
          legal={d.legal ?? false}
          subject={d.subject ?? false}
          pick={d.pick ?? false}
          selected={d.selected ?? false}
          dim={d.dim ?? false}
          tabIndex={tab(zk, idx)}
          dataZone={zk}
          dataItem={idx}
          onClick={(e) => b.onCard(lc.handle, e)}
          onKeyDown={(e) => b.onCardKey(lc.handle, e)}
          onFocus={() => {
            b.onRove(zk, idx);
            b.onPreview(lc.handle, 'focus');
          }}
          onPointerEnter={() => b.onPreview(lc.handle, 'hover')}
          onPointerLeave={() => b.onPreview(null, 'hover')}
        >
          <span className="lface-name" aria-hidden="true">
            {def?.name ?? lc.card}
          </span>
        </BoardCard>,
      );
    });
    if (leader) items.push(card(leader, R.leader, 'leader', p, zk, i++));
    items.push(
      stage ? (
        card(stage, R.stage, 'stage', p, zk, i++)
      ) : (
        <button
          key="stage"
          type="button"
          className="z slot empty"
          data-zid={mine ? 'stage' : undefined}
          style={rect(R.stage)}
          {...item(zk, i++)}
        >
          <span className="sr-only">{`${W} Stage, empty`}</span>
          <span className="vis" aria-hidden="true">
            <span className="zlabel">Stage</span>
          </span>
        </button>
      ),
    );
    const deckN = z.deck.length;
    // OP15-022 (review m6b-held H2): a deck-out whose loss waits for the end of the turn. Public.
    const due = view.deckOutDue?.includes(p) ?? false;
    items.push(
      due ? (
        // Drawn like 0 Life ("next hit loses"): the slot and a plate in the warning colour.
        <button
          key="deck"
          type="button"
          className="z slot empty warn"
          data-zid={mine ? 'deck' : undefined}
          data-testid="deck-out-due"
          style={rect(R.deck)}
          {...item(zk, i++)}
        >
          <span className="sr-only">{deckName(W, deckN, true)}</span>
          <span className="vis" aria-hidden="true">
            <span className="plate warn static">
              ⚠ {deckN} <small>{DECK_OUT_DUE_PLATE}</small>
            </span>
          </span>
        </button>
      ) : (
        <button
          key="deck"
          type="button"
          className="z deck"
          data-zid={mine ? 'deck' : undefined}
          style={rect(R.deck)}
          {...item(zk, i++)}
        >
          <span className="sr-only">{deckName(W, deckN, false)}</span>
          <span className="vis" aria-hidden="true">
            <CardBack style={{ inset: 0 }} />
            <span className={`plate count ${deckN <= 5 ? 'warn' : ''}`} aria-hidden="true">
              {deckN} <small>{deckN <= 5 ? '⚠ Deck' : 'Deck'}</small>
            </span>
          </span>
        </button>
      ),
    );
    const trashDef = trashTop?.card ? b.cards.get(trashTop.card) : undefined;
    items.push(
      <button
        key="trash"
        type="button"
        className="z trash"
        data-zid={mine ? 'trash' : undefined}
        data-hold={mat ? trashTop?.handle : undefined}
        style={rect(R.trash)}
        aria-haspopup="dialog"
        onClick={() => b.onTrash(p)}
        {...item(zk, i)}
      >
        <span className="sr-only">{`${W} trash, ${n(z.trash.length, 'card')}${trashDef ? `, top: ${trashDef.name}` : ''}. Open the trash viewer`}</span>
        <span className="vis" aria-hidden="true">
          {trashDef ? (
            <span
              className="trash-face"
              style={{
                ['--card-w' as string]: `${pile.w}px`,
                ['--card-h' as string]: `${pile.h}px`,
              }}
            >
              <TrashFace def={trashDef} stacked={L.stacked} />
            </span>
          ) : (
            <span className="slot empty inner" />
          )}
          <span className="plate count tl" aria-hidden="true">
            {z.trash.length} <small>Trash</small>
          </span>
        </span>
      </button>,
    );
    return (
      <div className="zone" role="group" aria-label={`${W} Leader row`} data-zone={zk}>
        {items}
      </div>
    );
  };

  // ---------------- Character rows ----------------
  const charRow = (p: PlayerId, R: Layout['me'], zk: ZoneKey) => {
    const z = view.zones[p].characters;
    const slots = b.slots[p];
    const W = whoseWord(p);
    const showMulligan = b.mulligan && p === me;
    return (
      <div
        className="zone"
        role="group"
        aria-label={`${W} Characters, ${z.length} of 5`}
        data-zone={zk}
      >
        {R.chars.map((r, k) => (
          <span key={`s${k}`} className="slot outline" style={rect(r)} aria-hidden="true">
            {!pm && z.length === 0 && k === 2 && !showMulligan && (
              <span className="zlabel">Character area</span>
            )}
          </span>
        ))}
        {z.length === 0 && !showMulligan ? (
          <button
            type="button"
            className="z empty-zone"
            style={rect(R.chars[2]!)}
            aria-label={`${W} Characters, empty`}
            {...item(zk, 0)}
          />
        ) : (
          z.map((c, i) => card(c, R.chars[slots[i] ?? i] ?? R.chars[i]!, 'characters', p, zk, i))
        )}
      </div>
    );
  };

  // ---------------- Hands ----------------
  const oppHand = view.zones[op].hand;
  const handZ = view.zones[me].hand;
  /** What pressed the hidden hand last. */
  const veilPress = useRef('');
  const H = L.hand;
  const cw = L.card.w;
  // Playmat: the hand is held like a fan (owner, 2026-12-02): cards overlap a little, tilt away from
  // the middle and sit on a shallow arc. Rows: side by side, as before.
  // The mat, upright, shows the hand whole: side by side too.
  const fanned = pm && L.peek;
  const handStep = fanned ? Math.round(cw * 0.84) : cw + 8;
  // The "Spread hand" button sits at the hand's left end, under the DON!! deck. The hand starts to
  // its right, with room for a tilted card's corner: a card under the button could not be pressed.
  // A hand that shows whole needs none until its cards overlap; then the button is at the end of
  // your cost row, so it takes no width from the hand.
  const handOver = pm && !L.peek && handZ.length * cw > H.w;
  // (On the mat a finger's height, up from the window's edge.)
  const handOutH = Math.max(mat ? 44 : 24, H.h - 4);
  const handOutBtn =
    !!b.onHandOut &&
    (fanned || handOver) &&
    b.spread?.kind !== 'hand' &&
    b.handHidden === 'none' &&
    handZ.length > 0
      ? handOver
        ? rect(costEnd(L))
        : {
            left: L.me.donDeck.x - (cw + 8 - L.me.donDeck.w) / 2,
            top: mat ? H.y + H.h - 2 - handOutH : H.y + 2,
            width: cw + 8,
            height: handOutH,
          }
      : null;
  // A fanned card turns about its foot by up to 9 degrees, so its top corner reaches left by
  // about 0.16 of its height.
  const handLeft =
    handOutBtn && fanned
      ? Math.max(H.x, handOutBtn.left + handOutBtn.width + 6 + Math.ceil(L.card.h * 0.17))
      : H.x;
  const handRoom = H.x + H.w - handLeft;
  const handPitch = Math.min(handStep, (handRoom - cw) / Math.max(1, handZ.length - 1));
  const fan = (i: number): CSSProperties => {
    if (!fanned) return {};
    const t = handZ.length > 1 ? (i - (handZ.length - 1) / 2) / ((handZ.length - 1) / 2) : 0;
    const spread = Math.min(9, 1.6 * (handZ.length - 1));
    return {
      ['--fan-rot' as string]: `${(t * spread).toFixed(2)}deg`,
      ['--fan-dy' as string]: `${(t * t * L.card.h * 0.07).toFixed(1)}px`,
    };
  };
  const handW = handZ.length ? cw + (handZ.length - 1) * handPitch : 0;
  const handX0 = Math.max(handLeft, Math.min(L.axis - handW / 2, H.x + H.w - handW));

  const mulliganCards = b.mulligan
    ? handZ.map((c, i) => {
        const s = L.mulligan.card;
        const gap = 10;
        const total = handZ.length * s.w + (handZ.length - 1) * gap;
        const box = { x: L.axis - total / 2 + i * (s.w + gap), y: L.mulligan.y, w: s.w, h: s.h };
        return card(c, box, 'hand', me, 'my-chars', i, s);
      })
    : null;

  // ---------------- The spread ----------------
  const sp = b.spread ?? null;
  const spreadView = (() => {
    if (!sp) return null;
    const n = sp.cards.length;
    const rows = n <= 8 ? 1 : n <= 20 ? 2 : 3;
    const per = Math.ceil(n / rows);
    const ratio = L.card.h / L.card.w;
    const headH = sp.prompt ? 104 : 76;
    const footH = 64;
    const rowGap = 14;
    const gap = roomy ? 18 : 12;
    const availW = L.boardW - 2 * (roomy ? 56 : 36);
    const availH = L.H - headH - footH - 40;
    let w = Math.min(L.card.w * 2.6, (availH - (rows - 1) * rowGap) / rows / ratio);
    if (per * w + (per - 1) * gap > availW)
      w = Math.max(L.card.w * 1.3, (availW - (per - 1) * gap) / per);
    w = Math.round(w);
    const h = Math.round(w * ratio);
    const pitch = per > 1 ? Math.min(w + gap, (availW - w) / (per - 1)) : 0;
    const blockH = rows * h + (rows - 1) * rowGap;
    const top = Math.max(8, Math.round((L.H - headH - blockH - footH) / 2));
    const boxes = sp.cards.map((_, i) => {
      const row = Math.floor(i / per);
      const inRow = Math.min(per, n - row * per);
      const k = i - row * per;
      const rowW = w + (inRow - 1) * pitch;
      const t = inRow > 1 ? (k - (inRow - 1) / 2) / ((inRow - 1) / 2) : 0;
      const tilt = rows === 1 ? Math.min(5, 1.1 * (inRow - 1)) : 0;
      return {
        box: {
          x: Math.round(L.boardW / 2 - rowW / 2 + k * pitch),
          y: top + headH + row * (h + rowGap),
          w,
          h,
        },
        style: {
          ['--fan-rot' as string]: `${(t * tilt).toFixed(2)}deg`,
          ['--fan-dy' as string]: `${(rows === 1 ? t * t * h * 0.04 : 0).toFixed(1)}px`,
        } as CSSProperties,
      };
    });
    return { size: { w, h }, boxes, top, headH, footTop: top + headH + blockH + 14 };
  })();
  const handOut = sp?.kind === 'hand' || sp?.kind === 'opening';

  const oppBack = Math.min(L.card.w * 0.55, 46);
  const showN = Math.min(oppHand.length, 10);

  return (
    <div
      ref={rootRef}
      className={`board ${roomy ? 'roomy' : 'compact'} ${pm ? 'playmat' : 'rows'}${mat ? ' mat' : ''}${mat && tagSize >= 11 ? ' wide-tags' : ''}${L.restScale ? ' upright' : ''}${L.rail.stacked ? ' stacked' : ''}`}
      role="application"
      aria-roledescription="game board"
      aria-label={b.label}
      data-phase={view.battle ? 'battle' : view.turn.phase}
      style={{
        width: L.boardW,
        height: L.H,
        ...(mat
          ? { ['--tag-size' as string]: `${tagSize}px`, ['--tag-room' as string]: `${tagRoom}px` }
          : {}),
      }}
    >
      {!view.result && (
        <div
          className={`turnbar ${view.turn.activePlayer === me ? 'me' : 'opp'}`}
          style={turnbar(L, view.turn.activePlayer === me)}
          aria-hidden="true"
        />
      )}
      {pm && (
        // Zone outlines and labels in our own tokens: decorative, under the cards (board.md §1).
        <div className="pmzones" aria-hidden="true">
          {([L.opp, L.me] as const).map((R, k) => (
            <span key={k}>
              <span className="pmz" style={rect(R.charArea!)}>
                <span className={`pml ${k ? 'tr' : 'br'}`}>Character area</span>
              </span>
              <span className="pmz" style={rect(R.cost)}>
                {/* (Your narrow box on the mat has no room for the words; the button at the end of
                    a thin row takes their place.) */}
                {!(mat && k && (L.peek || handOver)) && (
                  <span className={`pml ${k ? 'tr' : 'br'}`}>Cost area</span>
                )}
              </span>
              <span className="pmz" style={rect(R.life)} />
            </span>
          ))}
        </div>
      )}
      {/* 1. Opponent identity and hand */}
      <div className="zone" role="group" aria-label="Opponent" data-zone="opp-id">
        <button type="button" className="oppid" style={rect(L.oppId)} {...item('opp-id', 0)}>
          <span className="sr-only">{`${b.names.hotseat ? b.names.player[op] : `Opponent: ${b.names.player[op]}`}${b.oppThinking ? ', thinking' : ''}`}</span>
          <span className="vis" aria-hidden="true">
            <span
              className="chip opp-tag"
              title={b.names.hotseat || b.names.friend ? b.names.player[op] : undefined}
            >
              {b.names.hotseat || b.names.friend ? b.names.player[op] : 'Opp'}
            </span>
            <span className="oppname">
              {b.names.hotseat || b.names.friend
                ? leaderName(view, op, b.cards)
                : `${b.names.player[op]} · ${b.oppTier ?? 'Rookie'} AI`}
            </span>
            {b.oppThinking && <span className="chip outline">Thinking</span>}
          </span>
        </button>
        <button type="button" className="opphand" style={rect(L.oppHand)} {...item('opp-id', 1)}>
          <span className="sr-only">{`${whoseWord(op)} hand, ${n(oppHand.length, 'card')}`}</span>
          <span className="vis" aria-hidden="true">
            <span className="backs" aria-hidden="true">
              {Array.from({ length: showN }, (_, k) => (
                <CardBack
                  key={k}
                  className="peek"
                  style={{
                    width: oppBack,
                    height: Math.round((oppBack * 88) / 63),
                    left: k * (oppBack + 4),
                  }}
                />
              ))}
            </span>
            <span className="count-label" aria-hidden="true">
              {oppHand.length} {oppHand.length === 1 ? 'card' : 'cards'}
            </span>
          </span>
        </button>
      </div>
      {/* 2–3. Opponent */}
      {leaderRow(op, L.opp, 'opp-row')}
      {charRow(op, L.opp, 'opp-chars')}
      {/* 4. Midline */}
      <div
        className="zone midline"
        role="group"
        aria-label="Turn and phase"
        data-zone="mid"
        style={rect(L.mid)}
      >
        {/* On the mat the plate (MatPlate) has the last move at the left and End turn at the right. */}
        {!mat && (
          <button
            type="button"
            className="mid-left"
            title={b.oppActivity || undefined}
            {...item('mid', 1)}
          >
            <span className="sr-only">{b.oppActivity || 'No opponent activity'}</span>
            <span className="vis" aria-hidden="true">
              {b.oppThinking && <span className="think-dot" aria-hidden="true" />}
              {b.oppActivity}
            </span>
          </button>
        )}
        <div
          className="mid-centre"
          style={{
            left: L.midCentre.x - L.mid.x,
            width: L.midCentre.w,
            // (Less the band's border, or it would run 1 px into the last move under it.)
            ...(mat ? { bottom: 'auto', height: L.midCentre.h - 1 } : {}),
          }}
        >
          {b.midline}
        </div>
        {!mat && (
          <span className={`mid-right ${b.nextMine ? 'you' : 'opp'}`} data-testid="mid-next">
            <span className="vis">{b.next}</span>
          </span>
        )}
      </div>
      {/* 5–6. You */}
      {b.mulligan ? (
        <div className="zone" role="group" aria-label="Your opening hand" data-zone="my-chars">
          {L.me.chars.map((r, k) => (
            <span key={`s${k}`} className="slot outline" style={rect(r)} aria-hidden="true" />
          ))}
          {mulliganCards}
        </div>
      ) : (
        charRow(me, L.me, 'my-chars')
      )}
      {leaderRow(me, L.me, 'my-row')}
      {/* 7. Your hand */}
      <div
        className={`zone hand ${L.peek ? 'peek' : ''} ${fanned ? 'fan' : ''}`}
        style={{
          ['--hand-lift' as string]: `${pm ? -Math.round((1 - PLAYMAT_HAND_PEEK) * 100) - 2 : -42}%`,
        }}
        role="group"
        aria-label={`${whoseWord(me)} hand, ${n(handZ.length, 'card')}`}
        data-zone="hand"
      >
        {b.handHidden !== 'none' ? (
          <button
            type="button"
            className="hand-veil"
            style={rect(H)}
            onClick={
              b.handHidden === 'click'
                ? b.onShowHand
                : b.handHidden === 'hold'
                  ? (e) => {
                      // Touch and pen: a tap shows the hand until "Hide my hand" (M3-32); a
                      // mouse holds instead (pointerdown below). Keyboard: Enter or Space. What
                      // came down says which: Safari on an iPad calls the click of a finger's tap
                      // a mouse's.
                      if (e.detail === 0 || veilPress.current !== 'mouse') b.onRevealSticky();
                    }
                  : undefined
            }
            onPointerDown={
              b.handHidden === 'hold'
                ? (e) => {
                    veilPress.current = e.pointerType;
                    if (e.pointerType !== 'mouse') return;
                    e.preventDefault();
                    b.onRevealStart(e.pointerId);
                  }
                : undefined
            }
            onContextMenu={(e) => e.preventDefault()}
            {...item('hand', 0)}
          >
            <span>
              {b.names.player[me]}’s hand is hidden. {b.names.player[me]}: tap here to show it
              <span className="by-key">
                {b.handHidden === 'hold'
                  ? ' (or hold R, or press and hold with a mouse)'
                  : ' (or press Space)'}
              </span>
              .
            </span>
          </button>
        ) : b.mulligan ? (
          <button type="button" className="hand-veil plain" style={rect(H)} {...item('hand', 0)}>
            {b.mulligan === 'new'
              ? 'Your new hand is shown above.'
              : 'Your opening hand is shown above.'}
          </button>
        ) : handOut ? (
          <button type="button" className="hand-veil plain" style={rect(H)} {...item('hand', 0)}>
            {sp?.kind === 'opening'
              ? 'Your opening hand is shown above.'
              : 'Your hand is spread out above.'}
          </button>
        ) : handZ.length === 0 ? (
          <button type="button" className="z empty-zone" style={rect(H)} {...item('hand', 0)}>
            <span className="sr-only">{'Your hand, empty'}</span>
            <span className="vis" aria-hidden="true">
              <span className="zlabel">Hand · empty</span>
            </span>
          </button>
        ) : (
          handZ.map((c, i) =>
            card(
              c,
              { x: handX0 + i * handPitch, y: H.y, w: cw, h: L.card.h },
              'hand',
              me,
              'hand',
              i,
              L.card,
              fan(i),
            ),
          )
        )}
        {handOutBtn && (
          <button
            type="button"
            className="hand-out"
            style={handOutBtn}
            aria-keyshortcuts="V"
            onClick={b.onHandOut}
          >
            <span aria-hidden="true">▴ </span>Spread hand <kbd aria-hidden="true">V</kbd>
          </button>
        )}
      </div>
      {sp && spreadView && (
        <div
          className={`zone spread ${sp.kind}`}
          role="group"
          aria-label={sp.title}
          data-zone="spread"
        >
          <div
            className="spread-scrim"
            style={{ width: L.boardW, height: L.H }}
            onClick={sp.onScrim}
            aria-hidden="true"
          />
          <div
            className="spread-head"
            style={{ left: 0, width: L.boardW, top: spreadView.top, height: spreadView.headH }}
          >
            <p className="spread-title">{sp.title}</p>
            {sp.prompt && <p className="spread-prompt">{sp.prompt}</p>}
            {sp.count && <p className="spread-count">{sp.count}</p>}
          </div>
          {sp.cards.map((c, i) =>
            card(
              c,
              spreadView.boxes[i]!.box,
              'hand',
              me,
              'spread',
              i,
              spreadView.size,
              spreadView.boxes[i]!.style,
              sp.off.has(c.handle)
                ? { className: 'bc-spread off', extra: ['can’t be chosen for this effect'] }
                : { className: 'bc-spread' },
            ),
          )}
          {sp.cards.map((c, i) =>
            sp.off.has(c.handle) ? (
              <span
                key={`off-${c.handle}`}
                className="spread-off"
                style={{
                  left: spreadView.boxes[i]!.box.x,
                  width: spreadView.size.w,
                  top: spreadView.boxes[i]!.box.y + spreadView.size.h - 26,
                }}
                aria-hidden="true"
              >
                Can’t be chosen
              </span>
            ) : null,
          )}
          <div
            className="spread-foot"
            style={{ left: 0, width: L.boardW, top: spreadView.footTop }}
          >
            {sp.buttons.map((x) => (
              <button
                key={x.label}
                type="button"
                id={x.id}
                className={`btn ${x.primary ? 'primary' : ''}`}
                aria-disabled={x.disabled || undefined}
                aria-keyshortcuts={x.keys}
                autoFocus={x.focus}
                onClick={() => {
                  if (!x.disabled) x.onClick();
                }}
              >
                {x.label}
                {x.keys && (
                  <>
                    {' '}
                    <kbd aria-hidden="true">{x.keys}</kbd>
                  </>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
      {!sp && b.spreadBack && (
        <button
          type="button"
          className="spread-back btn primary"
          // (On the mat, over the opponent's side: yours has its card bars there.)
          style={{ left: L.axis, top: mat ? L.mid.y - 52 : L.mid.y + L.mid.h + 8 }}
          onClick={b.spreadBack.onClick}
        >
          {b.spreadBack.label}
        </button>
      )}
      {b.arrow && <Arrow arrow={b.arrow} pos={pos} />}
      {b.overlay}
      {b.banner && (
        <div
          className="banner"
          // (On the mat, clear of Rewind and End turn.)
          style={rect(L.mat?.plate ?? L.mid)}
          role="presentation"
        >
          {b.banner}
        </div>
      )}
    </div>
  );
}

function TrashFace({ def, stacked }: { def: Card; stacked: boolean }) {
  return (
    <span className={`trash-inner ${stacked ? 'stacked' : ''}`}>
      <CardFaceLazy def={def} />
    </span>
  );
}

/** "Your Life, 3 cards, 1 face-up: Nami" (board.md §3.2): face-up Life cards are public. */
/** The deck plate's words while a deck-out loss is due at the end of the turn (OP15-022). */
export const DECK_OUT_DUE_PLATE = 'Deck · loses at end of turn';

/** The deck's accessible name: its count, running low, or a loss due at the end of the turn. */
export function deckName(who: string, count: number, due: boolean): string {
  const base = `${who} deck, ${n(count, 'card')}`;
  if (due) return `${base}, loses at the end of this turn (OP15-022)`;
  return count <= 5 ? `${base}, running low` : base;
}

export function lifeName(
  who: string,
  life: readonly ViewCard[],
  cards: ReadonlyMap<string, Card>,
): string {
  const up = life.filter((c) => c.card);
  const base = `${who} Life, ${n(life.length, 'card')}`;
  if (up.length === 0) return `${base}, face down`;
  const names = up.map((c) => cards.get(c.card!)?.name ?? c.card!).join(', ');
  return `${base}, ${up.length} face-up: ${names}`;
}

function CardFaceLazy({ def }: { def: Card }) {
  return <CardFace card={def} plates={false} />;
}

function leaderName(view: ProjectedView, p: PlayerId, cards: ReadonlyMap<string, Card>): string {
  const id = view.zones[p].leader[0]?.card;
  return id ? (cards.get(id)?.name ?? '') : '';
}

const n = (k: number, word: string) => `${k} ${word}${k === 1 ? '' : 's'}`;
const rect = (r: Rect) => ({ left: r.x, top: r.y, width: r.w, height: r.h });
const tok = (w: number, h: number) => ({ width: w, height: h });
/** The end of your thin cost row on the mat: where "Spread hand" goes when the hand overlaps. */
const costEnd = (L: Layout): Rect => {
  const c = L.me.cost;
  const h = Math.max(44, c.h - 8);
  return { x: c.x + c.w - 92, y: c.y + (c.h - h) / 2, w: 88, h };
};
const turnbar = (L: Layout, mine: boolean) => {
  const top = mine ? L.mid.y + L.mid.h / 2 : 0;
  const bottom = mine ? L.H : L.mid.y + L.mid.h / 2;
  return { top, height: bottom - top };
};

export function PhaseStepper({ view, battle }: { view: ProjectedView; battle: boolean }) {
  const phase = view.turn.phase;
  if (battle) {
    const steps = ['Attack', 'Block', 'Counter', 'Damage'];
    const cur = view.turn.battleStep;
    const idx = cur === 'attack' ? 0 : cur === 'block' ? 1 : cur === 'counter' ? 2 : 3;
    return (
      <ol className="stepper" aria-label="Battle steps">
        <li className="past">Main</li>
        <li className="sep" aria-hidden="true">
          ›
        </li>
        <li className="lbl">Battle:</li>
        {steps.map((s, i) => (
          <Step
            key={s}
            label={s}
            state={i < idx ? 'past' : i === idx ? 'cur' : 'future'}
            sep={i > 0}
          />
        ))}
      </ol>
    );
  }
  const idx =
    phase === 'refresh'
      ? 0
      : phase === 'draw'
        ? 1
        : phase === 'don'
          ? 2
          : phase === 'main'
            ? 3
            : phase === 'end'
              ? 4
              : -1;
  return (
    <ol className="stepper" aria-label="Phases">
      {PHASES.map((s, i) => (
        <Step
          key={s}
          label={s}
          state={i < idx ? 'past' : i === idx ? 'cur' : 'future'}
          sep={i > 0}
        />
      ))}
    </ol>
  );
}

function Step({ label, state, sep }: { label: string; state: string; sep: boolean }) {
  return (
    <>
      {sep && (
        <li className="sep" aria-hidden="true">
          ›
        </li>
      )}
      <li className={state} aria-current={state === 'cur' ? 'step' : undefined}>
        {state === 'cur' && <span aria-hidden="true">▸ </span>}
        {label}
      </li>
    </>
  );
}

/** The attack arrow (board.md §3.10): attacker centre to a ⌖ in the lower half of the target. */
function Arrow({
  arrow,
  pos,
}: {
  arrow: NonNullable<BoardProps['arrow']>;
  pos: Map<string, Rect>;
}) {
  const a = pos.get(arrow.from);
  const t = pos.get(arrow.to);
  if (!a || !t) return null;
  const x1 = a.x + a.w / 2;
  const y1 = a.y + a.h / 2;
  const x2 = t.x + t.w / 2;
  // The ⌖ sits in the lower half of the art window, clear of the plates and the name (UX-R13).
  const y2 = t.y + t.h * 0.45;
  // The whole line draws over the cards, so the cards between the two never hide it (owner,
  // 2026-11-30). It leaves from the attacker's edge, so the attacker's own values stay readable.
  const ey = y1 < y2 ? t.y - 2 : t.y + t.h + 2;
  const k = (ey - y1) / (y2 - y1 || 1);
  const ex = x1 + (x2 - x1) * k;
  const sy = y1 < y2 ? a.y + a.h + 2 : a.y - 2;
  const ks = (sy - y1) / (y2 - y1 || 1);
  const sx = x1 + (x2 - x1) * ks;
  const len = Math.hypot(x2 - ex, y2 - ey) || 1;
  const hx = x2 - ((x2 - ex) / len) * 13;
  const hy = y2 - ((y2 - ey) / len) * 13;
  const stroke = { stroke: 'var(--color-attack)', strokeWidth: 4 };
  return (
    <>
      <svg className="arrow" aria-hidden="true" width="100%" height="100%">
        <line
          x1={sx}
          y1={sy}
          x2={ex}
          y2={ey}
          {...stroke}
          strokeDasharray={arrow.dashed ? '10 8' : undefined}
        />
        {arrow.label && (
          <text x={(sx + ex) / 2 + 8} y={(sy + ey) / 2} className="arrow-label">
            {arrow.label}
          </text>
        )}
      </svg>
      <svg className="arrow top" aria-hidden="true" width="100%" height="100%">
        <defs>
          <marker
            id="arrowhead"
            viewBox="0 0 10 10"
            refX="6"
            refY="5"
            markerWidth="5"
            markerHeight="5"
            orient="auto-start-reverse"
          >
            <path d="M0,0 L10,5 L0,10 z" fill="var(--color-attack)" />
          </marker>
        </defs>
        <line x1={ex} y1={ey} x2={hx} y2={hy} {...stroke} markerEnd="url(#arrowhead)" />
        <circle cx={x2} cy={y2} r={11} fill="none" stroke="var(--color-attack)" strokeWidth={2.5} />
        <path
          d={`M${x2 - 15},${y2} h8 M${x2 + 7},${y2} h8 M${x2},${y2 - 15} v8 M${x2},${y2 + 7} v8`}
          stroke="var(--color-attack)"
          strokeWidth={2}
        />
      </svg>
    </>
  );
}

export { num };
