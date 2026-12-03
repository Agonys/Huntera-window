function pad(value: number, length = 2): string {
  return String(value).padStart(length, '0');
}

/** Local time: "2026-12-03 20:33:58.012". */
export function formatTimestamp(date: Date): string {
  const day = [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join('-');
  const time = [date.getHours(), date.getMinutes(), date.getSeconds()].map((part) => pad(part));

  return `${day} ${time.join(':')}.${pad(date.getMilliseconds(), 3)}`;
}
