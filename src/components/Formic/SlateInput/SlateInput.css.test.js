import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { JSDOM } from 'jsdom';

test('dialog styles leave formatted Slate paragraphs in normal text flow', () => {
  const css = readFileSync(new URL('./SlateInput.css', import.meta.url), 'utf8');
  const dom = new JSDOM(`
    <style>${css}</style>
    <div class="slate-form" style="font-weight: 400">
      <div class="slate-dialog-content">
        <p id="message">Map embed help</p>
        <div class="formic-form-textarea" contenteditable="true">
          <p data-slate-node="element">
            <span>Text </span><span><b>bold </b></span><span><a href="https://example.com">link</a></span><span>.</span>
          </p>
          <p data-slate-node="element"><span>Another paragraph</span></p>
        </div>
      </div>
    </div>
  `);
  const { document, getComputedStyle } = dom.window;
  for (const paragraph of document.querySelectorAll('[data-slate-node="element"]')) {
    assert.equal(getComputedStyle(paragraph).display, 'block');
    assert.notEqual(getComputedStyle(paragraph).fontWeight, '600');
  }
  assert.equal(getComputedStyle(document.querySelector('#message')).display, 'flex');
  assert.equal(getComputedStyle(document.querySelector('#message')).fontWeight, '600');
  dom.window.close();
});
