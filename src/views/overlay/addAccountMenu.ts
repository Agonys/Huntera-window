export function addAccountMenu(element: HTMLElement, place: number): void {
  element.addEventListener('contextmenu', (event) => {
    event.preventDefault();
    window.multiview.showAccountMenu(place);
  });
}
