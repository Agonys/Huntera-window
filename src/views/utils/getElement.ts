export function getElement<T extends HTMLElement = HTMLElement>(id: string): T {
  const element = document.getElementById(id);

  if (!element) throw new Error(`#${id} is missing from the page`);

  return element as T;
}
