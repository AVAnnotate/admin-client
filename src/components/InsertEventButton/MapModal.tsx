import * as Dialog from '@radix-ui/react-dialog';
import { Button } from '@radix-ui/themes';
import { useId, useState } from 'react';
import { getMapEmbedUrl } from '@lib/slate/map.ts';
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
  const [attempted, setAttempted] = useState(false);
  const urlErrorId = useId();
  const titleErrorId = useId();
  const { t } = i18n;
  const urlInvalid = attempted && !getMapEmbedUrl(url);
  const titleInvalid = attempted && !title.trim();

  const submit = () => {
    setAttempted(true);
    const embedUrl = getMapEmbedUrl(url);
    if (!embedUrl || !title.trim()) return;
    onSubmit({ url: embedUrl, title: title.trim() });
  };

  return (
    <Dialog.Root open onOpenChange={(open) => { if (!open) clearModal(); }}>
      <Dialog.Overlay className='slate-dialog-overlay' />
      <Dialog.Content
        className='slate-dialog-content'
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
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
            {t['Map title']}
            <input
              required
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              aria-invalid={titleInvalid}
              aria-describedby={titleInvalid ? titleErrorId : undefined}
            />
          </label>
          {titleInvalid && <p id={titleErrorId} role='alert'>{t['Map title error']}</p>}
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
