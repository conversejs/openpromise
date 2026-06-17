import test from 'node:test';
import assert from 'node:assert/strict';
import { getOpenPromise } from '../openpromise.ts';

// Regression test for the orphan unhandled-rejection bug: the internal
// state-tracking `.then()` used to rethrow in its rejection handler, which
// rejected the (discarded) promise it returned with no handler attached. That
// surfaced as an `unhandledRejection` every time an open promise was rejected —
// even when the consumer handled the rejection on the promise itself.
test('rejecting an open promise does not emit an unhandled rejection', async () => {
    const unhandled: unknown[] = [];
    const onUnhandled = (reason: unknown) => unhandled.push(reason);
    process.on('unhandledRejection', onUnhandled);
    try {
        const p = getOpenPromise<number>();
        // The consumer handles the rejection on the promise itself.
        const settled = p.catch((e) => e);
        p.reject(new Error('boom'));
        const result = await settled;
        assert.equal((result as Error).message, 'boom');
        // Give any stray unhandled rejection a chance to surface.
        await new Promise((r) => setTimeout(r, 20));
        assert.deepEqual(unhandled, [], 'no unhandled rejection should be emitted');
    } finally {
        process.off('unhandledRejection', onUnhandled);
    }
});

test('state flags track resolution', async () => {
    const p = getOpenPromise<string>();
    assert.equal(p.isPending, true);
    assert.equal(p.isResolved, false);
    assert.equal(p.isRejected, false);

    p.resolve('ok');
    assert.equal(await p, 'ok');
    await Promise.resolve(); // let the internal tracking `.then` run

    assert.equal(p.isPending, false);
    assert.equal(p.isResolved, true);
    assert.equal(p.isRejected, false);
});

test('state flags track rejection', async () => {
    const p = getOpenPromise<number>();
    const settled = p.catch(() => {}); // handle so the promise itself isn't unhandled
    p.reject(new Error('nope'));
    await settled;
    await Promise.resolve(); // let the internal tracking `.then` run

    assert.equal(p.isPending, false);
    assert.equal(p.isResolved, false);
    assert.equal(p.isRejected, true);
});
