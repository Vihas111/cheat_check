// The one react-dom API the app calls directly (the theme wipe applies its update synchronously).
declare module "react-dom" {
  export function flushSync<R>(fn: () => R): R;
}
