const URL_WITH_PARAMETERS = /\b((?:https?|wss?):\/\/[^\s'"?#]+)[?#][^\s'"]*/g;

/** URL parameters can hold login tokens. */
export function removeUrlParameters(text: string): string {
  return text.replace(URL_WITH_PARAMETERS, '$1?…');
}
