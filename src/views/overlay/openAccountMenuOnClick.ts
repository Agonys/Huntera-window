export function openAccountMenuOnClick(element: HTMLElement, place: number): void {
  element.addEventListener('click', (event) => {
    // Not a click on the tile behind it.
    event.stopPropagation();
    window.multiview.showAccountMenu(place);
  });
}
