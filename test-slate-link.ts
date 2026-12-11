import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createEditor, Editor, Element, Transforms } from 'slate';
import { applyLink, withLinkBoundaries } from './src/lib/slate/link.ts';

const editorWithSelection = (backwards = false) => {
  const editor = createEditor();
  editor.children = [
    { type: 'paragraph', children: [{ text: 'alpha beta gamma' }] },
  ];
  const start = { path: [0, 0], offset: 6 };
  const end = { path: [0, 0], offset: 10 };
  Transforms.select(editor, {
    anchor: backwards ? end : start,
    focus: backwards ? start : end,
  });
  return editor;
};

test('links only the selected text and leaves subsequent typing unlinked', () => {
  for (const backwards of [false, true]) {
    const editor = editorWithSelection(backwards);
    applyLink(editor, 'https://example.com');
    editor.insertText('new');
    assert.deepEqual(editor.children, [
      {
        type: 'paragraph',
        children: [
          { text: 'alpha ' },
          { text: 'beta', link: 'https://example.com' },
          { text: 'new gamma' },
        ],
      },
    ]);
  }
});

test('a new paragraph after a link does not inherit the link', () => {
  const editor = editorWithSelection();
  applyLink(editor, 'https://example.com');
  editor.insertBreak();
  editor.insertText('new');
  assert.deepEqual(editor.children, [
    {
      type: 'paragraph',
      children: [
        { text: 'alpha ' },
        { text: 'beta', link: 'https://example.com' },
      ],
    },
    { type: 'paragraph', children: [{ text: 'new gamma' }] },
  ]);
});

test('typing after returning to a link boundary does not extend the link', () => {
  const editor = withLinkBoundaries(editorWithSelection());
  applyLink(editor, 'https://example.com');
  Transforms.select(editor, { path: [0, 1], offset: 2 });
  Transforms.select(editor, { path: [0, 1], offset: 4 });
  editor.insertText('new');
  assert.deepEqual(editor.children, [
    {
      type: 'paragraph',
      children: [
        { text: 'alpha ' },
        { text: 'beta', link: 'https://example.com' },
        { text: 'new gamma' },
      ],
    },
  ]);
});

test('typing within a link retains the link', () => {
  const editor = withLinkBoundaries(editorWithSelection());
  applyLink(editor, 'https://example.com');
  Transforms.select(editor, { path: [0, 1], offset: 2 });
  editor.insertText('new');
  assert.ok(Element.isElement(editor.children[0]));
  assert.deepEqual(editor.children[0].children[1], {
    text: 'benewta',
    link: 'https://example.com',
  });
});

test('a formatting boundary inside one link does not end the link', () => {
  const editor = withLinkBoundaries(editorWithSelection());
  applyLink(editor, 'https://example.com');
  Transforms.select(editor, {
    anchor: { path: [0, 1], offset: 0 },
    focus: { path: [0, 1], offset: 2 },
  });
  Editor.addMark(editor, 'bold', true);
  Transforms.select(editor, { path: [0, 1], offset: 1 });
  Transforms.select(editor, { path: [0, 1], offset: 2 });
  editor.insertText('X');
  assert.ok(Element.isElement(editor.children[0]));
  assert.deepEqual(editor.children[0].children[1], {
    text: 'beX',
    link: 'https://example.com',
    bold: true,
  });
});

test('typing after a new line inside a link is not linked', () => {
  const editor = withLinkBoundaries(editorWithSelection());
  applyLink(editor, 'https://example.com');
  Transforms.select(editor, { path: [0, 1], offset: 2 });
  editor.insertBreak();
  editor.insertText('new');
  assert.deepEqual(editor.children, [
    {
      type: 'paragraph',
      children: [
        { text: 'alpha ' },
        { text: 'be', link: 'https://example.com' },
      ],
    },
    {
      type: 'paragraph',
      children: [
        { text: 'new' },
        { text: 'ta', link: 'https://example.com' },
        { text: ' gamma' },
      ],
    },
  ]);
});

test('explicitly starting a link at the cursor remains supported', () => {
  const editor = withLinkBoundaries(editorWithSelection());
  Transforms.collapse(editor, { edge: 'end' });
  applyLink(editor, 'https://example.com');
  editor.insertText('new');
  assert.ok(Element.isElement(editor.children[0]));
  assert.deepEqual(editor.children[0].children[1], {
    text: 'new',
    link: 'https://example.com',
  });
});
