import { useState } from 'react';
import { Editor, Transforms } from 'slate';
import { ReactEditor, useFocused, useSelected } from 'slate-react';
import { MeatballMenu } from '@components/MeatballMenu/MeatballMenu.tsx';
import { IframeModal } from '@components/InsertEventButton/IframeModal.tsx';
import { isSafeIframeUrl } from '@lib/slate/iframe.ts';
import type { Translations } from '@ty/Types.ts';
import type { AVAEditor, IframeElement } from '@ty/slate.ts';
import '@components/EmbeddedEvent/EmbeddedEvent.css';
import './EmbeddedIframe.css';

interface Props {
  element: IframeElement;
  i18n: Translations;
  editor?: AVAEditor;
}

const IframeSummary: React.FC<Props> = ({ element, i18n }) => (
  <>
    <strong>{element.embedTitle?.trim() || i18n.t['Untitled iFrame']}</strong>
    <span>
      {isSafeIframeUrl(element.url)
        ? new URL(element.url).hostname
        : i18n.t['Invalid embed URL']}
    </span>
  </>
);

const EditableIframe: React.FC<Props & { editor: AVAEditor }> = ({
  element,
  i18n,
  editor,
}) => {
  const [showModal, setShowModal] = useState(false);
  const selected = useSelected();
  const focused = useFocused();
  const { t } = i18n;

  return (
    <div
      className={`embedded-event embedded-iframe${selected && focused ? ' selected' : ''}`}
      contentEditable={false}
    >
      <IframeSummary element={element} i18n={i18n} />
      <MeatballMenu
        row={{}}
        aria-label={t['iFrame options']}
        buttons={[
          { label: t['Edit'], onClick: () => setShowModal(true) },
          {
            label: t['Delete'],
            onClick: () =>
              Transforms.removeNodes(editor, {
                at: ReactEditor.findPath(editor, element),
              }),
          },
        ]}
      />
      {showModal && (
        <IframeModal
          i18n={i18n}
          initialValue={element}
          clearModal={() => setShowModal(false)}
          onSubmit={(node) => {
            const path = ReactEditor.findPath(editor, element);
            const {
              url,
              title,
              embedTitle,
              description,
              height,
              aspectRatio,
              allowFullscreen,
            } = node;
            Editor.withoutNormalizing(editor, () => {
              Transforms.unsetNodes(editor, ['height', 'aspectRatio'], { at: path });
              Transforms.setNodes(
                editor,
                {
                  url,
                  title,
                  embedTitle,
                  description,
                  allowFullscreen,
                  ...(height ? { height } : {}),
                  ...(aspectRatio ? { aspectRatio } : {}),
                },
                { at: path }
              );
            });
            setShowModal(false);
          }}
        />
      )}
    </div>
  );
};

export const EmbeddedIframe: React.FC<Props> = (props) =>
  props.editor ? (
    <EditableIframe {...props} editor={props.editor} />
  ) : (
    <div className='embedded-event embedded-iframe' contentEditable={false}>
      <IframeSummary element={props.element} i18n={props.i18n} />
    </div>
  );
