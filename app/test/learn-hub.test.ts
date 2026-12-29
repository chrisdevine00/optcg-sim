/**
 * M9 WP6: Learn, its list and a lesson's text. Worked examples are the committed JSON generated from
 * explanations.md (regenerating gives the same bytes, and each equals `docExample`); every lesson id
 * the explanations name has a page; the hub's rows read well to a screen reader; Show me links exist
 * exactly where a rules demo names the lesson; and the progress and learn pages render a heading.
 */
import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { KIND_WORD } from '../src/play/review/model.ts';
import { docExample } from '../../ai/test/support/doc.ts';
import { buildExamples, LESSON_EXAMPLES, render } from '../../scripts/lesson-examples.ts';
import { EXAMPLE_LESSONS, examplesFor } from '../src/learn/examples.ts';
import Read, { demosForLesson, ruleRefs } from '../src/learn/Read.tsx';
import { drillWords, FACES, nextAct } from '../src/learn/course.ts';
import { loadFaces } from '../src/learn/faces.ts';
import LearnRoute, { after, Lessons, nextUp } from '../src/learn/LearnRoute.tsx';
import { SCENE_IDS } from '../src/lessons/ids.ts';
import { recommend } from '../src/progress/recommend.ts';
import { cardMap } from './support.ts';
import { LESSONS, lessonById, lessonOfPath, stagesOf, stageTitle } from '../src/learn/lessons.ts';
import { lessonInfo } from '../src/progress/derive.ts';
import { FLAG_WORD } from '../src/progress/ProgressRoute.tsx';
import { credit, inputOf, iso, NOW, progressOf, session } from './progress-support.ts';

const DOC = readFileSync(new URL('../../docs/design/explanations.md', import.meta.url), 'utf8');
/** What a screen reader says: aria-hidden spans are skipped. */
const text = (html: string) =>
  html
    .replace(/<span aria-hidden="true">[^<]*<\/span>/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/&#x27;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();

describe('the lessons’ cards', () => {
  it('load, every one, from their own sets', async () => {
    const faces = await loadFaces();
    for (const [code, f] of Object.entries(FACES)) expect(faces.has(f.card), code).toBe(true);
  });
});

describe('a lesson half played', () => {
  it('is what both Learn and Progress say to go on with', () => {
    const input = inputOf([]);
    input.progress.scenes = { 'L04/ties': iso(1) };
    const rec = recommend(input, NOW);
    expect(rec.lesson).toBe('L04');
    expect(rec.reason).toBe('Not enough games yet: you have started Battle basics.');
    expect(rec.others.map((o) => o.lesson)).toEqual(['L01', 'L02']);
    expect(nextUp(input, rec, null)!.lesson.code).toBe('L04');
  });
});

describe('worked examples', () => {
  it('are the committed JSON: regenerating from explanations.md gives the same bytes', async () => {
    const committed = readFileSync(new URL('../src/learn/examples.json', import.meta.url), 'utf8');
    expect(await render(DOC)).toBe(committed);
  });

  it('go to the lessons the spec names, in order', () => {
    expect(LESSON_EXAMPLES).toEqual({
      L05: ['E04', 'E05'],
      L09: ['E06', 'E07'],
      L10: ['E05', 'E19'],
      L12: ['E10', 'E11'],
      L14: ['E08', 'E09'],
      L15: ['E01', 'E20'],
    });
    expect([...EXAMPLE_LESSONS].sort()).toEqual(Object.keys(LESSON_EXAMPLES).sort());
    for (const [code, ids] of Object.entries(LESSON_EXAMPLES))
      expect(examplesFor(code).map((e) => e.id)).toEqual(ids);
  });

  it('are the doc’s own text: each equals what docExample reads', () => {
    for (const [code, ids] of Object.entries(LESSON_EXAMPLES))
      examplesFor(code).forEach((ex, i) => {
        expect(ex.explanation, `${code} ${ids[i]}`).toEqual(docExample(ids[i]!));
        expect(ex.title).not.toBe('');
        expect(ex.position.length).toBeGreaterThan(20);
      });
  });

  it('would fail the check if the doc changed (a changed claim is not the committed JSON)', async () => {
    const edited = DOC.replace("claim: 'This counter didn\\'t need playing.'", "claim: 'Edited.'");
    expect(edited).not.toBe(DOC);
    expect(buildExamples(edited).L05![0]!.explanation.claim).toBe('Edited.');
    const committed = readFileSync(new URL('../src/learn/examples.json', import.meta.url), 'utf8');
    expect(await render(edited)).not.toBe(committed);
  });

  it('every lesson an explanation points at has a lesson page (the CI check, for /learn)', () => {
    const ids = new Set([...DOC.matchAll(/lessonId: '(L\d+-[a-z0-9-]+)'/g)].map((m) => m[1]!));
    expect(ids.size).toBeGreaterThan(5);
    for (const id of ids) {
      expect(lessonById(id), id).toBeDefined();
      expect(lessonOfPath(`/learn/${id}`)?.id).toBe(id);
    }
    expect(lessonOfPath('/learn/L10')?.id).toBe('L10-counter-or-take');
    expect(lessonOfPath('/learn/L99')).toBeUndefined();
  });
});

describe('the hub', () => {
  it('lists every lesson once, in four stages, Stage 1 first', () => {
    const stages = stagesOf();
    expect(stages).toHaveLength(4);
    expect(stages.flatMap((s) => s.lessons.map((l) => l.code))).toEqual(LESSONS.map((l) => l.code));
    expect(stages[0]!.name).toMatch(/^Stage 1/);
    expect(stages[0]!.lessons[0]!.code).toBe('L01');
    expect(LESSONS).toHaveLength(27);
  });

  const listed = (input: ReturnType<typeof inputOf>) =>
    renderToStaticMarkup(
      createElement(Lessons, {
        lesson: lessonById('L10-counter-or-take')!,
        infos: new Map(LESSONS.map((l) => [l.code, lessonInfo(l.code, input)])),
        cards: new Map(),
        onPick: () => undefined,
        onBack: () => undefined,
        doneIn: () => 0,
      }),
    );
  const row = (html: string, code: string) =>
    text(new RegExp(`<label[^>]*data-lesson="${code}".*?</label>`, 's').exec(html)![0]);

  it('reads a row as "Counter or take in progress, 0 of 2 scenes", then the drill once they are played', () => {
    const input = inputOf([], { progress: progressOf([session('counter', 10, 6, iso(NOW))]) });
    const html = listed(input);
    expect(row(html, 'L10')).toBe('Counter or take in progress, 0 of 2 scenes');
    expect(html.match(/type="radio"/g)).toHaveLength(LESSONS.length);
    expect(html.match(/checked=""/g)).toHaveLength(1);
    input.progress.scenes = {};
    for (const s of SCENE_IDS.L10!) input.progress.scenes[`L10/${s.id}`] = iso(NOW);
    expect(drillWords(lessonInfo('L10', input))).toBe('Counter or take it: best 6 of 10');
    expect(row(listed(input), 'L10')).toContain('best 6 of 10');
  });

  it('says how each kind of lesson is practised', () => {
    const input = inputOf([], { credit: credit(NOW) });
    expect(drillWords(lessonInfo('L18', input))).toBe('0 of 2 scenes');
    expect(drillWords(lessonInfo('L13', input))).toBe('To read');
    expect(drillWords(lessonInfo('L01', input))).toBe('Guided tutorial');
    expect(drillWords(lessonInfo('L08', input))).toBe('Games against Rookie');
    expect(drillWords(lessonInfo('L12', input))).toBe('Mulligan trainer');
  });

  it('gives every lesson two pictures, a question, what to keep from it and one thing to do next', () => {
    const cards = cardMap();
    const input = inputOf([]);
    for (const l of LESSONS) {
      expect(cards.has(FACES[l.code]!.card), l.code).toBe(true);
      const f = FACES[l.code]!;
      if (f.right !== 'back' && f.right !== 'don') expect(cards.has(f.right), l.code).toBe(true);
      expect(f.ask.length, l.code).toBeLessThanOrEqual(32);
      expect(f.ask.endsWith('?'), l.code).toBe(true);
      expect(f.take.length, l.code).toBeLessThanOrEqual(45);
    }
    expect(new Set(Object.values(FACES).map((f) => f.card)).size).toBe(LESSONS.length);
    const act = (code: string) =>
      nextAct(
        LESSONS.find((l) => l.code === code)!,
        lessonInfo(code, input),
      ).to;
    expect(act('L01')).toBe('/tutorial');
    expect(act('L10')).toBe('/learn/L10-counter-or-take/play');
    expect(act('L12')).toBe('/drills/mulligan');
    expect(act('L08')).toBe('/play?opp=rookie');
    expect(act('L13')).toBe('/learn/L13-turn-order');
  });

  it('continues the tutorial, then a lesson left open, then the course', () => {
    const input = inputOf([], { credit: credit(NOW) });
    const up = (step: number | null) => nextUp(input, recommend(input, NOW), step);
    expect(up(3)).toMatchObject({ lesson: { code: 'L01' }, fromGames: false });
    expect(up(null)!.lesson.code).toBe('L25');
    input.progress.scenes = { [`L11/${SCENE_IDS.L11![0]!.id}`]: iso(NOW) };
    const l11 = up(null)!.lesson;
    expect(l11.code).toBe('L11');
    expect(nextAct(l11, lessonInfo('L11', input))).toMatchObject({
      label: 'Keep playing',
      to: '/learn/L11-life-as-resource/play',
    });
  });

  it('goes from a lesson to its drill, then the next one open, then one skipped before it, then nothing', () => {
    const by = (code: string) => LESSONS.find((l) => l.code === code)!;
    const input = inputOf([]);
    const l10 = by('L10');
    expect(after(l10, lessonInfo('L10', input), LESSONS)).toEqual({ drill: true });
    const l04 = by('L04');
    const info = lessonInfo('L04', input);
    expect(after(l04, info, LESSONS)).toEqual({ lesson: by('L05') });
    expect(after(l04, info, [by('L02'), l04])).toEqual({ lesson: by('L02') });
    expect(after(l04, info, [l04])).toBeNull();
  });

  it('names a stage without its number', () => {
    expect(stagesOf().map((s) => stageTitle(s.name))).toEqual([
      'First game',
      'Core strategy',
      'Seeing the whole turn',
      'Competitive-ready',
    ]);
  });
});

describe('Show me and rules links', () => {
  it('has a Show me demo for L01 to L07 and L25 to L27 and for no strategy lesson', () => {
    const rules = ['L01', 'L02', 'L03', 'L04', 'L05', 'L06', 'L07', 'L25', 'L26', 'L27'];
    for (const l of LESSONS) {
      const has = demosForLesson(l).length > 0;
      expect(has, l.code).toBe(rules.includes(l.code));
    }
  });

  it('reads the rule numbers a lesson cites', () => {
    expect(ruleRefs('CR 3-1-1, 3-1-2, 5-2-1-1 to 5-2-1-8')).toEqual({
      cr: ['3-1-1', '3-1-2', '5-2-1-1', '5-2-1-8'],
      rulings: [],
      items: [],
    });
    expect(ruleRefs('CR 4-9-2 (rules-digest item 34); RL-33, RL-43')).toEqual({
      cr: ['4-9-2'],
      rulings: ['RL-33', 'RL-43'],
      items: ['item/34'],
    });
    expect(ruleRefs('CR 10-1 (all); rules-digest items 131–133').items).toEqual([
      'item/131',
      'item/132',
      'item/133',
    ]);
    expect(ruleRefs('')).toEqual({ cr: [], rulings: [], items: [] });
  });
});

describe('the pages', () => {
  it('render their heading first so focus can move to it', async () => {
    for (const [mod, path] of [
      [await import('../src/learn/LearnRoute.tsx'), '/learn'],
      [await import('../src/progress/ProgressRoute.tsx'), '/progress'],
    ] as const) {
      const html = renderToStaticMarkup(createElement(mod.default, { path }));
      expect(html).toMatch(/<h1 id="page-title"( class="sr-only")? tabindex="-1">[^<]+<\/h1>/);
      expect(html).toContain(`data-path="${path}"`);
    }
    const page = (path: string) => renderToStaticMarkup(createElement(LearnRoute, { path }));
    expect(page('/learn/L10-counter-or-take')).toContain(
      '>Lesson 13, Counter or take. Is this hit worth a card?</h1>',
    );
    expect(page('/learn/nope')).toContain('Lesson not found');
  });

  it('what there is to read has the scenes first, "Got it" only where there is nothing to play, and Show me for a rules lesson', () => {
    const input = inputOf([]);
    const read = (code: string) =>
      renderToStaticMarkup(
        createElement(Read, {
          lesson: LESSONS.find((l) => l.code === code)!,
          info: lessonInfo(code, input),
          played: {},
          onRead: () => undefined,
        }),
      );
    expect(read('L13')).toContain('Got it');
    const hand = read('L18');
    expect(hand).not.toContain('Got it');
    expect(hand.indexOf('/learn/L18-hand-management/play')).toBeLessThan(hand.indexOf('The idea'));
    expect(hand).not.toMatch(/<p>[^<]*\[SH-/);
    expect(hand).not.toContain('Show me');
    expect(read('L10')).toContain('Worked examples');
    expect(read('L10')).toContain('/drills/counter');
    expect(read('L05')).toContain('Show me');
  });

  it('names flag kinds as the review does', () => {
    expect(FLAG_WORD).toEqual(KIND_WORD);
  });
});
