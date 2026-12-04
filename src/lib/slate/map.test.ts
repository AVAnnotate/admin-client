import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { getMapEmbedUrl, getMapProvider } from './map.ts';

test('accepts supported provider embed URLs with their display parameters', () => {
  const examples = [
    ['https://www.openstreetmap.org/export/embed.html?bbox=-1%2C50%2C0%2C51&layer=mapnik', 'OpenStreetMap'],
    ['https://umap.openstreetmap.fr/en/map/example_123?scaleControl=false&datalayers=42#6/1/2', 'uMap'],
    ['https://www.google.com/maps/embed?pb=!1m2!2m1', 'Google Maps'],
    ['https://www.google.com/maps/embed/v1/place?key=example&q=Paris', 'Google Maps'],
    ['https://www.google.com/maps/d/embed?mid=abc&ehbc=2E312F', 'Google My Maps'],
    ['https://example.maps.arcgis.com/apps/Embed/index.html?webmap=abc&extent=1,2,3,4', 'ArcGIS Online'],
    ['https://www.arcgis.com/apps/Embed/index.html?appid=abc', 'ArcGIS Online'],
    ['https://arcgis.com/apps/View/index.html?appid=6b6a075eca8d4899958fb273710a6806', 'ArcGIS Online'],
    ['https://example.maps.arcgis.com/apps/View/index.html?appid=abc', 'ArcGIS Online'],
  ] as const;
  for (const [url, provider] of examples) assert.equal(getMapProvider(url), provider);
});

test('rejects unsafe URLs, unsupported hosts, and ordinary viewer links', () => {
  const examples = [
    '<iframe src="https://www.google.com/maps/embed?pb=abc"></iframe>',
    'javascript:alert(1)',
    'http://www.openstreetmap.org/export/embed.html?bbox=1,2,3,4',
    'https://www.google.com.evil.example/maps/embed?pb=abc',
    'https://www.google.com@evil.example/maps/embed?pb=abc',
    'https://user@www.google.com/maps/embed?pb=abc',
    'https://www.google.com:444/maps/embed?pb=abc',
    'https://www.google.com/maps/place/Paris',
    'https://www.google.com/maps/d/viewer?mid=abc',
    'https://www.openstreetmap.org/#map=10/1/2',
    'https://www.openstreetmap.org/export/embed.html?bbox=',
    'https://umap.openstreetmap.fr/en/map/example_123',
    'https://another-umap.example/en/map/example_123?scaleControl=false',
    'https://example.maps.arcgis.com/home/webmap/viewer.html?webmap=abc',
    'https://example.maps.arcgis.com/apps/Embed/index.html',
    'https://arcgis.com/apps/View/index.html',
    'https://arcgis.com/apps/View/index.html?appid=',
    'https://arcgis.com/apps/View/index.html?webmap=abc',
    'https://arcgis.com.evil.example/apps/View/index.html?appid=abc',
    'http://arcgis.com/apps/View/index.html?appid=abc',
    'https://www.google.com/maps/embed',
  ];
  for (const url of examples) assert.equal(getMapProvider(url), null, url);
});

test('extracts and validates the URL from iframe embed code', () => {
  const url = 'https://www.google.com/maps/embed?pb=!1m2!2m1&hl=en';
  const googleUrl = 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d50479777.73946916!2d-86.7639734!3d39.44580255207954!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x47900825bc5e0c17%3A0xa3fba1a8410d8507!2sZelgstrasse%2033%2C%208134%20Adliswil%2C%20Switzerland!5e0!3m2!1sen!2sus!4v1796068264969!5m2!1sen!2sus';
  assert.equal(getMapEmbedUrl(`<iframe src="${googleUrl}" width="600" height="450" style="border:0;" allowfullscreen="" loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe>`), googleUrl);
  assert.equal(getMapEmbedUrl(`  <iframe src="${url.replace('&', '&amp;')}" width="600" height="450" allowfullscreen="" loading="lazy"></iframe>  `), url);
  assert.equal(getMapEmbedUrl(`<IFRAME width='600' src='${url}' allowfullscreen></IFRAME>`), url);
  assert.equal(getMapEmbedUrl(` ${url} `), url);
  assert.equal(getMapEmbedUrl('<iframe src="https://evil.example/maps/embed?pb=abc"></iframe>'), null);
  assert.equal(getMapEmbedUrl('<iframe src="https://www.google.com/maps/embed?pb=abc" src="https://evil.example"></iframe>'), null);
  assert.equal(getMapEmbedUrl('<iframe src="https://www.google.com/maps/embed?pb=abc"></iframe><script>alert(1)</script>'), null);
  assert.equal(getMapEmbedUrl('<iframe data-src="https://www.google.com/maps/embed?pb=abc"></iframe>'), null);
  assert.equal(getMapEmbedUrl('https://arcg.is/0OmHjP0'), null);
});

test('accepts ArcGIS View iframe code', () => {
  const url = 'https://arcgis.com/apps/View/index.html?appid=6b6a075eca8d4899958fb273710a6806';
  const iframe = `<iframe width="500" height="400" frameborder="0" scrolling="no" marginheight="0" marginwidth="0"
src="${url}"></iframe>`;
  assert.equal(getMapEmbedUrl(iframe), url);
  assert.equal(getMapEmbedUrl('<iframe src="https://arcgis.com/apps/View/index.html"></iframe>'), null);
});
