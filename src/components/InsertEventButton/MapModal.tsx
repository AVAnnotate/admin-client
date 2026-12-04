import * as Dialog from '@radix-ui/react-dialog';
import { Button } from '@radix-ui/themes';
import { useId, useState } from 'react';
import type { Descendant } from 'slate';
import { SlateInput } from '@components/Formic/SlateInput/SlateInput.tsx';
import { getMapEmbedUrl } from '@lib/slate/map.ts';
import { emptyParagraph } from '@lib/slate/index.tsx';
import type { Translations } from '@ty/Types.ts';
import type { SlateMapData } from '@ty/slate.ts';

interface Props {
  i18n: Translations;
  clearModal: () => void;
  onSubmit: (data: SlateMapData) => void;
  initialValue?: SlateMapData;
}

export const MapModal: React.FC<Props> = ({ i18n, clearModal, onSubmit, initialValue }) => {
  const [url, setUrl] = useState(initialValue?.url ?? '');
  const [title, setTitle] = useState(initialValue?.title ?? '');
  const [description, setDescription] = useState<Descendant[]>(
    () => initialValue?.description?.length ? initialValue.description : structuredClone(emptyParagraph)
  );
  const [currentFormat, setCurrentFormat] = useState('normal');
  const [attempted, setAttempted] = useState(false);
  const urlErrorId = useId();
  const descriptionLabelId = useId();
  const { t } = i18n;
  const urlInvalid = attempted && !getMapEmbedUrl(url);

  const submit = () => {
    setAttempted(true);
    const embedUrl = getMapEmbedUrl(url);
    if (!embedUrl) return;
    onSubmit({ url: embedUrl, title: title.trim(), description });
  };

  return (
    <Dialog.Root open onOpenChange={(open) => { if (!open) clearModal(); }}>
      <Dialog.Overlay className='slate-dialog-overlay' />
      <Dialog.Content
        className='slate-dialog-content'
        onKeyDown={(event) => {
          event.stopPropagation();
          if (
            event.key === 'Enter' &&
            !event.defaultPrevented &&
            event.target instanceof HTMLInputElement &&
            event.target.closest('[role="dialog"]') === event.currentTarget
          ) {
            event.preventDefault();
            submit();
          }
        }}
      >
        <Dialog.Title className='slate-dialog-title'>{t['Embed Map']}</Dialog.Title>
        <Dialog.Description>{t['Map embed help']}</Dialog.Description>
        <div className='slate-dialog-body'>
          <label>
            {t['Map embed URL']}
            <input
              type='text'
              required
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              aria-invalid={urlInvalid}
              aria-describedby={urlInvalid ? urlErrorId : undefined}
            />
          </label>
          {urlInvalid && <p id={urlErrorId} role='alert'>{t['Map URL error']}</p>}
          <label>
            {t['Map title (Optional)']}
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
          </label>
          <div role='group' aria-labelledby={descriptionLabelId}>
            <div id={descriptionLabelId}>{t['Map description (Optional)']}</div>
            <SlateInput
              ariaLabelledBy={descriptionLabelId}
              initialValue={description}
              onChange={(data, format) => {
                setDescription(data);
                setCurrentFormat(format);
              }}
              i18n={i18n}
              elementTypes={['blocks', 'marks']}
              currentFormat={currentFormat}
              onSetFormat={setCurrentFormat}
            />
          </div>
        </div>
        <div className='slate-dialog-close-bar'>
          <Button type='button' className='unstyled' onClick={clearModal}>{t['cancel']}</Button>
          <Button type='button' className='primary' onClick={submit}>
            {initialValue ? t['save'] : t['Embed']}
          </Button>
        </div>
      </Dialog.Content>
    </Dialog.Root>
  );
};
