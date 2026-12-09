/**
 * Reveal gate — load-triggered animations wait for the preloader curtain.
 * Module-level so it opens exactly once per full page load.
 */
let resolveGate: (() => void) | undefined;
let opened = false;

export const gate: Promise<void> =
  typeof window === "undefined"
    ? Promise.resolve()
    : new Promise<void>((r) => {
        resolveGate = () => {
          opened = true;
          r();
        };
      });

export function openGate() {
  resolveGate?.();
}

export function gateOpened() {
  return opened;
}
