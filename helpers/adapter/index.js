/**
 * A database adapter that opens nothing
 *
 * Core’s own tests need a registered adapter, not a database: the lifecycle —
 * registering, declining to register, registering twice, failing to open — is
 * core’s behaviour, and asserting it against a real MongoDB would test the
 * driver instead.
 * @param {object} [options] - Options
 * @param {boolean} [options.configured] - Register on `init`. Default `true`
 * @param {Database|false} [options.database] - Database to return from `open`
 * @param {IndiekitCache|false} [options.cache] - Cache to return from `open`
 * @param {Error} [options.error] - Error to report from `open`
 * @param {string} [options.name] - Adapter name
 * @returns {IndiekitDatabaseAdapter} Adapter
 */
export const testAdapter = (options = {}) => {
  /**
   * @type {IndiekitDatabaseAdapter}
   */
  const adapter = {
    name: options.name ?? "Test adapter",

    /**
     * @param {IndiekitInstance} Indiekit - Indiekit instance
     * @returns {Promise<void>} Registered
     */
    async init(Indiekit) {
      if (options.configured === false) {
        return;
      }

      Indiekit.addDatabaseAdapter(adapter);
    },

    async open() {
      return {
        database: options.database ?? false,
        cache: options.cache ?? false,
        error: options.error,
        async close() {},
      };
    },
  };

  return adapter;
};
