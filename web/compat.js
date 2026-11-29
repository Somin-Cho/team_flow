/* Plain-data fallback for older classroom browsers. */
if (typeof window.structuredClone !== 'function') window.structuredClone = value => JSON.parse(JSON.stringify(value));
function growthUID() {
  return typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : 'local-' + Date.now() + '-' + Math.random().toString(36).slice(2);
}
