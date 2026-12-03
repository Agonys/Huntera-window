import { createNode } from '../../shared/dom';

const DRAG_EVENTS = ['pointerdown', 'mousedown', 'touchstart'];

interface HeaderButtonOptions {
  className: string;
  text?: string;
  onClick: () => void;
}

/** A button for a game window's header, whose drag handler would otherwise take the clicks. */
export function createHeaderButton({
  className,
  text,
  onClick,
}: HeaderButtonOptions): HTMLButtonElement {
  const button = createNode('button', {
    className,
    text,
    attributes: { type: 'button' },
  });

  for (const eventName of DRAG_EVENTS) {
    button.addEventListener(eventName, (event) => event.stopPropagation());
  }

  button.addEventListener('click', (event) => {
    event.preventDefault();
    event.stopPropagation();
    onClick();
  });

  return button;
}
