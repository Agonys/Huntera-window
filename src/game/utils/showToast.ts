import { createNode } from '../../shared/dom';

const FADE_AT_MS = 700;
const REMOVE_AT_MS = 1200;

interface ToastOptions {
  x: number;
  y: number;
  text: string;
  isPositive: boolean;
}

/** A small note near a point that floats up and fades out. */
export function showToast({ x, y, text, isPositive }: ToastOptions): void {
  const toast = createNode('div', { text });

  Object.assign(toast.style, {
    position: 'fixed',
    left: `${x + 12}px`,
    top: `${y - 10}px`,
    zIndex: 999999,
    padding: '2px 6px',
    borderRadius: '4px',
    font: '600 12px sans-serif',
    background: 'rgba(15,20,35,.92)',
    color: isPositive ? '#7ee07e' : '#e0a07e',
    pointerEvents: 'none',
    transition: 'opacity .4s, transform .4s',
  });

  document.body.appendChild(toast);

  requestAnimationFrame(() => {
    toast.style.transform = 'translateY(-12px)';
  });

  setTimeout(() => {
    toast.style.opacity = '0';
  }, FADE_AT_MS);

  setTimeout(() => toast.remove(), REMOVE_AT_MS);
}
