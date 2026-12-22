// What `wrangler types` would write: the Worker's exports, so `exports.default.fetch(...)` in a test
// is typed.
declare namespace Cloudflare {
  interface GlobalProps {
    mainModule: typeof import('../src/index.ts');
    durableNamespaces: 'GroupRoom' | 'GameRoom';
  }
}
