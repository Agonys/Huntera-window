import { NAV_ICONS } from '../../../config/game';
import { STORAGE_KEYS } from '../../../config/storageKeys';
import { BaseController } from '../../core';
import { addStyles, optionsTab, storage } from '../../services';
import { getNavIconsStyles } from './NavIcons.styles';
import { SIMPLE_NAV_ICONS } from './simpleNavIcons';

const SIMPLE_CLASS = 'tm-simple-nav-icons';

/** Simple line icons in the top bar instead of the game's pictures (Options → Tweaks). */
export class NavIconsController extends BaseController {
  readonly name = 'navIcons';

  private isSimple = false;

  init(): void {
    this.isSimple = storage.get(STORAGE_KEYS.SIMPLE_NAV_ICONS, false);

    addStyles(
      getNavIconsStyles({
        simpleClass: SIMPLE_CLASS,
        icons: SIMPLE_NAV_ICONS,
        color: NAV_ICONS.COLOR,
      }),
    );

    this.render();
    this.addOptions();
  }

  private addOptions(): void {
    optionsTab.addSection({
      title: 'Top bar icons',
      intro: 'How the buttons in the top bar look.',
      settings: [
        {
          label: 'Simple icons',
          description:
            'Plain line icons instead of the pictures on Character, Hunt, Prey, Party, Friends, Guild, Wiki, Ranking, Invite and Options.',
          isOn: () => this.isSimple,
          setOn: (isOn) => this.setSimple(isOn),
        },
      ],
    });
  }

  private setSimple(isSimple: boolean): void {
    this.isSimple = isSimple;

    storage.set(STORAGE_KEYS.SIMPLE_NAV_ICONS, isSimple);
    this.render();
  }

  private render(): void {
    document.documentElement.classList.toggle(SIMPLE_CLASS, this.isSimple);
  }
}
