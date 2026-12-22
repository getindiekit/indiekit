// Temporal is built into Node.js 26 and later, so the polyfill is only loaded
// on earlier versions. The polyfill’s `Intl` formats Temporal objects, which
// the built-in `Intl` in earlier versions can’t.
const temporal =
  /** @type {{ Temporal: typeof globalThis.Temporal, Intl: typeof globalThis.Intl }} */ (
    globalThis.Temporal ? globalThis : await import("temporal-polyfill")
  );

export const { Temporal, Intl } = temporal;
