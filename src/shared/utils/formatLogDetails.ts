function formatError({ name, message, stack, cause }: Error): string {
  const text = stack ?? `${name}: ${message}`;

  return cause === undefined ? text : `${text}\nCaused by: ${formatDetail(cause)}`;
}

function formatObject(value: object): string {
  try {
    return JSON.stringify(value, (_key, child: unknown) =>
      child instanceof Error ? formatError(child) : child,
    );
  } catch {
    // Circular, for example.
    return String(value);
  }
}

function formatDetail(detail: unknown): string {
  if (detail instanceof Error) return formatError(detail);
  if (typeof detail === 'object' && detail !== null) return formatObject(detail);

  return String(detail);
}

/** One text of everything passed to a logger. */
export function formatLogDetails(details: unknown[]): string {
  return details.map(formatDetail).join(' ');
}
