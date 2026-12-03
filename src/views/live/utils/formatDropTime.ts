export function formatDropTime(timestamp: number): string {
  const date = new Date(timestamp);
  const time = date.toLocaleTimeString('en-GB');
  const isToday = date.toDateString() === new Date().toDateString();

  return isToday ? time : `${date.toLocaleDateString('en-CA')} ${time}`;
}
