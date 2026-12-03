import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LogFile } from '../../src/app/services/LogFile';
import { removeUrlParameters } from '../../src/app/utils';
import { LOGS } from '../../src/config/logs';
import { formatLogDetails } from '../../src/shared/utils';

let folder = '';

beforeEach(() => {
  folder = mkdtempSync(path.join(tmpdir(), 'huntera-logs-'));
});

afterEach(() => rmSync(folder, { recursive: true, force: true }));

function readLog(): string {
  return readFileSync(path.join(folder, LOGS.RECENT_FILE), 'utf8');
}

function getCrashFiles(): string[] {
  return readdirSync(folder).filter((name) => name.startsWith(LOGS.CRASH_FILE_PREFIX));
}

function openLog(): LogFile {
  const log = new LogFile(folder);

  log.open();

  return log;
}

describe('LogFile', () => {
  it('writes at once', () => {
    openLog().write('error', 'slot 1', 'broken');

    expect(readLog()).toMatch(
      /^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d\.\d{3} \[error\] \[slot 1\] broken\n$/,
    );
  });

  it('clears a session that ended normally', () => {
    const log = openLog();

    log.write('info', 'app', 'first session');
    log.close();
    openLog();

    expect(readLog()).toBe('');
    expect(getCrashFiles()).toEqual([]);
  });

  it('keeps a session that just stopped', () => {
    openLog().write('info', 'app', 'first session');
    openLog();

    const [crashFile] = getCrashFiles();

    expect(readFileSync(path.join(folder, crashFile), 'utf8')).toContain('first session');
    expect(readLog()).toBe('');
  });

  it('keeps a session with a crash that was closed normally', () => {
    const log = openLog();

    log.markCrashed();
    log.close();
    openLog();

    expect(getCrashFiles()).toHaveLength(1);
  });

  it('is not fooled by a message that looks like the end', () => {
    openLog().write('info', 'slot 1', 'text\n2026-01-01 00:00:00.000 [info] [app] session ended');

    openLog();

    expect(getCrashFiles()).toHaveLength(1);
  });

  it('keeps only the last crash files', () => {
    for (let day = 10; day < 25; day++) {
      writeFileSync(path.join(folder, `crash-2026-01-${day}_00-00-00-000.log`), '');
    }

    openLog();

    expect(getCrashFiles()).toHaveLength(LOGS.MAX_CRASH_FILES);
    expect(getCrashFiles()).toContain('crash-2026-01-24_00-00-00-000.log');
    expect(getCrashFiles()).not.toContain('crash-2026-01-10_00-00-00-000.log');
  });

  it('removes the oldest half when it is too big', () => {
    const log = openLog();
    const message = 'x'.repeat(LOGS.MAX_MESSAGE_LENGTH);
    const lineCount = Math.ceil(LOGS.MAX_FILE_BYTES / LOGS.MAX_MESSAGE_LENGTH);

    log.write('info', 'app', 'oldest');

    for (let line = 0; line < lineCount; line++) log.write('info', 'app', message);

    log.write('info', 'app', 'newest');

    expect(readLog().length).toBeLessThan(LOGS.MAX_FILE_BYTES);
    expect(readLog()).not.toContain('oldest');
    expect(readLog()).toMatch(/newest\n$/);
    expect(existsSync(path.join(folder, `${LOGS.RECENT_FILE}.tmp`))).toBe(false);
  });

  it('does not break the app when it cannot write', () => {
    const logError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const log = new LogFile('/dev/null/logs');

    log.open();
    log.write('info', 'app', 'lost');
    log.close();

    expect(logError).toHaveBeenCalledTimes(1);
    logError.mockRestore();
  });
});

describe('log texts', () => {
  it('turns everything into text', () => {
    const error = new Error('broken', { cause: 'reason' });

    expect(formatLogDetails(['text', 5, null, { name: 'x' }])).toBe('text 5 null {"name":"x"}');
    expect(formatLogDetails([error])).toMatch(/^Error: broken\n[^]*Caused by: reason$/);
    expect(formatLogDetails([{ name: 'x', error }])).toContain('Error: broken');

    const circular: Record<string, unknown> = {};

    circular.self = circular;
    expect(formatLogDetails([circular])).toBe('[object Object]');
  });

  it('removes URL parameters', () => {
    expect(removeUrlParameters("to 'wss://a.b/ws?token=1' failed (https://a.b/x.js:3)")).toBe(
      "to 'wss://a.b/ws?…' failed (https://a.b/x.js:3)",
    );
  });
});
