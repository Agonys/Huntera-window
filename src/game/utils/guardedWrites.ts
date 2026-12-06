// See docs/decisions/tweaks/guarded-dom-writes.md

export function setClass(element: Element, className: string, isOn: boolean): void {
  if (element.classList.contains(className) !== isOn) element.classList.toggle(className, isOn);
}

export function setAttribute(element: Element, name: string, value: string): void {
  if (element.getAttribute(name) !== value) element.setAttribute(name, value);
}

export function setText(element: Element, text: string): void {
  if (element.textContent !== text) element.textContent = text;
}

export function setTitle(element: HTMLElement, title: string): void {
  if (element.title !== title) element.title = title;
}

export function setHidden(element: HTMLElement, isHidden: boolean): void {
  if (element.hidden !== isHidden) element.hidden = isHidden;
}

export function setDisabled(button: HTMLButtonElement, isDisabled: boolean): void {
  if (button.disabled !== isDisabled) button.disabled = isDisabled;
}

export function setStyle(element: HTMLElement, property: string, value: string): void {
  if (element.style.getPropertyValue(property) !== value) {
    element.style.setProperty(property, value);
  }
}
