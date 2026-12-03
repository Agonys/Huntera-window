export const LOGS = {
  FOLDER: 'logs',
  RECENT_FILE: 'recent.log',
  CRASH_FILE_PREFIX: 'crash-',
  MAX_CRASH_FILES: 10,
  /** When recent.log is bigger than this, its oldest half goes. */
  MAX_FILE_BYTES: 5 * 1024 * 1024,
  MAX_MESSAGE_LENGTH: 10_000,
} as const;

/** Console messages that start with these are ours: logged at every level. */
export const LOG_PREFIXES = {
  TWEAKS: '[huntera-tm]',
  PRELOAD: '[multiview]',
} as const;
