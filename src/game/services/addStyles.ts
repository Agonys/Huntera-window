const STYLE_ELEMENT_ID = 'huntera-tm-style';

let styleElement: HTMLStyleElement | null = null;

/** Appends CSS to the one <style> element all tweaks share. */
export function addStyles(styles: string): void {
  if (!styleElement) {
    styleElement = document.createElement('style');
    styleElement.id = STYLE_ELEMENT_ID;
    document.head.appendChild(styleElement);
  }

  styleElement.textContent += `\n${styles}`;
}
