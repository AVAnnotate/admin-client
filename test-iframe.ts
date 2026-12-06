import assert from 'node:assert/strict';
import { test } from 'node:test';
import { JSDOM } from 'jsdom';
import { parseIframe, parseIframeInput } from './src/lib/slate/iframe.ts';

const document = new JSDOM('').window.document;
const parse = (markup: string) => parseIframe(markup, document, 'Embedded content');

test('parses example providers and preserves supported sizing', () => {
  const cases = [
    ['https://jsapi.maps.arcgis.com/apps/mapviewer/index.html?webmap=180fb4ca13e4477bb6a5f87ccefe1575', 'height="500"', { height: 500 }],
    ['https://www.youtube.com/embed/M7lc1UVf-VE', 'style="width: 100%; aspect-ratio: 16 / 9; border: 0;"', { aspectRatio: '16 / 9' }],
    ['https://tally.so/embed/3lB5BX', 'height="500"', { height: 500 }],
    ['https://calendly.com/YOUR_USERNAME/YOUR_EVENT', 'height="700"', { height: 700 }],
    ['https://public.tableau.com/views/DeveloperSuperstore/Overview?:embed=yes', 'height="750"', { height: 750 }],
  ] as const;
  for (const [url, size, expected] of cases) {
    const result = parse(`<iframe src="${url}" title="Example" ${size} allowfullscreen></iframe>`);
    assert.deepEqual(result, {
      node: {
        type: 'iframe', url, title: 'Example', ...expected,
        allowFullscreen: true, children: [{ text: '' }],
      },
    });
  }
});

test('uses defaults and discards untrusted iframe attributes', () => {
  const result = parse('<iframe src="https://example.com" srcdoc="<script>evil()</script>" onload="evil()" allow="camera" sandbox="allow-same-origin"></iframe>');
  assert.deepEqual(result, {
    node: {
      type: 'iframe', url: 'https://example.com', title: 'Embedded content',
      height: 500, allowFullscreen: false, children: [{ text: '' }],
    },
  });
  assert.deepEqual(JSON.parse(JSON.stringify(result)), result);
});

test('rejects invalid snippets, URLs, and dimensions', () => {
  for (const markup of [
    '',
    '<iframe src="https://example.com"></iframe><script>alert(1)</script>',
    '<iframe src="https://example.com"></iframe><iframe src="https://example.com"></iframe>',
    '<iframe src="https://example.com">unexpected content</iframe>',
  ]) assert.deepEqual(parse(markup), { error: 'markup' });

  for (const url of ['', '/relative', 'http://example.com', 'javascript:alert(1)', 'https://user:password@example.com']) {
    assert.deepEqual(parse(`<iframe src="${url}"></iframe>`), { error: 'url' });
  }
  for (const size of ['height="0"', 'height="2001"', 'height="50%"', 'style="aspect-ratio: 16 / 0"', 'style="height: calc(100vh)"']) {
    assert.deepEqual(parse(`<iframe src="https://example.com" ${size}></iframe>`), { error: 'size' });
  }
});

test('accepts HTTPS URLs and preserves iframe settings when editing', () => {
  const parsed = parse('<iframe src="https://example.com/old" title="Video" style="aspect-ratio: 16 / 9" allowfullscreen></iframe>');
  assert.ok('node' in parsed);
  const result = parseIframeInput('https://example.com/new', document, 'Embedded content', parsed.node);
  assert.deepEqual(result, {
    node: { ...parsed.node, url: 'https://example.com/new' },
  });
  assert.deepEqual(parseIframeInput('https://example.com', document, 'Embedded content'), {
    node: {
      type: 'iframe', url: 'https://example.com', title: 'Embedded content',
      height: 500, allowFullscreen: false, children: [{ text: '' }],
    },
  });
  assert.deepEqual(parseIframeInput('http://example.com', document, 'Embedded content'), { error: 'url' });
});
