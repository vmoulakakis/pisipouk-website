// Explicit route families: includes the older playable routes and seasonal packs.
export function isChildPath(pathname: string): boolean {
  let decoded = pathname;
  try { decoded = decodeURIComponent(pathname); } catch { /* malformed URL */ }
  const path = decoded.toLowerCase().replace(/\/+$/, "") || "/";
  return /^\/virtual-preschool(?:\/(?:.*)|-(?:final|grace|world))?$/.test(path) ||
    /^\/(?:learning-games|seasonal-packs)(?:\/.*)?$/.test(path);
}
export function inChildArea(): boolean {
  return typeof window !== "undefined" && isChildPath(window.location.pathname);
}
const exactKeys = new Set(["pisipouk_child_first_name", "pisipouk-world-progress"]);
const prefixes = ["pisipouk-mission-v", "pisipouk_round_history_", "pisipouk_world_", "pisipouk-world-", "pisipouk-preschool-", "pisipouk_preschool_", "pisipouk-v12-"];
export function isPreschoolDataKey(key: string): boolean {
  return exactKeys.has(key) || prefixes.some(prefix => key.startsWith(prefix));
}
export function removeObsoleteChildName(): void {
  try { window.localStorage.removeItem("pisipouk_child_first_name"); } catch { /* blocked storage */ }
  try { window.sessionStorage.removeItem("pisipouk_child_first_name"); } catch { /* blocked storage */ }
}
export function clearPreschoolLocalData(): boolean {
  let complete = true;
  for (const name of ["localStorage", "sessionStorage"] as const) {
    try {
      const storage = window[name];
      const keys = Array.from({length: storage.length}, (_, i) => storage.key(i));
      for (const key of keys) if (key && isPreschoolDataKey(key)) storage.removeItem(key);
    } catch { complete = false; }
  }
  return complete;
}
// External URLs are blocked; leaving for a same-origin adult page needs an explicit reminder.
export function classifyChildLink(href: string, origin: string, download = false): "local" | "adult" | "blocked" {
  try {
    if (href.startsWith("#")) return "local";
    const url = new URL(href, origin);
    if (download && (url.protocol === "blob:" || url.protocol === "data:")) return "local";
    if (url.origin !== origin || !/^https?:$/.test(url.protocol)) return "blocked";
    if (download || isChildPath(url.pathname)) return "local";
    return "adult";
  } catch { return "blocked"; }
}
export function protectChildLink(event: MouseEvent): void {
  const target = event.target;
  if (!(target instanceof Element)) return;
  const anchor = target.closest<HTMLAnchorElement>("a[href]");
  if (!anchor) return;
  const result = classifyChildLink(anchor.getAttribute("href") || "", window.location.origin, anchor.hasAttribute("download"));
  if (result === "local") return;
  if (result === "blocked" || !window.confirm("Αφήνουμε τον κόσμο του παιχνιδιού. Συνέχισε μαζί με έναν ενήλικο;")) {
    event.preventDefault(); event.stopImmediatePropagation();
  }
}
