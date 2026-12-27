export const DEFAULT_STATE = Object.freeze({
  country: "Indonesia",
  year: 2024,
  trendStartYear: 2000,
  trendMetric: "generation",
  barMetric: "electricityGeneration",
  activeSourceKey: null,
});

export function createStore(initial = DEFAULT_STATE) {
  let current = { ...initial };
  const listeners = new Set();

  function notify(prev) {
    for (const listener of listeners) {
      listener(current, prev);
    }
  }

  return {
    getState() {
      return current;
    },
    setState(patch) {
      const next = { ...current, ...patch };
      const changed = Object.keys(next).some((key) => next[key] !== current[key]);
      if (!changed) return;
      const prev = current;
      current = next;
      notify(prev);
    },
    reset() {
      const prev = current;
      current = { ...DEFAULT_STATE };
      notify(prev);
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
