/**
 * Opening one sealed pack (slice 17; made 3D in follow-up slices G1 and G2, owner 2026-12-14).
 *
 * The pack is a Blender render (pack-skin.ts): it leans toward the pointer, and is opened the way a
 * One Piece pack is, by pulling the strip down its right side from the notch. While the strip comes
 * away every card image of the pack loads, so each card is ready when it is turned. The cards come
 * out as a face-down stack; the top one turns over, and it is thrown aside (dragged, or with Next
 * card) to turn the next, the way the owner's Laws of UX deck moves. Previous card brings the last
 * one back in from the left.
 *
 * All the movement is for Effects on Full with motion not reduced: otherwise the pack is shown open
 * and each card is simply there, face up. The buttons and arrow keys do everything a drag does.
 */
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { gsap } from 'gsap';
import type { Card } from '@optcg/cards';
import { CardFace, imageCandidates } from '../art/index.ts';
import { useCardBacks, DEFAULT_BACKS } from '../art/cardBacks.ts';
import { fxOn } from '../art/effects.ts';
import { FRAME, PACK_BOX, packSheet, packSkin, TEAR_FRAMES } from './pack-skin.ts';
import './pack-opening.css';

/** How long the tear is watched before the first card is shown. */
export const RIP_MS = 1100;

const RARITY: Record<string, string> = {
  C: 'Common',
  UC: 'Uncommon',
  R: 'Rare',
  SR: 'Super Rare',
  SEC: 'Secret Rare',
  L: 'Leader',
};
export const rarityWord = (code: string): string => RARITY[code] ?? code;
/** Rare or better: the cards a pack is opened for. */
const isHit = (c: Card | undefined): boolean => !!c && c.rarity !== 'C' && c.rarity !== 'UC';

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/**
 * The pack: one frame of the Blender sheet, cropped to the pack. `torn` shows the opened pack;
 * `tearing` plays the tear once (CSS steps, so it can be skipped or never played).
 */
export function PackWrap({
  set,
  n,
  torn,
  tearing,
}: {
  set: string;
  n: number;
  torn?: boolean;
  tearing?: boolean;
}) {
  const skin = packSkin();
  return (
    <span
      className={`pk-wrap${torn ? ' torn' : ''}${tearing ? ' tearing' : ''}`}
      data-skin={skin}
      aria-hidden="true"
      style={
        {
          '--pk-sheet': `url(${packSheet(skin)})`,
          '--pk-frames': TEAR_FRAMES,
          '--pk-fw': FRAME.w / PACK_BOX.w,
          '--pk-fh': FRAME.h / PACK_BOX.h,
          '--pk-fx': PACK_BOX.x / PACK_BOX.w,
          '--pk-fy': PACK_BOX.y / PACK_BOX.h,
        } as CSSProperties
      }
    >
      <span className="pk-sprite" />
      <span className="pk-glare" />
      {/* Our own pack carries no print: the set and the pack's number are written on it. */}
      {skin === 'plain' && (
        <span className="pk-body">
          <span className="pk-set">{set}</span>
          <span className="pk-n">Pack {n}</span>
        </span>
      )}
    </span>
  );
}

/** A pack in hand leans toward the pointer, and the light on it follows. */
function useLean(on: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !on || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const rx = gsap.quickTo(el, '--pk-rx', { duration: 0.45, ease: 'power2.out' });
    const ry = gsap.quickTo(el, '--pk-ry', { duration: 0.45, ease: 'power2.out' });
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      ry(clamp(x * 28, -14, 14));
      rx(clamp(-y * 24, -12, 12));
    };
    const leave = () => {
      rx(0);
      ry(0);
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
    };
  }, [on]);
  return ref;
}

/** Every card image of the pack, fetched now, so a card is ready when it is turned. */
function usePreload(pack: readonly string[], cards: ReadonlyMap<string, Card>) {
  useEffect(() => {
    const kept: HTMLImageElement[] = [];
    for (const id of pack) {
      const url = imageCandidates(cards.get(id)?.artworks[0])[0];
      if (!url) continue;
      const img = new Image();
      img.decoding = 'async';
      img.src = url;
      kept.push(img);
    }
    return () => {
      kept.length = 0;
    };
  }, [pack, cards]);
}

/** How a card left the top of the pile: thrown that way, as hard as that. */
interface Throw {
  id: string;
  key: number;
  x: number;
  y: number;
  rotation: number;
  dx: number;
  dy: number;
  pace: number;
}

export function PackOpening({
  n,
  total,
  set,
  pack,
  cards,
  onInspect,
  onNextPack,
  onShowPack,
  onSkip,
}: {
  /** Which pack, from 1. */
  n: number;
  total: number;
  set: string;
  pack: readonly string[];
  cards: ReadonlyMap<string, Card>;
  onInspect: (id: string, from: HTMLElement) => void;
  /** After the last card: open the next pack, or go on to the builder after the last pack. */
  onNextPack: () => void;
  /** Leave the cards for the pack laid out whole. */
  onShowPack: () => void;
  /** Open every pack that is left and go to the full pool. */
  onSkip: () => void;
}) {
  const [motion] = useState(fxOn);
  const [phase, setPhase] = useState<'rip' | 'cards'>(() => (motion ? 'rip' : 'cards'));
  const [at, setAt] = useState(0);
  const [dir, setDir] = useState<'fwd' | 'back'>('fwd');
  const [gone, setGone] = useState<Throw | null>(null);
  const main = useRef<HTMLButtonElement>(null);
  const top = useRef<HTMLButtonElement>(null);
  const flip = useRef<HTMLSpanElement>(null);
  const pile = useRef<HTMLDivElement>(null);
  const goneRef = useRef<HTMLSpanElement>(null);
  const throws = useRef(0);
  const lean = useLean(motion && phase === 'rip');
  const backs = useCardBacks();
  const back = backs.card ?? DEFAULT_BACKS.card;
  usePreload(pack, cards);

  useEffect(() => {
    if (phase !== 'rip') return;
    const t = window.setTimeout(() => setPhase('cards'), RIP_MS);
    return () => window.clearTimeout(t);
  }, [phase]);
  // The main button keeps the focus through the tear and into the cards.
  useEffect(() => {
    main.current?.focus({ preventScroll: true });
    main.current?.scrollIntoView?.({ block: 'nearest' });
  }, [phase]);

  const last = at >= pack.length - 1;
  /** To the next or the previous card. A throw says where the card in hand went. */
  const go = (d: 1 | -1, thrown?: { dx: number; dy: number; pace: number }) => {
    const next = at + d;
    if (next < 0 || next >= pack.length) return;
    if (d === 1 && motion && top.current) {
      const c = top.current;
      setGone({
        id: pack[at]!,
        key: ++throws.current,
        x: Number(gsap.getProperty(c, 'x')),
        y: Number(gsap.getProperty(c, 'y')),
        rotation: Number(gsap.getProperty(c, 'rotation')),
        dx: thrown?.dx ?? 1,
        dy: thrown?.dy ?? -0.12,
        pace: thrown?.pace ?? 0,
      });
    }
    setDir(d === 1 ? 'fwd' : 'back');
    setAt(next);
  };
  const onKey = (ev: KeyboardEvent) => {
    if (phase !== 'cards' || ev.altKey || ev.ctrlKey || ev.metaKey) return;
    if (ev.key === 'ArrowRight') go(1);
    else if (ev.key === 'ArrowLeft') go(-1);
    else return;
    ev.preventDefault();
  };

  // The card in hand arrives: out of the pack and turned over (the first), turned over off the top
  // of the pile (going forward), or back in from the left (going back).
  useLayoutEffect(() => {
    if (phase !== 'cards' || !motion) return;
    const c = top.current;
    const f = flip.current;
    if (!c || !f) return;
    const w = c.offsetWidth;
    gsap.killTweensOf([c, f]);
    if (dir === 'back') {
      gsap.set(f, { rotationY: 180 });
      gsap.fromTo(
        c,
        { x: -w * 1.15, y: -w * 0.1, rotation: -14, scale: 1, autoAlpha: 0 },
        { x: 0, y: 0, rotation: 0, scale: 1, autoAlpha: 1, duration: 0.55, ease: 'power3.out' },
      );
      return;
    }
    const tl = gsap.timeline();
    if (at === 0 && pile.current) {
      // The stack slides out of the opened side of the pack.
      tl.fromTo(
        pile.current,
        { x: -w * 0.9, rotation: -5, autoAlpha: 0 },
        { x: 0, rotation: 0, autoAlpha: 1, duration: 0.6, ease: 'power3.out' },
      );
    }
    tl.fromTo(c, { y: 4.5, scale: 0.988 }, { y: 0, scale: 1, duration: 0.3, ease: 'power3.out' });
    tl.fromTo(f, { rotationY: 0 }, { rotationY: 180, duration: 0.75, ease: 'back.out(1.3)' }, '<');
    tl.fromTo(
      c,
      { scale: 1 },
      { scale: 1.06, duration: 0.25, yoyo: true, repeat: 1, ease: 'sine.inOut' },
      '<',
    );
    return () => {
      tl.kill();
    };
  }, [at, dir, phase, motion]);

  // The card that was in hand flies off the way it was thrown, and is gone.
  useLayoutEffect(() => {
    const g = goneRef.current;
    if (!gone || !g) return;
    const w = g.offsetWidth;
    const len = Math.hypot(gone.dx, gone.dy) || 1;
    const travel = clamp(gone.pace * 0.3, w * 1.1, w * 2.4);
    const tl = gsap
      .timeline({ onComplete: () => setGone((v) => (v?.key === gone.key ? null : v)) })
      .fromTo(
        g,
        { x: gone.x, y: gone.y, rotation: gone.rotation },
        {
          x: gone.x + (gone.dx / len) * travel,
          y: gone.y + (gone.dy / len) * travel,
          rotation: gone.rotation + (gone.dx / len) * 22,
          duration: 0.55,
          ease: 'power2.out',
        },
      )
      .to(g, { autoAlpha: 0, duration: 0.28, ease: 'power1.in' }, 0.2);
    return () => {
      tl.kill();
    };
  }, [gone]);

  // Dragging the card in hand: it follows the pointer and leans into the pull; let go fast or far
  // and it is thrown, otherwise it springs back onto the pile.
  const drag = useRef<{
    sx: number;
    sy: number;
    w: number;
    swing: number;
    moved: boolean;
    trail: { t: number; x: number; y: number }[];
  } | null>(null);
  const swallow = useRef(false);
  const speed = (trail: { t: number; x: number; y: number }[]) => {
    const lastP = trail[trail.length - 1];
    // The last tenth of a second of the drag, so a pause before letting go is not a throw.
    const first = trail.find((p) => lastP && lastP.t - p.t < 100);
    if (!first || !lastP || lastP.t === first.t) return { x: 0, y: 0 };
    const dt = (lastP.t - first.t) / 1000;
    return { x: (lastP.x - first.x) / dt, y: (lastP.y - first.y) / dt };
  };
  const onDown = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (!motion || e.button !== 0) return;
    const r = e.currentTarget.getBoundingClientRect();
    drag.current = {
      sx: e.clientX,
      sy: e.clientY,
      w: r.width,
      // Held by its top half it swings one way, by its bottom half the other, as a real card does.
      swing: e.clientY - r.top < r.height / 2 ? 1 : -1,
      moved: false,
      trail: [{ t: e.timeStamp, x: e.clientX, y: e.clientY }],
    };
  };
  const onMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    const c = top.current;
    if (!d || !c) return;
    const dx = e.clientX - d.sx;
    const dy = e.clientY - d.sy;
    if (!d.moved) {
      if (Math.hypot(dx, dy) < 6) return;
      d.moved = true;
      gsap.killTweensOf(c);
      c.setPointerCapture(e.pointerId);
      c.classList.add('held');
    }
    d.trail.push({ t: e.timeStamp, x: e.clientX, y: e.clientY });
    if (d.trail.length > 12) d.trail.shift();
    const v = speed(d.trail);
    gsap.set(c, { x: dx, y: dy, rotation: (dx / d.w) * 16 * d.swing, scale: 1.03 });
    if (flip.current)
      gsap.to(flip.current, {
        rotationX: clamp(v.y / 70, -14, 14),
        rotationY: 180 + clamp(v.x / 70, -14, 14),
        duration: 0.3,
        ease: 'power2.out',
        overwrite: 'auto',
      });
  };
  const onUp = (e: ReactPointerEvent<HTMLButtonElement>, cancelled = false) => {
    const d = drag.current;
    const c = top.current;
    drag.current = null;
    if (!d || !d.moved || !c) return;
    c.classList.remove('held');
    swallow.current = true;
    window.setTimeout(() => (swallow.current = false), 0);
    const dx = e.clientX - d.sx;
    const dy = e.clientY - d.sy;
    const v = speed(d.trail);
    const fast = Math.hypot(v.x, v.y) > 650 && Math.hypot(dx, dy) > 24;
    const far = Math.hypot(dx, dy) > d.w * 0.42;
    if (flip.current)
      gsap.to(flip.current, { rotationX: 0, rotationY: 180, duration: 0.6, ease: 'power2.out' });
    if (!cancelled && !last && (fast || far)) {
      const to = fast ? v : { x: dx, y: dy };
      go(1, { dx: to.x, dy: to.y, pace: Math.hypot(v.x, v.y) });
    } else {
      gsap.to(c, {
        x: 0,
        y: 0,
        rotation: 0,
        scale: 1,
        duration: 0.8,
        ease: 'elastic.out(1, 0.6)',
        overwrite: true,
      });
    }
  };

  const id = pack[at] ?? '';
  const card = cards.get(id);
  const left = pack.length - 1 - at;
  const goneCard = gone ? cards.get(gone.id) : undefined;

  if (phase === 'rip')
    return (
      <div className="pk" data-phase="rip" data-testid="pack-opening">
        <div className="pk-stage" ref={lean} onClick={() => setPhase('cards')}>
          <PackWrap set={set} n={n} tearing={motion} />
        </div>
        <p className="pk-controls">
          <button
            ref={main}
            type="button"
            className="btn primary"
            onClick={() => setPhase('cards')}
          >
            Show the cards
          </button>{' '}
          <button type="button" className="btn" onClick={onSkip}>
            Skip to the full pool
          </button>
        </p>
      </div>
    );

  return (
    // The arrow keys turn the cards from anywhere inside; every action is also a button.
    <div className="pk" data-phase="cards" data-testid="pack-opening" onKeyDown={onKey}>
      <div className="pk-stage">
        <PackWrap set={set} n={n} torn />
        <div className="pk-pile" ref={pile}>
          {/* The cards still in the pack, face down under the one in hand. */}
          {Array.from({ length: Math.min(left, 6) }, (_, i) => (
            <span
              key={`under-${i}`}
              className="pk-under"
              aria-hidden="true"
              style={{ '--d': Math.min(left, 6) - i } as CSSProperties}
            >
              <img src={back} alt="" />
            </span>
          ))}
          {gone && (
            <span ref={goneRef} key={`gone-${gone.key}`} className="pk-gone" aria-hidden="true">
              {goneCard ? <CardFace card={goneCard} /> : <span className="sealed-unknown" />}
            </span>
          )}
          <button
            ref={top}
            key={`card-${at}`}
            type="button"
            className="pk-card"
            data-dir={dir}
            data-first={at === 0 && dir === 'fwd' ? '' : undefined}
            data-hit={isHit(card) ? '' : undefined}
            data-left={Math.min(left, 3)}
            data-card={id}
            disabled={!card}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={(e) => onUp(e)}
            onPointerCancel={(e) => onUp(e, true)}
            onClick={(ev) => {
              if (swallow.current) return;
              onInspect(id, ev.currentTarget);
            }}
          >
            <span className="pk-flip" ref={flip}>
              <span className="pk-front">
                {card ? <CardFace card={card} /> : <span className="sealed-unknown" />}
              </span>
              <span className="pk-back" aria-hidden="true">
                <img src={back} alt="" />
              </span>
            </span>
            <span className="sr-only">Read {card?.name ?? id}</span>
          </button>
        </div>
        <div className="pk-side">
          <p className="pk-count" data-testid="pack-count">
            Card {at + 1} of {pack.length}
          </p>
          <p className="pk-name" aria-live="polite" data-testid="pack-card">
            <b>{card?.name ?? id}</b>
            {card && (
              <span className={`pk-rarity${isHit(card) ? ' hit' : ''}`}>
                {rarityWord(card.rarity)}
              </span>
            )}
          </p>
          <p className="pk-controls">
            <button type="button" className="btn" disabled={at === 0} onClick={() => go(-1)}>
              <kbd aria-hidden="true">←</kbd> Previous card
            </button>
            <button
              ref={main}
              type="button"
              className="btn primary"
              onClick={last ? onNextPack : () => go(1)}
            >
              {!last ? (
                <>
                  Next card <kbd aria-hidden="true">→</kbd>
                </>
              ) : n < total ? (
                `Open pack ${n + 1}`
              ) : (
                'Build your deck'
              )}
            </button>
          </p>
          <p className="pk-controls pk-leave">
            <button type="button" className="linkbtn" onClick={onShowPack}>
              See the whole pack
            </button>
            {n < total && (
              <button type="button" className="linkbtn" onClick={onSkip}>
                Skip to the full pool
              </button>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
