// What `wrangler types` would write: the Worker's exports, so `exports.default.fetch(...)` in a test
// is typed, and its bindings, so `env.GAME` is.
declare namespace Cloudflare {
  interface GlobalProps {
    mainModule: typeof import('../src/index.ts');
    durableNamespaces: 'GroupRoom' | 'GameRoom';
  }
  type FriendsEnv = import('../src/index.ts').Env;
  interface Env {
    GROUP: FriendsEnv['GROUP'];
    GAME: FriendsEnv['GAME'];
    GROUP_SECRET: string;
    DATA_VERSION: string;
  }
}

declare module '*?raw' {
  const text: string;
  export default text;
}
