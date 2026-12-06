import * as Dialog from '@radix-ui/react-dialog';
import { Button } from '@radix-ui/themes';
import { useId, useState } from 'react';
import type { Descendant } from 'slate';
import { SlateInput } from '@components/Formic/SlateInput/SlateInput.tsx';
import { parseIframeInput } from '@lib/slate/iframe.ts';
import { emptyParagraph } from '@lib/slate/index.tsx';
import type { Translations } from '@ty/Types.ts';
import type { IframeElement } from '@ty/slate.ts';

interface Props {
  i18n: Translations;
  clearModal: () => void;
  onSubmit: (node: IframeElement) => void;
  initialValue?: IframeElement;
}

export const IframeModal: React.FC<Props> = ({
  i18n,
  clearModal,
  onSubmit,
  initialValue,
}) => {
  const { t } = i18n;
  const [input, setInput] = useState(initialValue?.url || '');
  const [title, setTitle] = useState(initialValue?.embedTitle || '');
  const [description, setDescription] = useState<Descendant[]>(
    () =>
      initialValue?.description?.length
        ? initialValue.description
        : structuredClone(emptyParagraph)
  );
  const [format, setFormat] = useState('normal');
  const [error, setError] = useState('');
  const errorId = useId();
  const descriptionId = useId();

  const submit = () => {
    const result = parseIframeInput(
      input,
      document,
      t['Embedded content'],
      initialValue
    );
    if ('error' in result) {
      const messages = {
        markup: t['Invalid embed markup'],
        url: t['Invalid embed URL'],
        size: t['Invalid embed size'],
      };
      setError(messages[result.error]);
      return;
    }
    onSubmit({ ...result.node, embedTitle: title.trim(), description });
  };

  return (
    <Dialog.Root
      open
      onOpenChange={(open) => {
        if (!open) clearModal();
      }}
    >
      <Dialog.Overlay className='slate-dialog-overlay' />
      <Dialog.Content
        className='slate-dialog-content'
        onKeyDown={(event) => {
          event.stopPropagation();
          if (
            event.key === 'Enter' &&
            !event.defaultPrevented &&
            event.target instanceof HTMLInputElement
          ) {
            event.preventDefault();
            submit();
          }
        }}
      >
        <Dialog.Title className='slate-dialog-title'>
          {t['Embed iFrame']}
        </Dialog.Title>
        <Dialog.Description>{t['iFrame embed help']}</Dialog.Description>
        <div className='slate-dialog-body'>
          <label>
            {t['iFrame embed code or URL']}
            <textarea
              value={input}
              onChange={(event) => {
                setInput(event.target.value);
                setError('');
              }}
              rows={4}
              required
              aria-invalid={!!error}
              aria-describedby={error ? errorId : undefined}
            />
          </label>
          {error && (
            <p id={errorId} role='alert'>
              {error}
            </p>
          )}
          <label>
            {t['iFrame title (Optional)']}
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
          </label>
          <div role='group' aria-labelledby={descriptionId}>
            <div id={descriptionId}>{t['iFrame description (Optional)']}</div>
            <SlateInput
              ariaLabelledBy={descriptionId}
              initialValue={description}
              onChange={(data, currentFormat) => {
                setDescription(data);
                setFormat(currentFormat);
              }}
              i18n={i18n}
              elementTypes={['blocks', 'marks']}
              currentFormat={format}
              onSetFormat={setFormat}
            />
          </div>
        </div>
        <div className='slate-dialog-close-bar'>
          <Button type='button' className='unstyled' onClick={clearModal}>
            {t['cancel']}
          </Button>
          <Button type='button' className='primary' onClick={submit}>
            {initialValue ? t['save'] : t['Embed']}
          </Button>
        </div>
      </Dialog.Content>
    </Dialog.Root>
  );
};
