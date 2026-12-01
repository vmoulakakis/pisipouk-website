// Bundled, lockfile-pinned ES module; never inject a remote CDN script.
let pending: Promise<typeof import("@babylonjs/core")> | undefined;
export function loadBabylon() {
  if (!pending) pending = import("@babylonjs/core").catch((error: unknown) => {
    pending = undefined;
    throw error;
  });
  return pending;
}
