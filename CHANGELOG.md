# Changelog

## 0.0.5

- **Fix unhandled rejection on `reject`.** The internal state-tracking `.then()`
  rethrew in its rejection handler. Because the promise returned by that `.then()`
  is discarded (it exists only to update the `isResolved`/`isPending`/`isRejected`
  flags), the rethrow rejected it with no handler attached — surfacing as an
  `unhandledRejection` every time an open promise was rejected, even when the
  consumer handled the rejection on the promise itself. The handlers now only
  mirror settlement into the flags and no longer rethrow.
- Declare `"type": "module"` in `package.json` to match the ESM build output
  (`module: esnext`). This also silences Node's `MODULE_TYPELESS_PACKAGE_JSON`
  warning when the source or tests are run directly.
- Add a `node:test` regression test (run with `npm test`) asserting that
  rejecting a handled open promise emits no `unhandledRejection`.

## 0.0.4

- Use `Promise.withResolvers` when available, falling back to the `new Promise`
  closure otherwise.
