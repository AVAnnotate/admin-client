export type MapProvider =
  | 'OpenStreetMap'
  | 'uMap'
  | 'Google Maps'
  | 'Google My Maps'
  | 'ArcGIS Online';

export function getMapEmbedUrl(input: string): string | null {
  const value = input.trim();
  if (getMapProvider(value)) return value;

  const iframe = /^<iframe\s+((?:"[^"]*"|'[^']*'|[^'">])*)>\s*<\/iframe\s*>$/i.exec(value);
  if (!iframe) return null;

  const attributes = iframe[1];
  const attribute = /\s*([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/gy;
  let src: string | null = null;
  let position = 0;
  while (position < attributes.length) {
    if (!attributes.slice(position).trim()) break;
    attribute.lastIndex = position;
    const match = attribute.exec(attributes);
    if (!match || (position > 0 && !/^\s/.test(match[0]))) return null;
    position = attribute.lastIndex;
    if (match[1].toLowerCase() === 'src') {
      if (src !== null) return null;
      src = match[2] ?? match[3] ?? match[4] ?? '';
    }
  }
  if (src === null) return null;
  const url = src.replace(/&(?:amp|#38|#x26);/gi, '&');
  return getMapProvider(url) ? url : null;
}

export function getMapProvider(input: string): MapProvider | null {
  const value = input.trim();
  if (
    !value ||
    /[<>"']/.test(value) ||
    [...value].some((char) => char.charCodeAt(0) < 32 || char.charCodeAt(0) === 127)
  ) return null;

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (url.protocol !== 'https:' || url.username || url.password || url.port) {
    return null;
  }

  const { hostname, pathname, searchParams } = url;
  if (
    (hostname === 'www.openstreetmap.org' || hostname === 'openstreetmap.org') &&
    pathname === '/export/embed.html' &&
    !!searchParams.get('bbox')
  ) return 'OpenStreetMap';

  if (
    hostname === 'umap.openstreetmap.fr' &&
    /^\/(?:[a-z]{2}(?:-[a-z]+)?\/)?map\/[^/]+_\d+\/?$/i.test(pathname) &&
    ['editMode', 'scaleControl', 'scrollWheelZoom', 'zoomControl'].some((key) =>
      searchParams.has(key)
    )
  ) return 'uMap';

  if (hostname === 'www.google.com' || hostname === 'maps.google.com') {
    if (pathname === '/maps/d/embed' && searchParams.get('mid')) {
      return 'Google My Maps';
    }
    if (
      (pathname === '/maps/embed' && !!searchParams.get('pb')) ||
      (/^\/maps\/embed\/v1\/(place|view|directions|streetview|search)$/.test(pathname) &&
        !!searchParams.get('key'))
    ) return 'Google Maps';
  }

  if (
    (hostname === 'arcgis.com' || hostname === 'www.arcgis.com' ||
      /^[a-z0-9-]+\.maps\.arcgis\.com$/.test(hostname)) &&
    ((pathname === '/apps/Embed/index.html' &&
      (searchParams.get('webmap') || searchParams.get('appid'))) ||
      (pathname === '/apps/View/index.html' && searchParams.get('appid')))
  ) return 'ArcGIS Online';

  return null;
}
