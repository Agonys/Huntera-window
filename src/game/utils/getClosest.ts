/** The closest match of an event's target, which may not be an element. */
export function getClosest(event: Event, selector: string): HTMLElement | null {
  const { target } = event;

  return target instanceof Element ? target.closest<HTMLElement>(selector) : null;
}
