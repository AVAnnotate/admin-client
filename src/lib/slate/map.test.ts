import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { getMapProvider } from './map.ts';

test('accepts supported provider embed URLs with their display parameters', () => {
  const examples = [
    ['https://www.openstreetmap.org/export/embed.html?bbox=-1%2C50%2C0%2C51&layer=mapnik', 'OpenStreetMap'],
    ['https://umap.openstreetmap.fr/en/map/example_123?scaleControl=false&datalayers=42#6/1/2', 'uMap'],
    ['https://www.google.com/maps/embed?pb=!1m2!2m1', 'Google Maps'],
    ['https://www.google.com/maps/embed/v1/place?key=example&q=Paris', 'Google Maps'],
    ['https://www.google.com/maps/d/embed?mid=abc&ehbc=2E312F', 'Google My Maps'],
    ['https://example.maps.arcgis.com/apps/Embed/index.html?webmap=abc&extent=1,2,3,4', 'ArcGIS Online'],
    ['https://www.arcgis.com/apps/Embed/index.html?appid=abc', 'ArcGIS Online'],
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
    'https://www.google.com/maps/embed',
  ];
  for (const url of examples) assert.equal(getMapProvider(url), null, url);
});
