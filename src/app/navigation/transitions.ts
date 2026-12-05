let transitionCount = 0;

/** A switch that waits for views to draw; a newer one makes it stale. */
export const transitions = {
  start(): number {
    transitionCount += 1;

    return transitionCount;
  },

  isCurrent(transition: number): boolean {
    return transition === transitionCount;
  },
};
