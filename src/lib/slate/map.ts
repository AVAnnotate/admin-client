export type MapProvider =
  | 'OpenStreetMap'
  | 'uMap'
  | 'Google Maps'
  | 'Google My Maps'
  | 'ArcGIS Online';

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
    (hostname === 'www.arcgis.com' || /^[a-z0-9-]+\.maps\.arcgis\.com$/.test(hostname)) &&
    pathname === '/apps/Embed/index.html' &&
    (searchParams.get('webmap') || searchParams.get('appid'))
  ) return 'ArcGIS Online';

  return null;
}
