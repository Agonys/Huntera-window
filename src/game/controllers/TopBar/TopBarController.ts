import { STORAGE_KEYS } from '../../../config/storageKeys';
import { BaseController } from '../../core';
import { addStyles, domObserver, optionsTab, storage } from '../../services';
import { getClosest, setAttribute, setClass, setText, setTitle } from '../../utils';
import { HIDEABLE_ELEMENTS, type HideableElement } from './hideableElements';
import { getShowClass, getTopBarStyles } from './TopBar.styles';
import { TradeTabOpener } from './TradeTabOpener';

const STORE_BUTTON_ID = 'nav-store';
const AUCTION_BUTTON_ID = 'tm-nav-auction';
const STORE_LABEL = 'NPC Shop';
const AUCTION_LABEL = 'Auction';
const GLOW_CLASS = 'nav-glow';
const GLOW_SELECTOR = '.nav-chase';
const LABEL_SELECTOR = '.nav-label';
const OPENERS_SELECTOR = `#${STORE_BUTTON_ID}, .mobile-store-door`;

/** NPC Shop and Auction buttons; hides what the player doesn't need. */
export class TopBarController extends BaseController {
  readonly name = 'topBar';

  private readonly tradeTabOpener = new TradeTabOpener();
  private shownElements: Record<string, boolean> = {};

  init(): void {
    this.shownElements = storage.get(STORAGE_KEYS.TOP_BAR, {});

    addStyles(getTopBarStyles(HIDEABLE_ELEMENTS));

    this.renderShownElements();
    this.addOptions();

    document.addEventListener('click', this.handleClick, true);

    domObserver.onChange(() => {
      this.tradeTabOpener.handleChange();
      this.renderButtons();
    });

    this.renderButtons();
  }

  private addOptions(): void {
    optionsTab.addSection({
      title: 'Top bar',
      intro: 'Buttons the script hides. Switch one on to show it again.',
      settings: HIDEABLE_ELEMENTS.map((element) => ({
        label: element.label,
        description: element.description,
        isOn: () => !!this.shownElements[element.key],
        setOn: (isOn) => this.setShown(element, isOn),
      })),
    });
  }

  private setShown({ key }: HideableElement, isShown: boolean): void {
    this.shownElements[key] = isShown;

    storage.set(STORAGE_KEYS.TOP_BAR, this.shownElements);
    this.renderShownElements();
  }

  private renderShownElements(): void {
    for (const element of HIDEABLE_ELEMENTS) {
      const isShown = !!this.shownElements[element.key];

      document.documentElement.classList.toggle(getShowClass(element), isShown);
    }
  }

  private readonly handleClick = (event: MouseEvent): void => {
    if (getClosest(event, OPENERS_SELECTOR)) this.tradeTabOpener.openWhenReady('npc');
  };

  private renderButtons(): void {
    const storeButton = document.getElementById(STORE_BUTTON_ID);
    const mobileStoreLabel = document.querySelector('.mobile-store-door span');

    if (storeButton) {
      this.renderStoreButton(storeButton);
      this.ensureAuctionButton(storeButton);
    }

    if (mobileStoreLabel) setText(mobileStoreLabel, STORE_LABEL);
  }

  private renderStoreButton(storeButton: HTMLElement): void {
    setClass(storeButton, GLOW_CLASS, false);
    storeButton.querySelector(GLOW_SELECTOR)?.remove();

    this.renderLabel(storeButton, STORE_LABEL);
  }

  private ensureAuctionButton(storeButton: HTMLElement): void {
    if (storeButton.nextElementSibling?.id === AUCTION_BUTTON_ID) return;

    document.getElementById(AUCTION_BUTTON_ID)?.remove();

    // A clone keeps the game's scoped-style attributes.
    const auctionButton = storeButton.cloneNode(true) as HTMLElement;

    auctionButton.id = AUCTION_BUTTON_ID;
    this.renderLabel(auctionButton, AUCTION_LABEL);
    auctionButton.addEventListener('click', this.openAuction);

    storeButton.after(auctionButton);
  }

  private renderLabel(button: HTMLElement, text: string): void {
    const label = button.querySelector(LABEL_SELECTOR);

    if (label) setText(label, text);

    setTitle(button, text);
    setAttribute(button, 'aria-label', text);
  }

  private readonly openAuction = (event: MouseEvent): void => {
    event.preventDefault();
    event.stopPropagation();

    if (this.tradeTabOpener.isWindowOpen()) {
      this.tradeTabOpener.switchTo('auction');
      return;
    }

    // The click asks for the NPC tab, so ask for the auction tab after it.
    document.getElementById(STORE_BUTTON_ID)?.click();
    this.tradeTabOpener.openWhenReady('auction');
  };
}
