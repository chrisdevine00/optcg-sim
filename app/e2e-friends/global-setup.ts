import { execFileSync } from 'node:child_process';

export default function globalSetup(): void {
  execFileSync('npx', ['tsx', 'app/e2e-friends/build-start.ts'], { stdio: 'inherit' });
}
