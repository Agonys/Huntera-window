import { setAttribute, setText, setTitle } from './guardedWrites';

/** The game's button our clones copy: it has the label and the icon in place. */
const TEMPLATE_BUTTON_ID = 'nav-character';

interface NavButtonOptions {
  id: string;
  label: string;
  /** A data URL. */
  icon: string;
  isPressed: boolean;
  /** Our button goes in front of the first of these that is on the page. */
  beforeIds: string[];
  onClick: () => void;
}

function findNextButton(beforeIds: string[]): HTMLElement | null {
  for (const id of beforeIds) {
    const button = document.getElementById(id);

    if (button) return button;
  }

  return null;
}

/** A button of our own in the game's top bar, made again whenever the game re-renders the bar. */
export function ensureNavButton({
  id,
  label,
  icon,
  isPressed,
  beforeIds,
  onClick,
}: NavButtonOptions): void {
  const nextButton = findNextButton(beforeIds);
  const templateButton = document.getElementById(TEMPLATE_BUTTON_ID);

  if (!nextButton || !templateButton) return;

  const navButton = document.getElementById(id);

  if (navButton && navButton.nextElementSibling === nextButton) {
    setAttribute(navButton, 'aria-pressed', String(isPressed));
    return;
  }

  navButton?.remove();

  // A clone keeps the game's scoped-style attributes.
  const button = templateButton.cloneNode(true) as HTMLElement;
  const labelElement = button.querySelector('.nav-label');
  const iconElement = button.querySelector('img');

  button.id = id;
  button.classList.remove('active', 'selected');
  if (labelElement) setText(labelElement, label);
  if (iconElement) iconElement.src = icon;
  setTitle(button, label);
  setAttribute(button, 'aria-label', label);
  setAttribute(button, 'aria-pressed', String(isPressed));

  button.addEventListener('click', (event) => {
    event.preventDefault();
    event.stopPropagation();
    onClick();
  });

  nextButton.before(button);
}
