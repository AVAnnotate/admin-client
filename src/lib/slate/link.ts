import { Editor, Path, Range, Text, Transforms } from 'slate';

export const applyLink = (editor: Editor, url: string) => {
  const selection = editor.selection;
  Editor.addMark(editor, 'link', url);

  if (selection && Range.isExpanded(selection)) {
    Transforms.collapse(editor, { edge: 'end' });
    Editor.removeMark(editor, 'link');
  }
};

export const withLinkBoundaries = <T extends Editor>(editor: T): T => {
  const { insertText, insertBreak } = editor;

  editor.insertText = (text) => {
    const { selection } = editor;
    if (selection && Range.isCollapsed(selection) && editor.marks === null) {
      const [leaf, path] = Editor.leaf(editor, selection.anchor);
      if (
        'link' in leaf &&
        typeof leaf.link === 'string' &&
        selection.anchor.offset === leaf.text.length
      ) {
        const next = Editor.next(editor, { at: path, match: Text.isText });
        const continues =
          next &&
          Path.equals(Path.parent(path), Path.parent(next[1])) &&
          Text.isText(next[0]) &&
          'link' in next[0] &&
          next[0].link === leaf.link;
        if (!continues) Editor.removeMark(editor, 'link');
      }
    }
    insertText(text);
  };

  editor.insertBreak = () => {
    const marks = Editor.marks(editor);
    const wasLinked = !!marks && 'link' in marks && !!marks.link;
    insertBreak();
    if (wasLinked) Editor.removeMark(editor, 'link');
  };

  return editor;
};
