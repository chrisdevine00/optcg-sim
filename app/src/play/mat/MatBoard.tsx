/**
 * The playmat (docs/superpowers/specs/2026-12-26-playmat-redesign-design.md): both sides of a table, the
 * opponent's turned round, with nothing on it but cards, their counts and the attack. What is asked is in
 * the bar between them (MatBar.tsx).
 *
 * It has the normal board's zones, names, roles and `data-` attributes (Board.tsx), so the keyboard, the
 * drags and a screen reader work the same on both.
 */
import { useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { PlayerId, ViewCard } from '@optcg/engine';
import { CardFace } from '../../art/index.ts';
import { Icon } from '../../art/Icon.tsx';
import { AttackArrow, middle } from '../board/AttackArrow.tsx';
import { deckName, lifeName, type BoardProps, type ZoneKey } from '../board/Board.tsx';
import { CardBack, GLYPHS } from '../board/BoardCard.tsx';
import type { Rect, SideRects } from '../board/layout.ts';
import { charRow, donFans, fan } from '../board/matLayout.ts';
import { cardAccessibleName, opponent, other } from '../game/text.ts';
import { useFlights } from './flights.ts';
import { useHits } from './hits.ts';
import { MatCard, type MatCardZone } from './MatCard.tsx';
import { MatTray, type Tray } from './MatTray.tsx';

const box = (r: Rect) => ({ left: r.x, top: r.y, width: r.w, height: r.h });
const cardsIn = (k: number) => `${k} card${k === 1 ? '' : 's'}`;

export interface MatBoardProps extends BoardProps {
  tray: Tray | null;
  /** The hand is asked for something: it comes up, so that its cards can be read and tapped. */
  handUp: boolean;
  /** A card is held over your Characters: they make room for it. */
  makeRoom: boolean;
  /** What a hand card adds as a Counter now, or null. */
  counterOf: (handle: string) => number | null;
  /** A tap on the table itself. */
  onAway: () => void;
}

/** How many of something, flush with the outer edge of its pile. */
function Count({
  n,
  side,
  theirs,
  tone = '',
  eye = false,
}: {
  n: ReactNode;
  side: 'l' | 'r';
  theirs: boolean;
  tone?: string;
  eye?: boolean;
}) {
  return (
    <span className={`mtag num at-${side} ${theirs ? 'foot' : 'head'} ${tone}`}>
      {eye && (
        <span className="mtag-eye">
          <Icon name="eye" size="100%" />
        </span>
      )}
      <span className="mtag-n">{n}</span>
    </span>
  );
}

export function MatBoard({ rootRef, ...b }: MatBoardProps) {
  const { view, L } = b;
  const m = L.mat!;
  const me = view.player;
  const op = other(me);
  const c = L.card;
  const [el, setEl] = useState<HTMLDivElement | null>(null);
  /** Every card drawn as itself, where it lies. */
  const pos = new Map<string, Rect & { zone: string }>();
  const phone = m.shape === 'phone';

  const tab = (zone: ZoneKey, i: number) => ((b.roving[zone] ?? 0) === i ? 0 : -1);
  const item = (zone: ZoneKey, i: number) => ({
    tabIndex: tab(zone, i),
    'data-item': i,
    'data-zone': zone,
    onFocus: () => b.onRove(zone, i),
  });
  const whose = (p: PlayerId) =>
    b.names.hotseat ? `${b.names.player[p]}’s` : p === me ? 'Your' : `${opponent(b.names)}’s`;

  const arrow = b.arrow;
  const draw = (
    v: ViewCard,
    at: Rect,
    zone: MatCardZone,
    owner: PlayerId,
    zk: ZoneKey,
    i: number,
    more: Partial<Parameters<typeof MatCard>[0]> & { extra?: string[] } = {},
  ) => {
    const { extra: also = [], ...rest } = more;
    const d = b.deco(v.handle);
    const def = v.card ? b.cards.get(v.card) : undefined;
    const extra = [...(d.extraName ?? []), ...also];
    if (d.glyph) extra.push(GLYPHS[d.glyph][1]);
    if (v.noRefresh) extra.push('does not refresh');
    return (
      <MatCard
        key={v.handle}
        view={v}
        def={def}
        at={at}
        size={c}
        zone={zone}
        theirs={owner !== me}
        owner={owner}
        label={cardAccessibleName(v, {
          cards: b.cards,
          owner: whose(owner),
          zone,
          ownersTurn: view.turn.activePlayer === owner,
          extra,
        })}
        deco={d}
        tabIndex={tab(zk, i)}
        dataZone={zk}
        dataItem={i}
        onClick={(e) => b.onCard(v.handle, e)}
        onKeyDown={(e) => b.onCardKey(v.handle, e)}
        onFocus={() => {
          b.onRove(zk, i);
          b.onPreview(v.handle, 'focus');
        }}
        onPointerEnter={() => b.onPreview(v.handle, 'hover')}
        onPointerLeave={() => b.onPreview(null, 'hover')}
        {...rest}
      />
    );
  };

  /** A card of the table itself, whose place the flights and hits know. */
  const card: typeof draw = (v, at, zone, owner, zk, i, more) => {
    pos.set(v.handle, { ...at, zone: zk });
    return draw(v, at, zone, owner, zk, i, more);
  };

  // ---------------- Characters ----------------
  const chars = (p: PlayerId, R: SideRects, zk: ZoneKey) => {
    const z = view.zones[p].characters;
    const mine = p === me;
    const lying = z.map((x) => x.rested);
    const row = charRow(R.charArea!, c, mine && b.makeRoom ? [...lying, false] : lying);
    const W = whose(p);
    return (
      <div
        className="zone"
        role="group"
        aria-label={`${W} Characters, ${z.length} of 5`}
        data-zone={zk}
      >
        <span
          className={`char-area${mine ? ' mine' : ''}`}
          style={box(R.charArea!)}
          aria-hidden="true"
        >
          {view.turn.number > 1 && <span className="char-n">{z.length} / 5</span>}
        </span>
        {z.length === 0 ? (
          <button
            type="button"
            className="z empty-zone"
            style={box(R.chars[2]!)}
            aria-label={`${W} Characters, empty`}
            {...item(zk, 0)}
          />
        ) : (
          z.map((v, i) => {
            const at = row[i]!;
            return card(v, at, 'characters', p, zk, i, {
              k: at.k,
              lying: v.rested,
              shift: lean(v.handle, at),
            });
          })
        )}
      </div>
    );
  };

  /** The attacker leans towards its target. (Their places are the same on every render.) */
  const placeOf = (h: string): Rect | null => {
    for (const p of [me, op]) {
      const R = p === me ? L.me : L.opp;
      if (view.zones[p].leader[0]?.handle === h)
        return lay(R.leader, view.zones[p].leader[0].rested);
      const z = view.zones[p].characters;
      const i = z.findIndex((x) => x.handle === h);
      if (i >= 0)
        return charRow(
          R.charArea!,
          c,
          z.map((x) => x.rested),
        )[i]!;
    }
    return null;
  };
  const lay = (r: Rect, lying: boolean): Rect =>
    lying ? { x: r.x + (r.w - r.h) / 2, y: r.y + (r.h - r.w) / 2, w: r.h, h: r.w } : r;
  function lean(h: string, at: Rect) {
    if (arrow?.from !== h) return undefined;
    const to = placeOf(arrow.to);
    if (!to) return undefined;
    const a = middle(at);
    const t = middle(to);
    const len = Math.hypot(t.x - a.x, t.y - a.y) || 1;
    const by = phone ? 8 : 14;
    return { x: ((t.x - a.x) / len) * by, y: ((t.y - a.y) / len) * by };
  }

  // ---------------- The Leader's row and the back row ----------------
  const side = (p: PlayerId, R: SideRects, zk: ZoneKey) => {
    const z = view.zones[p];
    const d = view.don[p];
    const mine = p === me;
    const theirs = !mine;
    const W = whose(p);
    const outer = mine ? 'l' : 'r';
    const inner = mine ? 'r' : 'l';
    let i = 0;
    const items: ReactNode[] = [];
    const zid = (id: string) => (mine ? id : undefined);

    // DON!! deck
    items.push(
      <button
        key="dd"
        type="button"
        className="z dondeck"
        data-zid={zid('donDeck')}
        style={box(R.donDeck)}
        {...item(zk, i++)}
      >
        <span className="sr-only">{`${W} DON!! deck, ${d.deck}`}</span>
        <span className="vis" aria-hidden="true">
          {d.deck > 0 ? (
            <>
              <span className={`tok${theirs ? ' over' : ''}`} style={{ inset: 0 }} />
              <Count n={d.deck} side={outer} theirs={theirs} />
            </>
          ) : (
            <span className="slot empty inner" />
          )}
        </span>
      </button>,
    );

    // Cost area: the active DON!! from the outer end, the rested ones from the inner.
    const f = donFans(R.cost, c, d.active, d.rested);
    const flip = (x: number, w: number) => (mine ? x - R.cost.x : R.cost.w - (x - R.cost.x) - w);
    const top = mine ? 0 : R.cost.h - c.h;
    const actW = f.active.length ? f.active.at(-1)! - R.cost.x + c.w : 0;
    items.push(
      <div key="ca" className="z costarea pm" data-zid={zid('costArea')} style={box(R.cost)}>
        <button
          type="button"
          className={`rowbtn ${mine && b.costLegal ? 'legal' : ''} ${mine && b.donMode ? 'selected' : ''}`}
          style={{ left: mine ? 0 : R.cost.w - actW, top, width: Math.max(actW, 1), height: c.h }}
          aria-pressed={mine ? b.donMode : undefined}
          onClick={mine ? b.onCostArea : undefined}
          {...item(zk, i++)}
        >
          <span className="sr-only">{`${d.active} active DON!!${mine && b.costLegal ? ', select to give DON!!' : ''}`}</span>
        </button>
        <span className="ca-toks" aria-hidden="true">
          {f.active.map((x, k) => (
            <span
              key={`a${k}`}
              className={`tok${theirs ? ' over' : ''}`}
              style={{ left: flip(x, c.w), top, width: c.w, height: c.h }}
            >
              ◆
            </span>
          ))}
          {f.rested.map((x, k) => (
            <span
              key={`r${k}`}
              className={`tok r${theirs ? ' over' : ''}`}
              style={{
                left: flip(x, c.h),
                top: mine ? 0 : R.cost.h - c.w,
                width: c.h,
                height: c.w,
              }}
            >
              ◆
            </span>
          ))}
        </span>
        {/* (The counts belong to the fans, which end where their last card does.) */}
        {d.active > 0 && (
          <span
            className="dl act pile"
            style={{ left: mine ? 0 : R.cost.w - actW, top, width: actW, height: c.h }}
            aria-hidden="true"
          >
            <Count n={<b className="dn">{d.active}</b>} side={outer} theirs={theirs} />
          </span>
        )}
        <button
          type="button"
          className="dl given pile"
          style={{
            left: mine ? R.cost.w - c.h : 0,
            top: mine ? 0 : R.cost.h - c.w,
            width: c.h,
            height: c.w,
          }}
          {...item(zk, i++)}
        >
          <span className="sr-only">{`${d.rested} rested DON!!, ${d.given} given to cards`}</span>
          {d.rested > 0 && (
            <span className="vis" aria-hidden="true">
              <Count n={d.rested} side={inner} theirs={theirs} />
            </span>
          )}
        </button>
      </div>,
    );

    // Life: cards on their side, the top one whole.
    const life = z.life;
    const lw = R.lifeCard!.w;
    const lh = R.lifeCard!.h;
    // (A phone's rows are close: there the pile ends with its row.)
    const pileH = phone ? c.h : c.h * 1.09;
    const stepL = life.length > 1 ? Math.min(0.178 * lh, (pileH - lh) / (life.length - 1)) : 0;
    const lifeTop = (k: number) => (mine ? k * stepL : R.life.h - lh - k * stepL);
    if (life.length === 0) {
      const setup = view.turn.phase === 'setup';
      items.push(
        <button
          key="life"
          type="button"
          className={`z slot empty${setup ? '' : ' warn'}`}
          data-zid={zid('life')}
          style={{ ...box(R.life), top: R.life.y + lifeTop(0), height: lh }}
          {...item(zk, i++)}
        >
          <span className="sr-only">
            {setup ? `${W} Life, placed after the mulligan` : `${W} Life, 0, next hit loses`}
          </span>
          {!setup && (
            <span className="vis" aria-hidden="true">
              <span className={`mat-word${theirs ? ' over' : ''}`}>Life</span>
              <Count n="0" side={outer} theirs={theirs} tone="danger" />
            </span>
          )}
        </button>,
      );
    } else {
      items.push(
        <button
          key="life"
          type="button"
          className="z life"
          data-zid={zid('life')}
          style={box(R.life)}
          {...item(zk, i++)}
        >
          <span className="sr-only">{lifeName(W, life, b.cards)}</span>
          <span className="vis" aria-hidden="true">
            {life.map((lc, k) =>
              lc.card ? null : (
                <span
                  key={k}
                  className="life-back"
                  style={{ top: lifeTop(k), width: lw, height: lh, zIndex: 10 - k }}
                >
                  <CardBack
                    style={{
                      width: c.w,
                      height: c.h,
                      left: (lw - c.w) / 2,
                      top: (lh - c.h) / 2,
                      transform: `rotate(${theirs ? 270 : 90}deg)`,
                    }}
                  />
                </span>
              ),
            )}
          </span>
        </button>,
      );
      life.forEach((lc, k) => {
        if (!lc.card) return;
        items.push(
          card(lc, { x: R.life.x, y: R.life.y + lifeTop(k), w: lw, h: lh }, 'life', p, zk, i++, {
            lying: true,
            z: 10 - k,
            className: 'lface',
          }),
        );
      });
      items.push(
        <span
          key="lifeN"
          className="pile life-n"
          style={{ ...box(R.life), top: R.life.y + lifeTop(0), height: lh }}
          aria-hidden="true"
        >
          <Count
            // (A new element when it drops, so that the hit is seen on it.)
            key={life.length}
            n={life.length}
            side={outer}
            theirs={theirs}
            tone="life-count"
          />
        </span>,
      );
    }

    const leader = z.leader[0];
    if (leader) {
      const at = lay(R.leader, leader.rested);
      items.push(
        card(leader, at, 'leader', p, zk, i++, {
          lying: leader.rested,
          shift: lean(leader.handle, at),
        }),
      );
    }
    const stage = z.stage[0];
    items.push(
      stage ? (
        card(stage, lay(R.stage, stage.rested), 'stage', p, zk, i++, { lying: stage.rested })
      ) : (
        <button
          key="stage"
          type="button"
          className="z slot empty"
          data-zid={zid('stage')}
          style={box(R.stage)}
          {...item(zk, i++)}
        >
          <span className="sr-only">{`${W} Stage, empty`}</span>
          <span className="vis" aria-hidden="true">
            <span className={`mat-word${theirs ? ' over' : ''}`}>Stage</span>
          </span>
        </button>
      ),
    );

    const deckN = z.deck.length;
    // OP15-022: a deck-out whose loss waits for the end of the turn. Public.
    const due = view.deckOutDue?.includes(p) ?? false;
    items.push(
      <button
        key="deck"
        type="button"
        className={`z deck${due || deckN === 0 ? ' slot empty' : ''}${due ? ' warn' : ''}`}
        data-zid={zid('deck')}
        data-testid={due ? 'deck-out-due' : undefined}
        style={box(R.deck)}
        {...item(zk, i++)}
      >
        <span className="sr-only">{deckName(W, deckN, due)}</span>
        <span className="vis" aria-hidden="true">
          {deckN > 0 && (
            <CardBack style={{ inset: 0, ...(theirs ? { transform: 'rotate(180deg)' } : {}) }} />
          )}
          {(deckN > 0 || due) && (
            <Count
              n={deckN}
              side={inner}
              theirs={theirs}
              tone={due || deckN <= 5 ? 'danger' : ''}
            />
          )}
        </span>
      </button>,
    );

    const last = z.trash[0];
    const def = last?.card ? b.cards.get(last.card) : undefined;
    items.push(
      <button
        key="trash"
        type="button"
        className="z trash"
        data-zid={zid('trash')}
        data-hold={last?.handle}
        style={box(R.trash)}
        aria-haspopup="dialog"
        onClick={() => b.onTrash(p)}
        {...item(zk, i)}
      >
        <span className="sr-only">{`${W} trash, ${cardsIn(z.trash.length)}${def ? `, top: ${def.name}` : ''}. Open the trash viewer`}</span>
        <span className="vis" aria-hidden="true">
          {def ? (
            <>
              {z.trash.length > 1 && z.trash[1]?.card && b.cards.get(z.trash[1].card) && (
                // (What lies under it shows while the new one is on its way.)
                <span className={`trash-under${theirs ? ' over' : ''}`}>
                  <CardFace card={b.cards.get(z.trash[1].card)!} side={p} plates={false} />
                </span>
              )}
              <span className="trash-face">
                <span className={`trash-in${theirs ? ' over' : ''}`}>
                  <CardFace card={def} side={p} plates={false} />
                </span>
              </span>
              <Count n={z.trash.length} side={inner} theirs={theirs} eye />
            </>
          ) : (
            <span className="slot empty inner">
              <span className={`mat-word${theirs ? ' over' : ''}`}>Trash</span>
            </span>
          )}
        </span>
      </button>,
    );
    return (
      <div className="zone" role="group" aria-label={`${W} Leader row`} data-zone={zk}>
        {items}
      </div>
    );
  };

  // ---------------- Hands ----------------
  const oppHand = view.zones[op].hand;
  const theirFan = fan(Math.min(oppHand.length, 12), { ...L.oppHand, y: 0 }, m.oppHand);
  const hand = view.zones[me].hand;
  // It comes up far enough to be read, and no further than the row above it needs.
  const rise = b.handUp ? Math.min(m.hand.h * 0.36, Math.max(0, m.hand.h - L.hand.h)) : 0;
  const mineFan = fan(hand.length, L.hand, m.hand);
  const veilPress = useRef('');
  const inTray =
    !!b.tray && hand.length > 0 && b.tray.cards.some((x) => hand[0]!.handle === x.handle);

  useFlights(el, view, L, pos);
  useHits(el, view, L, pos);

  const setRoot = (n: HTMLDivElement | null) => {
    setEl(n);
    if (typeof rootRef === 'function') rootRef(n);
  };

  const body = (
    <>
      {/* 1. The opponent, and their hand */}
      <div className="zone" role="group" aria-label="Opponent" data-zone="opp-id">
        <button type="button" className="oppid" style={box(L.oppId)} {...item('opp-id', 0)}>
          <span className="sr-only">{`${b.names.hotseat ? b.names.player[op] : `Opponent: ${b.names.player[op]}`}${b.oppThinking ? ', thinking' : ''}`}</span>
        </button>
        <button type="button" className="opphand" style={box(L.oppHand)} {...item('opp-id', 1)}>
          <span className="sr-only">{`${whose(op)} hand, ${cardsIn(oppHand.length)}`}</span>
          <span className="vis" aria-hidden="true">
            {theirFan.map((f, k) => (
              <CardBack
                key={k}
                className="peek"
                style={{
                  width: m.oppHand.w,
                  height: m.oppHand.h,
                  left: f.x - L.oppHand.x,
                  // Held from the other side: their feet are off the screen.
                  top: L.oppHand.h - m.oppHand.h - f.y,
                  transform: `rotate(${180 - f.turn}deg)`,
                }}
              />
            ))}
          </span>
        </button>
      </div>
      {/* 2–3. Their side */}
      {side(op, L.opp, 'opp-row')}
      {chars(op, L.opp, 'opp-chars')}
      {/* 4. (The bar is over this: MatBar.tsx.) */}
      <div
        className="zone midline"
        role="group"
        aria-label="Turn and phase"
        data-zone="mid"
        style={box(L.mid)}
      >
        {b.midline}
      </div>
      {/* 5–6. Yours */}
      {chars(me, L.me, 'my-chars')}
      {side(me, L.me, 'my-row')}
      {/* 7. Your hand */}
      <div
        className={`zone hand${b.handUp ? ' up' : ''}`}
        style={{ ['--rise' as string]: `${-rise}px` } as CSSProperties}
        role="group"
        aria-label={`${whose(me)} hand, ${cardsIn(hand.length)}`}
        data-zone="hand"
      >
        {b.handHidden !== 'none' ? (
          <button
            type="button"
            className="hand-veil"
            style={box(L.hand)}
            onClick={
              b.handHidden === 'click'
                ? b.onShowHand
                : (e) => {
                    // A tap shows it until it is hidden again; a mouse holds instead.
                    if (e.detail === 0 || veilPress.current !== 'mouse') b.onRevealSticky();
                  }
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
              {b.names.player[me]}’s hand is hidden. {b.names.player[me]}: tap here to show it.
            </span>
          </button>
        ) : inTray ? (
          <button type="button" className="z empty-zone" style={box(L.hand)} {...item('hand', 0)}>
            <span className="sr-only">Your hand is shown above.</span>
          </button>
        ) : hand.length === 0 ? (
          <button type="button" className="z empty-zone" style={box(L.hand)} {...item('hand', 0)}>
            <span className="sr-only">Your hand, empty</span>
          </button>
        ) : (
          hand.map((v, i) => {
            const f = mineFan[i]!;
            return card(
              v,
              { x: f.x, y: f.y - rise, w: m.hand.w, h: m.hand.h },
              'hand',
              me,
              'hand',
              i,
              {
                size: m.hand,
                turn: f.turn,
                // Up until its foot is on the window's edge.
                up: Math.max(0, f.y - rise + m.hand.h - (m.page.y + m.page.h) + 6),
                counter: b.counterOf(v.handle),
              },
            );
          })
        )}
      </div>
      {b.tray && (
        <MatTray
          tray={b.tray}
          L={L}
          card={(v, at, size, i) =>
            draw(v, at, 'hand', me, 'spread', i, {
              size,
              className: 'bc-spread',
              off: b.tray!.off?.has(v.handle) ?? false,
              step: b.tray!.step?.get(v.handle) ?? null,
              copies: b.tray!.copies?.get(v.handle) ?? 1,
              ...(b.tray!.off?.has(v.handle) ? { extra: ['can’t be chosen for this effect'] } : {}),
            })
          }
        />
      )}
    </>
  );
  const from = arrow ? placeOf(arrow.from) : null;
  const to = arrow ? placeOf(arrow.to) : null;
  return (
    <div
      ref={setRoot}
      className={`board playmat mat ${m.shape} ${L.density}`}
      role="application"
      aria-roledescription="game board"
      aria-label={b.label}
      data-phase={view.battle ? 'battle' : view.turn.phase}
      data-lost={
        view.result && 'winner' in view.result
          ? view.result.winner === me
            ? 'them'
            : 'me'
          : undefined
      }
      style={{
        width: L.boardW,
        height: L.H,
        ['--card-w' as string]: `${c.w}px`,
        ['--card-h' as string]: `${c.h}px`,
        ['--ts' as string]: Math.max(0.65, (c.h / 219) ** 0.75).toFixed(3),
      }}
      onClick={(e) => {
        if (!(e.target as Element).closest('button')) b.onAway();
      }}
    >
      {body}
      {from && to && !b.tray && (
        <AttackArrow
          from={from}
          to={to}
          aiming={arrow!.dashed}
          small={phone}
          w={L.boardW}
          h={L.H}
        />
      )}
      {b.overlay}
    </div>
  );
}
