/**
 * M10 WP0: Lighthouse on the six routes of scripts/perf-routes.ts, with a fixed simulated throttle
 * (RTT 40 ms, 10 Mbps, CPU 4x slowdown), N cold runs per route, the median per metric and the
 * min and max.
 *
 *   npm run build && npm run perf:lighthouse -- [--runs 3] [--routes home,play] [--assert]
 *                                               [--release] [--mobile] [--traces]
 *                                               [--out test-results]
 *
 * With `PERF_CALIBRATE` set (the hosted perf job sets it) "CPU 4x" means the reference machine
 * slowed four times, as it does for the frame specs: the host's speed is timed first with the same
 * in-page workload (`cpuBenchMs`), and the multiplier Lighthouse applies is `calibratedRate(4, host)`.
 * The benchmark and the rate applied are printed and written beside the scores. Unset (the
 * reference machine), the multiplier is 4.
 *
 * It builds nothing: it expects `app/dist`. It serves that with scripts/serve-dist.ts and drives
 * Playwright's Chromium (found through `chromium.executablePath()`, launched by chrome-launcher).
 * Writes `lighthouse.json` and `.md` to `--out` (`test-results` unless given; the perf workflow
 * gives `lighthouse-results`, because Playwright empties `test-results/`) whatever the verdict, and
 * beside them `lighthouse-diagnostics.json`: for each route's median run, what the main thread
 * spent its time on (by kind of work, by script, and every long task), so a missed bound can be
 * read from the artifact. `--traces` also saves that run's Chromium trace
 * (`lighthouse-trace-<route>.json.gz`). Asserts only with `--assert` (the perf workflow passes
 * it): performance median >= 85 and accessibility median >= 90
 * per route, which is the 1.5-times-bound form of the requirement of 90 (docs/runbooks/testing.md
 * "Time and statistics"). `--release` is 5 runs asserted at the requirement, 90. `--mobile` records
 * Lighthouse's default mobile profile once per route for information and never asserts it.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { chromium } from '@playwright/test';
import { launch } from 'chrome-launcher';
import lighthouse from 'lighthouse';
import { cpuBenchMs } from '../app/e2e/support/perf.ts';
import { calibratedRate, REFERENCE_BENCH_MS } from '../app/e2e/support/perf-stats.ts';
import { PERF_ROUTES } from './perf-routes.ts';
import { BASE, serveDist } from './serve-dist.ts';

export const THROTTLE = { rttMs: 40, throughputKbps: 10240, cpuSlowdownMultiplier: 4 } as const;
export const REQUIREMENT = 90;
export const BOUND = { performance: 85, accessibility: 90 } as const;

export interface Run {
  performance: number;
  accessibility: number;
  bestPractices: number;
  lcp: number;
  fcp: number;
  tbt: number;
  cls: number;
  bytes: number;
}
export type Metric = keyof Run;
export const METRICS: Metric[] = [
  'performance',
  'accessibility',
  'bestPractices',
  'lcp',
  'fcp',
  'tbt',
  'cls',
  'bytes',
];

/** The median (the middle of the sorted values; the mean of the two middle ones for an even count). */
export function median(xs: number[]): number {
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length === 0 ? NaN : s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
}

export function summarise(runs: Run[]): { median: Run; min: Run; max: Run } {
  const pick = (f: (xs: number[]) => number) =>
    Object.fromEntries(METRICS.map((k) => [k, f(runs.map((r) => r[k]))])) as unknown as Run;
  return {
    median: pick(median),
    min: pick((x) => Math.min(...x)),
    max: pick((x) => Math.max(...x)),
  };
}

/** How the CPU multiplier was scaled to this host (PERF_CALIBRATE); the benchmarks are ms. */
export interface Calibration {
  hostBenchMs: number;
  referenceBenchMs: number;
  nominalRate: number;
  appliedRate: number;
}

/** The throttle's CPU part in words: the rate applied, and the benchmark it came from. */
export function cpuLine(nominal: number, c: Calibration | null): string {
  if (!c)
    return `CPU ${nominal}x (not calibrated: the multiplier is applied to this host as it is)`;
  return `CPU ${c.nominalRate}x of the reference machine (this host's benchmark ${c.hostBenchMs.toFixed(1)} ms against the reference's ${c.referenceBenchMs} ms, so the rate applied is ${c.appliedRate}x)`;
}

interface Args {
  runs: number;
  routes: string[] | null;
  assert: boolean;
  release: boolean;
  mobile: boolean;
  traces: boolean;
  out: string;
}

function parseArgs(argv: string[]): Args {
  const a: Args = {
    runs: 3,
    routes: null,
    assert: false,
    release: false,
    mobile: false,
    traces: false,
    out: 'test-results',
  };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i]!;
    if (k === '--runs') a.runs = Number(argv[++i]);
    else if (k === '--routes') a.routes = argv[++i]!.split(',');
    else if (k === '--out') a.out = argv[++i]!;
    else if (k === '--assert') a.assert = true;
    else if (k === '--release') {
      a.release = true;
      a.assert = true;
      a.runs = Math.max(a.runs, 5);
    } else if (k === '--mobile') a.mobile = true;
    else if (k === '--traces') a.traces = true;
    else if (k !== '--') throw new Error(`Unknown argument ${k}`);
  }
  if (!Number.isInteger(a.runs) || a.runs < 1) throw new Error('--runs needs a positive integer');
  return a;
}

type Lhr = {
  lighthouseVersion: string;
  environment: { hostUserAgent: string; benchmarkIndex: number };
  categories: Record<string, { score: number | null }>;
  audits: Record<
    string,
    {
      numericValue?: number;
      details?: { items?: Record<string, unknown>[]; debugData?: Record<string, unknown> };
    }
  >;
};

/** What explains one run's blocking time: all times are ms as Lighthouse reports them (simulated). */
export interface Diagnosis {
  /** Lighthouse's own measure of the host's speed (higher is faster), taken before the load. */
  benchmarkIndex: number;
  performance: number;
  tbt: number;
  /** Main-thread time by kind of work, largest first (`mainthread-work-breakdown`). */
  mainThread: { group: string; ms: number }[];
  /** Main-thread time by script (`bootup-time`). */
  bootup: { url: string; total: number; scripting: number; scriptParseCompile: number }[];
  /** Every task over 50 ms with its split by kind of work (`long-tasks`), in start order. */
  longTasks: Record<string, unknown>[];
  /** Counts of tasks and requests (`diagnostics`). */
  totals: Record<string, unknown>;
}

/** The index of the median run: the middle one by performance, ties broken by blocking time. */
export function medianIndex(runs: readonly Run[]): number {
  const order = runs
    .map((r, i) => ({ r, i }))
    .sort((a, b) => a.r.performance - b.r.performance || b.r.tbt - a.r.tbt);
  return order[(order.length - 1) >> 1]?.i ?? 0;
}

export function diagnose(lhr: Lhr): Diagnosis {
  const items = (id: string) => lhr.audits[id]?.details?.items ?? [];
  const n = (x: unknown) => (typeof x === 'number' ? Math.round(x * 10) / 10 : NaN);
  const long = lhr.audits['long-tasks']?.details?.debugData as
    { urls?: string[]; tasks?: ({ urlIndex: number } & Record<string, unknown>)[] } | undefined;
  return {
    benchmarkIndex: lhr.environment.benchmarkIndex,
    performance: Math.round((lhr.categories.performance?.score ?? 0) * 100),
    tbt: Math.round(lhr.audits['total-blocking-time']?.numericValue ?? NaN),
    mainThread: items('mainthread-work-breakdown').map((i) => ({
      group: String(i.group),
      ms: n(i.duration),
    })),
    bootup: items('bootup-time').map((i) => ({
      url: String(i.url),
      total: n(i.total),
      scripting: n(i.scripting),
      scriptParseCompile: n(i.scriptParseCompile),
    })),
    longTasks: (long?.tasks ?? []).map(({ urlIndex, ...t }) => ({
      url: long?.urls?.[urlIndex] ?? '',
      ...t,
    })),
    totals: items('diagnostics')[0] ?? {},
  };
}

function toRun(lhr: Lhr): Run {
  const score = (id: string) => Math.round((lhr.categories[id]?.score ?? 0) * 100);
  const num = (id: string) => lhr.audits[id]?.numericValue ?? NaN;
  return {
    performance: score('performance'),
    accessibility: score('accessibility'),
    bestPractices: score('best-practices'),
    lcp: Math.round(num('largest-contentful-paint')),
    fcp: Math.round(num('first-contentful-paint')),
    tbt: Math.round(num('total-blocking-time')),
    cls: Math.round(num('cumulative-layout-shift') * 1000) / 1000,
    bytes: Math.round(num('total-byte-weight')),
  };
}

const fmt = (r: Run) =>
  `${r.performance} | ${r.accessibility} | ${r.bestPractices} | ${r.lcp} | ${r.fcp} | ${r.tbt} | ${r.cls} | ${(r.bytes / 1024).toFixed(0)}`;

/**
 * Times this host as the frame specs do (perf-frames.spec.ts): the same workload, in a page of a
 * browser Playwright launched, so the figure is comparable with REFERENCE_BENCH_MS and with the
 * `hostBenchMs` in every `frames-*.json`. (Timed in a second tab of Lighthouse's own browser it
 * read twice as slow on the reference machine, 31.8 ms against 15.5; the likely reason is that a
 * tab that is not in front is given less processor.)
 */
async function calibrate(): Promise<Calibration> {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.goto('about:blank');
    const hostBenchMs = await cpuBenchMs(page);
    return {
      hostBenchMs,
      referenceBenchMs: REFERENCE_BENCH_MS,
      nominalRate: THROTTLE.cpuSlowdownMultiplier,
      appliedRate: calibratedRate(THROTTLE.cpuSlowdownMultiplier, hostBenchMs),
    };
  } finally {
    await browser.close();
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const routes = PERF_ROUTES.filter((r) => !args.routes || args.routes.includes(r.name));
  if (routes.length === 0) throw new Error('No route matches --routes');
  const { server, port } = await serveDist({ spa: true });
  // Before Lighthouse's browser starts, so the two never compete for the processor.
  const calibration = process.env.PERF_CALIBRATE ? await calibrate() : null;
  const chromePath = chromium.executablePath();
  const chrome = await launch({
    chromePath,
    chromeFlags: ['--headless=new', '--no-sandbox', '--disable-gpu', '--no-first-run'],
  });
  let chromeVersion = '';
  const cpuRate = calibration?.appliedRate ?? THROTTLE.cpuSlowdownMultiplier;
  const out: {
    lighthouse: string;
    throttle: Omit<typeof THROTTLE, 'cpuSlowdownMultiplier'> & {
      cpuSlowdownMultiplier: number;
      formFactor: string;
      screen: string;
    };
    calibration: Calibration | null;
    chrome: string;
    runsPerRoute: number;
    routes: { name: string; path: string; runs: Run[]; median: Run; min: Run; max: Run }[];
    mobile?: { name: string; run: Run }[];
  } = {
    lighthouse: '',
    throttle: {
      ...THROTTLE,
      cpuSlowdownMultiplier: cpuRate,
      formFactor: 'desktop',
      screen: '1350x940',
    },
    calibration,
    chrome: '',
    runsPerRoute: args.runs,
    routes: [],
  };
  const diagnostics: ({
    name: string;
    medianRun: number;
    benchmarkIndexes: number[];
  } & Diagnosis)[] = [];
  try {
    const audit = async (path: string, desktop: boolean): Promise<{ lhr: Lhr; trace: unknown }> => {
      const url = `http://127.0.0.1:${port}${BASE}${path}`;
      const flags = {
        port: chrome.port,
        logLevel: 'error' as const,
        output: 'json' as const,
        onlyCategories: ['performance', 'accessibility', 'best-practices'],
        ...(desktop
          ? {
              formFactor: 'desktop' as const,
              screenEmulation: {
                mobile: false,
                width: 1350,
                height: 940,
                deviceScaleFactor: 1,
                disabled: false,
              },
              throttlingMethod: 'simulate' as const,
              throttling: {
                ...THROTTLE,
                cpuSlowdownMultiplier: cpuRate,
                requestLatencyMs: 0,
                downloadThroughputKbps: 0,
                uploadThroughputKbps: 0,
              },
            }
          : {}),
      };
      const res = await lighthouse(url, flags);
      if (!res) throw new Error(`Lighthouse returned nothing for ${url}`);
      const lhr = res.lhr as unknown as Lhr & { runtimeError?: { code: string; message: string } };
      if (lhr.runtimeError)
        throw new Error(`${url}: ${lhr.runtimeError.code} ${lhr.runtimeError.message}`);
      out.lighthouse = lhr.lighthouseVersion;
      chromeVersion = lhr.environment.hostUserAgent;
      return { lhr, trace: (res.artifacts as { Trace?: unknown }).Trace };
    };
    mkdirSync(args.out, { recursive: true });
    for (const route of routes) {
      const runs: Run[] = [];
      const kept: { diagnosis: Diagnosis; trace: unknown }[] = [];
      for (let i = 0; i < args.runs; i++) {
        const { lhr, trace } = await audit(route.path, true);
        runs.push(toRun(lhr));
        kept.push({ diagnosis: diagnose(lhr), trace: args.traces ? trace : undefined });
        console.log(
          `${route.name} run ${i + 1}/${args.runs}: ${fmt(runs[i]!)} (benchmark index ${lhr.environment.benchmarkIndex})`,
        );
      }
      out.routes.push({ name: route.name, path: route.path, runs, ...summarise(runs) });
      const mid = medianIndex(runs);
      diagnostics.push({
        name: route.name,
        medianRun: mid + 1,
        benchmarkIndexes: kept.map((k) => k.diagnosis.benchmarkIndex),
        ...kept[mid]!.diagnosis,
      });
      if (kept[mid]!.trace)
        writeFileSync(
          join(args.out, `lighthouse-trace-${route.name}.json.gz`),
          gzipSync(JSON.stringify(kept[mid]!.trace)),
        );
    }
    if (args.mobile) {
      out.mobile = [];
      for (const route of routes) {
        out.mobile.push({ name: route.name, run: toRun((await audit(route.path, false)).lhr) });
      }
    }
  } finally {
    await chrome.kill();
    server.close();
  }
  out.chrome = chromeVersion;

  writeFileSync(join(args.out, 'lighthouse.json'), JSON.stringify(out, null, 2) + '\n');
  writeFileSync(
    join(args.out, 'lighthouse-diagnostics.json'),
    JSON.stringify({ throttle: out.throttle, routes: diagnostics }, null, 2) + '\n',
  );
  const md = [
    `Lighthouse ${out.lighthouse}, ${out.chrome}; desktop 1350x940, simulated throttle RTT ${THROTTLE.rttMs} ms, ${THROTTLE.throughputKbps / 1024} Mbps, ${cpuLine(THROTTLE.cpuSlowdownMultiplier, calibration)}; ${args.runs} cold run(s) per route, median (min to max of performance).`,
    '',
    '| Route | Performance | Accessibility | Best practices | LCP ms | FCP ms | TBT ms | CLS | Transfer KB |',
    '| --- | --- | --- | --- | --- | --- | --- | --- | --- |',
    ...out.routes.map(
      (r) =>
        `| ${r.name} | ${r.median.performance} (${r.min.performance} to ${r.max.performance}) | ${r.median.accessibility} | ${r.median.bestPractices} | ${r.median.lcp} | ${r.median.fcp} | ${r.median.tbt} | ${r.median.cls} | ${(r.median.bytes / 1024).toFixed(0)} |`,
    ),
  ];
  if (out.mobile)
    md.push(
      '',
      'Lighthouse default mobile profile, one run per route, for information only (never asserted):',
      '',
      '| Route | Performance | Accessibility | Best practices | LCP ms | FCP ms | TBT ms | CLS | Transfer KB |',
      '| --- | --- | --- | --- | --- | --- | --- | --- | --- |',
      ...out.mobile.map((m) => `| ${m.name} | ${fmt(m.run)} |`),
    );
  writeFileSync(join(args.out, 'lighthouse.md'), md.join('\n') + '\n');
  console.log('\n' + md.join('\n'));

  if (!args.assert) return;
  const bar = args.release ? { performance: REQUIREMENT, accessibility: REQUIREMENT } : BOUND;
  let failed = 0;
  for (const r of out.routes)
    for (const cat of ['performance', 'accessibility'] as const) {
      const ok = r.median[cat] >= bar[cat];
      console.log(
        `${ok ? 'ok  ' : 'FAIL'} ${r.name} ${cat}: requirement ${REQUIREMENT}, observed ${r.median[cat]}, bound ${bar[cat]}`,
      );
      if (!ok) failed++;
    }
  if (failed) {
    console.error(`${failed} Lighthouse bound(s) missed.`);
    process.exitCode = 1;
  }
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
