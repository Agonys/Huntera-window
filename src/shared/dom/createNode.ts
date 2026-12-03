type Tag = keyof HTMLElementTagNameMap;

interface NodeOptions {
  className?: string;
  text?: string | null;
  title?: string;
  attributes?: Record<string, string>;
  children?: (Node | string)[];
}

export function createNode<K extends Tag>(
  tag: K,
  { className, text, title, attributes = {}, children = [] }: NodeOptions = {},
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);

  for (const [name, value] of Object.entries(attributes)) {
    node.setAttribute(name, value);
  }

  if (className) node.className = className;
  if (text != null) node.textContent = text;
  if (title !== undefined) node.title = title;

  node.append(...children);

  return node;
}
