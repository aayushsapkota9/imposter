export type RevealState = { index: number; revealed: boolean };

// Translation and velocity are in points and points/second, as reported by RNGH.
export function isRevealSwipe(
  x: number,
  y: number,
  velocityY: number,
): boolean {
  const upward = y <= -48 || (y <= -12 && velocityY <= -550);
  return upward && Math.abs(y) > Math.abs(x);
}
export function revealCard(state: RevealState): RevealState {
  return state.revealed ? state : { ...state, revealed: true };
}
export function passCard(
  state: RevealState,
  playerCount: number,
): { card: RevealState; done: boolean } {
  if (!state.revealed) return { card: state, done: false };
  const done = state.index >= playerCount - 1;
  return { card: { index: done ? 0 : state.index + 1, revealed: false }, done };
}

// Each interaction belongs to one version of one card. Old fingers, trackpad
// momentum, and gestures started during a handoff cannot act on a new card.
export function createRevealGuard() {
  let revision = 0;
  return {
    begin(blocked: boolean): number | null {
      return blocked ? null : revision;
    },
    invalidate() {
      revision++;
    },
    accepts(ticket: number | null): boolean {
      return ticket !== null && ticket === revision;
    },
  };
}
