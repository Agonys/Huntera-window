import { logger } from '../logger';
import { game } from './game';
import { fetchChunkSource, getLoadedChunkUrls, importChunk } from './gameChunks';

interface ImportedName {
  exportedName: string;
  localName: string;
}

interface ImportStatement {
  names: ImportedName[];
  from: string;
}

function parseImportedName(text: string): ImportedName {
  const [exportedName, localName = exportedName] = text.trim().split(/\s+as\s+/);

  return { exportedName, localName };
}

function parseImports(source: string): ImportStatement[] {
  return [...source.matchAll(/import\{([^}]*)\}from"([^"]+)"/g)].map(([, names, from]) => ({
    names: names.split(',').map(parseImportedName),
    from,
  }));
}

async function findRenderer(chunkUrl: string, source: string): Promise<unknown> {
  const rendererName = source.match(/stopIcon=([\w$]+)\(/)?.[1];

  if (!rendererName) return null;

  for (const { names, from } of parseImports(source)) {
    const imported = names.find(({ localName }) => localName === rendererName);

    if (!imported) continue;

    const chunk = await importChunk(new URL(from, chunkUrl).href);

    return chunk?.[imported.exportedName];
  }

  return null;
}

/** @see docs/decisions/tweaks/finding-game-code-by-shape.md */
export async function findItemIcon(): Promise<void> {
  for (const url of getLoadedChunkUrls()) {
    const source = await fetchChunkSource(url);
    const renderer = source ? await findRenderer(url, source) : null;

    if (typeof renderer !== 'function') continue;

    game.drawItemIcon = (itemId, canvas, count = 1, onMissing) =>
      renderer(itemId, canvas, count, onMissing);

    return;
  }

  logger.warn('item icon renderer not found; drop alerts show no icon');
}
