export type ChangeKind = 'new' | 'improved' | 'fixed';

/** One change, written for players. */
export interface Change {
  kind: ChangeKind;
  title: string;
  /** What it does, in a sentence or two. */
  text: string;
  /** How to get to it, one action per step: where to click, what it says. */
  steps?: string[];
}

export interface Release {
  version: string;
  changes: Change[];
}
