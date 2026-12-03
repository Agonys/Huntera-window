const PREFIX = '[huntera-tm]';

export const logger = {
  info: (...details: unknown[]) => console.log(PREFIX, ...details),
  warn: (...details: unknown[]) => console.warn(PREFIX, ...details),
  error: (...details: unknown[]) => console.error(PREFIX, ...details),
};
