import { useState } from 'react';
import { Transforms } from 'slate';
import { ReactEditor, useFocused, useSelected } from 'slate-react';
import { MeatballMenu } from '@components/MeatballMenu/MeatballMenu.tsx';
import { MapModal } from '@components/InsertEventButton/MapModal.tsx';
import { getMapProvider } from '@lib/slate/map.ts';
import type { Translations } from '@ty/Types.ts';
import type { AVAEditor, SlateMapElement } from '@ty/slate.ts';
import './EmbeddedMap.css';

interface Props {
  element: SlateMapElement;
  i18n: Translations;
  editor?: AVAEditor;
}

const EditableMap: React.FC<Props & { editor: AVAEditor }> = ({ element, i18n, editor }) => {
  const [showModal, setShowModal] = useState(false);
  const selected = useSelected();
  const focused = useFocused();
  const { t } = i18n;

  return (
    <div className={`embedded-event embedded-map${selected && focused ? ' selected' : ''}`} contentEditable={false}>
      <strong>{element.title?.trim() || t['Untitled map']}</strong>
      <span>{getMapProvider(element.url) || t['Unknown map provider']}</span>
      <MeatballMenu
        row={{}}
        aria-label={t['Map options']}
        buttons={[
          { label: t['Edit'], onClick: () => setShowModal(true) },
          {
            label: t['Delete'],
            onClick: () => Transforms.removeNodes(editor, { at: ReactEditor.findPath(editor, element) }),
          },
        ]}
      />
      {showModal && (
        <MapModal
          i18n={i18n}
          initialValue={{ url: element.url, title: element.title, description: element.description }}
          clearModal={() => setShowModal(false)}
          onSubmit={(data) => {
            Transforms.setNodes(editor, data, { at: ReactEditor.findPath(editor, element) });
            setShowModal(false);
          }}
        />
      )}
    </div>
  );
};

export const EmbeddedMap: React.FC<Props> = (props) =>
  props.editor ? (
    <EditableMap {...props} editor={props.editor} />
  ) : (
    <div className='embedded-event embedded-map' contentEditable={false}>
      <strong>{props.element.title?.trim() || props.i18n.t['Untitled map']}</strong>
      <span>{getMapProvider(props.element.url) || props.i18n.t['Unknown map provider']}</span>
    </div>
  );
