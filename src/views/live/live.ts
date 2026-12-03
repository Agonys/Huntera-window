import type { Character, LiveUpdate } from '../../shared/types';
import { CharacterList } from './CharacterList';
import { DropFilters } from './DropFilters';
import { GoldPanel } from './GoldPanel';

const characterList = new CharacterList();
const goldPanel = new GoldPanel();
const dropFilters = new DropFilters();
const { dropLog } = dropFilters;

let characterNames: string[] = [];

function getNames(characters: (Character | null)[]): string[] {
  return characters.flatMap((character) => (character ? [character.name] : []));
}

function renderCharacters(characters: (Character | null)[]): void {
  characterNames = getNames(characters);

  dropFilters.setCharactersInGame(characterNames);
  characterList.render(characters);
  goldPanel.render(characters);
}

function handleCharacters(characters: (Character | null)[]): void {
  const haveNamesChanged = getNames(characters).join('\t') !== characterNames.join('\t');

  renderCharacters(characters);

  if (haveNamesChanged) dropFilters.render();
}

function handleUpdate(update: LiveUpdate): void {
  if (update.full) dropLog.clear();

  dropLog.addMissing(update.drops);
  dropLog.removeOlderThan(update.oldestDropId);

  for (const itemId of update.newIconIds) dropLog.reloadIcon(itemId);

  renderCharacters(update.characters);
  dropFilters.render();
}

dropFilters.init();

window.live.onCharacters(handleCharacters);
window.live.onUpdate(handleUpdate);
