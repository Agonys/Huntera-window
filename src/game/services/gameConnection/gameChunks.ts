export type GameModule = Record<string, unknown>;

const CHUNK_URL = /\/chunk-[A-Z0-9]+\.js$/;

/** @see docs/decisions/tweaks/finding-game-code-by-shape.md */
export function getLoadedChunkUrls(): string[] {
  return performance
    .getEntriesByType('resource')
    .map(({ name }) => name)
    .filter((url) => url.startsWith(location.origin) && CHUNK_URL.test(url));
}

export async function importChunk(url: string): Promise<GameModule | null> {
  try {
    return await import(url);
  } catch {
    return null;
  }
}

export async function fetchChunkSource(url: string): Promise<string | null> {
  try {
    const response = await fetch(url);

    return await response.text();
  } catch {
    return null;
  }
}
