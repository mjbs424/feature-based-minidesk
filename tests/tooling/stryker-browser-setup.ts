const activeMutant = import.meta.env.VITE_STRYKER_ACTIVE_MUTANT;

if (activeMutant) {
  Object.assign(globalThis, { __stryker__: { activeMutant } });
}
