/**
 * Routes clicks on same-origin `<a href>` elements through `navigate` instead of a full page load,
 * the way Solid Router does. Skips modified clicks, `target`, `download`, `rel="external"` and
 * links marked `data-native`. Returns a cleanup function.
 */
export function interceptLinks(navigate: (to: string) => void, root: Document | HTMLElement = document): () => void {
  const onClick = (e: Event) => {
    const ev = e as MouseEvent;
    if (ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    const a = (ev.target as Element | null)?.closest?.('a');
    if (!a || !a.hasAttribute('href')) return;
    if ((a.target && a.target !== '_self') || a.hasAttribute('download') || a.hasAttribute('data-native')) return;
    if (a.getAttribute('rel')?.split(/\s+/).includes('external')) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin) return;
    if (url.pathname === location.pathname && url.search === location.search && url.hash) return;
    ev.preventDefault();
    navigate(url.pathname + url.search + url.hash);
  };
  root.addEventListener('click', onClick);
  return () => root.removeEventListener('click', onClick);
}
