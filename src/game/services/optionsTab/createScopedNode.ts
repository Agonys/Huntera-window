import { createNode } from '../../../shared/dom';

type Options = NonNullable<Parameters<typeof createNode>[1]>;
type CreateScopedNode = <K extends keyof HTMLElementTagNameMap>(
  tag: K,
  options?: Options,
) => HTMLElementTagNameMap[K];

/** The game's scoped-style attribute, so its CSS applies to our nodes too. */
export function getScopeAttribute(element: Element): string | null {
  return element.getAttributeNames().find((name) => name.startsWith('_ngcontent')) ?? null;
}

export function getScopedNodeFactory(scopeAttribute: string | null): CreateScopedNode {
  const scope: Record<string, string> = scopeAttribute ? { [scopeAttribute]: '' } : {};

  return (tag, options = {}) =>
    createNode(tag, { ...options, attributes: { ...scope, ...options.attributes } });
}
