// Also injected into the fake game page, after compare.cjs.

/**
 * `record(name, read, settleMs)` saves what a step led to as soon as it is the expected value.
 * A wrong value gets MAX_WAIT_MS to become right; then it is saved as it is. Without an expected
 * value (a new step, --update) it waits settleMs. `recordAfter` always does: for steps after which
 * nothing may change, where the first look would already match.
 *
 * `read` is called many times, so it must not change anything.
 */
function createRecorder({ steps, expectedSteps, isExpected }) {
  const POLL_MS = 30;
  const CONFIRM_MS = 60;
  const MAX_WAIT_MS = 5000;
  // Then something is broken: don't spend MAX_WAIT_MS on every step that follows.
  const MAX_TIMEOUTS = 3;

  let timeouts = 0;
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  async function recordAfter(name, read, settleMs) {
    await wait(settleMs);
    steps[name] = await read();
  }

  async function matches(name, read) {
    try {
      return isExpected(await read(), expectedSteps[name]);
    } catch {
      // Not there yet, or the page is loading. The last read of the step does throw.
      return false;
    }
  }

  async function record(name, read, settleMs) {
    const hasExpected = expectedSteps && name in expectedSteps;

    if (!hasExpected || timeouts >= MAX_TIMEOUTS) {
      await recordAfter(name, read, settleMs);
      return;
    }

    const deadline = Date.now() + Math.max(MAX_WAIT_MS, settleMs * 3);

    while (Date.now() < deadline) {
      if (await matches(name, read)) {
        await wait(CONFIRM_MS);

        if (await matches(name, read)) {
          steps[name] = await read();
          return;
        }
      }

      await wait(POLL_MS);
    }

    timeouts += 1;
    steps[name] = await read();
  }

  return { record, recordAfter };
}

if (typeof module !== 'undefined') module.exports = { createRecorder };
