/**
 * M10 fix round: the workflow files are parsed and checked, so a revert of a fix fails per push
 * instead of showing up as a red night or a release of the wrong commit.
 *
 * R1 (deploy builds the commit whose CI passed). Revert: remove `ref:` from the build job's checkout,
 * or the `commit` check from the verify job, and the first two tests fail.
 * R4 (the Emperor job ran the whole strength file). Revert: set the emperor filter back to
 * 'Emperor' (it matches the describe title, so every test of the file) and the third test fails.
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { parse } from 'yaml';

const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), 'utf8');

interface Step {
  name?: string;
  if?: string;
  uses?: string;
  run?: string;
  with?: Record<string, string>;
  env?: Record<string, string>;
  id?: string;
}
interface Job {
  if?: string;
  needs?: string | string[];
  permissions?: Record<string, string>;
  steps?: Step[];
  env?: Record<string, string>;
  'timeout-minutes'?: number | string;
  strategy?: { matrix: { series?: { name: string; filter: string; minutes: number }[] } };
}
const workflow = (rel: string) =>
  parse(read(rel)) as { on: Record<string, unknown>; jobs: Record<string, Job> };

describe('deploy.yml builds the commit whose CI passed (M10-R1)', () => {
  const wf = workflow('../../.github/workflows/deploy.yml');
  const build = wf.jobs.build!;
  const verify = wf.jobs.verify!;
  const SHA = '${{ github.event.workflow_run.head_sha || github.sha }}';

  it('is triggered by the CI workflow_run on main, and the build job checks out that run’s head_sha', () => {
    const run = wf.on.workflow_run as { workflows: string[]; branches: string[] };
    expect(run.workflows).toEqual(['CI']);
    expect(run.branches).toEqual(['main']);
    const checkout = build.steps!.find((s) => s.uses?.startsWith('actions/checkout'));
    expect(checkout, 'a checkout step').toBeDefined();
    expect(checkout!.with?.ref).toBe(SHA);
  });

  it('records the commit in version.json, the job summary and the job outputs, and refuses another checkout', () => {
    const build_ = build.steps!.find((s) => s.run === 'npm run build');
    expect(build_?.env?.BUILD_COMMIT).toBe(SHA);
    const version = build.steps!.find((s) => s.id === 'version')!;
    expect(version.env?.WANT).toBe(SHA);
    expect(version.run).toContain('git rev-parse HEAD');
    expect(version.run).toMatch(/\[ "\$sha" != "\$WANT" \][^\n]*exit 1/);
    expect(version.run).toContain('GITHUB_STEP_SUMMARY');
    expect(version.run).toContain('sha=$sha');
  });

  it('has the verify job compare the live commit with that sha', () => {
    const check = verify.steps!.find((s) => s.run?.includes('live commit'))!;
    expect(check.env?.SHA).toBe('${{ needs.build.outputs.sha }}');
    expect(check.run).toContain('jq -r .commit');
    expect(check.run).toMatch(/\[ -n "\$SHA" \] && \[ "\$live" = "\$SHA" \]/);
    expect(check.run).toMatch(/for check in [^;]*\bcommit\b[^;]*; do/);
  });
});

/**
 * Friend play. Without the two Cloudflare secrets (now, and in every fork) the site is built and deployed
 * as before, and the server job has nothing to do and is green.
 */
describe('deploy.yml deploys the friends server after the site', () => {
  const text = read('../../.github/workflows/deploy.yml');
  const { jobs } = workflow('../../.github/workflows/deploy.yml');
  const steps = jobs.server!.steps!;
  const asked = steps.find((s) => s.id === 'cloudflare')!;
  const deploy = steps.find((s) => s.run === 'npm run deploy -w @optcg/server')!;

  it('from the commit of the build job, once the live site is checked, and nothing waits for it', () => {
    expect([jobs.server!.needs].flat()).toEqual(['verify']);
    for (const [name, job] of Object.entries(jobs))
      if (name !== 'server') expect([job.needs].flat(), name).not.toContain('server');
    const ref = (job: string) =>
      jobs[job]!.steps!.find((s) => s.uses?.startsWith('actions/checkout'))!.with!.ref;
    expect(ref('server')).toBe(ref('build'));
    expect(steps.map((s) => s.run)).toContain('npm ci');
  });

  /** What GitHub makes of an expression for an event. A property of nothing is nothing there. */
  const value = (expression: string, github: object): unknown =>
    new Function(
      'github',
      'format',
      `return ${expression.replace(/^\$\{\{|\}\}$/g, '').replaceAll('workflow_run.', 'workflow_run?.')}`,
    )(github, (text: string, x: unknown) => text.replace('{0}', String(x)));
  const HERE = 'owner/optcg-sim';
  const after = (conclusion: string, from = HERE) => ({
    event_name: 'workflow_run',
    repository: HERE,
    run_id: 7,
    event: { workflow_run: { conclusion, head_repository: { full_name: from } } },
  });
  const byHand = { event_name: 'workflow_dispatch', repository: HERE, run_id: 7, event: {} };

  it('never for a fork, whose code would get the token; by hand and after CI here it runs', () => {
    const runs = (github: object) => value(jobs.server!.if!, github);
    expect(runs(byHand)).toBe(true);
    expect(runs(after('success'))).toBe(true);
    expect(runs(after('success', 'someone/optcg-sim'))).toBe(false);
    // With one of these a job runs though what it needs failed or was skipped.
    expect(jobs.server!.if).not.toMatch(/always|failure|cancelled|success\(/);
  });

  it('nor is a fork’s code built for the live site, whatever its branch is called', () => {
    const runs = (github: object) => value(jobs.build!.if!, github);
    expect(runs(byHand)).toBe(true);
    expect(runs(after('success'))).toBe(true);
    expect(runs(after('success', 'someone/optcg-sim'))).toBe(false);
    for (const ended of ['failure', 'cancelled', 'timed_out'])
      expect(runs(after(ended)), ended).toBe(false);
    // The two after it go only where it went.
    expect(jobs.deploy).toMatchObject({ needs: 'build' });
    expect(jobs.verify).toMatchObject({ needs: ['build', 'deploy'] });
    for (const name of ['build', 'deploy', 'verify'])
      expect(jobs[name]!.if ?? '', name).not.toMatch(/always|failure\(|cancelled|success\(/);
  });

  it('a run that deploys nothing cancels none that does', () => {
    const { group, 'cancel-in-progress': cancel } = parse(text).concurrency;
    expect(cancel).toBe(true);
    expect(value(group, byHand)).toBe('pages');
    expect(value(group, after('success'))).toBe('pages');
    for (const ended of ['failure', 'cancelled', 'timed_out'])
      expect(value(group, after(ended)), ended).toBe('skipped-7');
    expect(value(group, after('success', 'someone/optcg-sim'))).toBe('skipped-7');
    // The same question as the build's: whatever deploys is in the group.
    for (const github of [
      byHand,
      after('success'),
      after('failure'),
      after('success', 'someone/optcg-sim'),
      after('failure', 'someone/optcg-sim'),
    ])
      expect(value(group, github) === 'pages').toBe(value(jobs.build!.if!, github));
  });

  it('with a token that can only read here', () => {
    expect(jobs.server!.permissions).toEqual({ contents: 'read' });
  });

  it('gives the secrets to the deploy alone; the question is only whether they are there', () => {
    expect(deploy.env).toEqual({
      CLOUDFLARE_API_TOKEN: '${{ secrets.CLOUDFLARE_API_TOKEN }}',
      CLOUDFLARE_ACCOUNT_ID: '${{ secrets.CLOUDFLARE_ACCOUNT_ID }}',
    });
    expect(asked.env).toEqual({
      TOKEN: "${{ secrets.CLOUDFLARE_API_TOKEN != '' }}",
      ACCOUNT: "${{ secrets.CLOUDFLARE_ACCOUNT_ID != '' }}",
    });
    expect(text.match(/\{\{ secrets\./g)).toHaveLength(4);
  });

  it('does nothing more when one is missing, and says which', () => {
    for (const s of steps)
      if (s !== asked)
        expect(s.if, s.name ?? s.run ?? s.uses).toBe("steps.cloudflare.outputs.set == 'true'");
    const run = (TOKEN: string, ACCOUNT: string) => {
      const dir = mkdtempSync(join(tmpdir(), 'deploy-'));
      const [out, summary] = [join(dir, 'out'), join(dir, 'summary')];
      writeFileSync(summary, '');
      try {
        // As GitHub runs a step.
        execFileSync('bash', ['-e', '-c', asked.run!], {
          env: {
            PATH: process.env.PATH,
            TOKEN,
            ACCOUNT,
            GITHUB_OUTPUT: out,
            GITHUB_STEP_SUMMARY: summary,
          },
        });
        return [readFileSync(out, 'utf8').trim(), readFileSync(summary, 'utf8').trim()] as const;
      } finally {
        rmSync(dir, { recursive: true });
      }
    };
    expect(run('true', 'true')[0]).toBe('set=true');
    for (const [token, account, missing] of [
      ['false', 'false', 'CLOUDFLARE_API_TOKEN CLOUDFLARE_ACCOUNT_ID'],
      ['false', 'true', 'CLOUDFLARE_API_TOKEN'],
      ['true', 'false', 'CLOUDFLARE_ACCOUNT_ID'],
    ] as const) {
      const [set, said] = run(token, account);
      expect(set).toBe('set=false');
      expect(said).toContain(`Not set: ${missing}.`);
    }
  });

  it('builds the site with the server’s address, from a variable', () => {
    const build = jobs.build!.steps!.find((s) => s.run === 'npm run build')!;
    expect(build.env!.VITE_FRIENDS_URL).toBe('${{ vars.VITE_FRIENDS_URL }}');
  });
});

describe('ci.yml runs the friend-play tests', () => {
  const { jobs } = workflow('../../.github/workflows/ci.yml');
  it('the server’s in the checks, the pages’ in one shard of three', () => {
    expect(jobs.checks!.steps!.map((s) => s.run)).toContain('npm run test:server');
    const pages = jobs.e2e!.steps!.filter((s) => s.run === 'npm run test:e2e:friends');
    expect(pages.map((s) => s.if)).toEqual(['matrix.shard == 2']);
    expect(pages[0]!.env).toEqual({ E2E_FRIENDS: 'pages' });
  });
  it('whole games on the real server at night, with no secret', () => {
    const night = read('../../.github/workflows/nightly.yml');
    const { jobs } = workflow('../../.github/workflows/nightly.yml');
    const real = jobs['full-games']!.steps!.filter((s) => s.run === 'npm run test:e2e:friends');
    expect(real.map((s) => [s.if, s.env])).toEqual([['always()', { E2E_FRIENDS: 'real' }]]);
    expect(night).not.toContain('CLOUDFLARE');
  });
  it('and does not play another game after a failed one', async () => {
    vi.stubEnv('CI', '1');
    const { default: config } = await import('../../playwright.friends.config.ts');
    vi.unstubAllEnvs();
    expect(config.projects!.map(({ name, retries }) => [name, retries])).toEqual([
      ['pages', 1],
      ['real', 0],
    ]);
  });
  it('builds without a friends server for all other tests', () => {
    expect(read('../../.github/workflows/ci.yml')).not.toContain('VITE_FRIENDS_URL');
  });
});

describe('nightly.yml (M10-R4)', () => {
  const wf = workflow('../../.github/workflows/nightly.yml');
  const series = wf.jobs['strength-m5b']!.strategy!.matrix.series!;

  /** Every `it(...)` title of the strength file, with its describe's title in front (what `-t` matches). */
  const src = read('../../ai/test/strength-warlord.test.ts');
  const describeTitle = /describe\(\s*'([^']+)'/.exec(src)![1]!;
  const titles = [...src.matchAll(/\bit(?:\.runIf\([^)]*\))?\(\s*[`']([^`']+)[`']/g)].map(
    (m) => `${describeTitle} ${m[1]!}`,
  );

  it('finds the six tests of the strength file', () => {
    expect(titles).toHaveLength(6);
  });

  it.each(series.map((s) => [s.name, s.filter] as const))(
    'the %s job filter ("%s") selects exactly one test',
    (name, filter) => {
      const hits = titles.filter((t) => new RegExp(filter).test(t));
      expect(hits, `${name}: ${filter} matched ${hits.length} tests`).toHaveLength(1);
    },
  );

  it('gives every series a time limit, the Emperor report the shortest, and its test a smaller guard', () => {
    for (const s of series) expect(s.minutes, s.name).toBeGreaterThan(0);
    const emperor = series.find((s) => s.name === 'emperor')!;
    expect(emperor.minutes).toBeLessThanOrEqual(150);
    expect(wf.jobs['strength-m5b']!['timeout-minutes']).toBe('${{ matrix.series.minutes }}');
    const guard = /emperor: FULL_TIMEOUT\((\d+)\)/.exec(src)![1]!;
    expect(Number(guard)).toBeLessThan(emperor.minutes);
  });
});
