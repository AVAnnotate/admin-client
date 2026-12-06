import {
  RichTextInput,
  SelectInput,
  TextInput,
} from '@components/Formic/index.tsx';
import type { FormPage, Page, ProjectData, Translations } from '@ty/Types.ts';
import { Form, Formik, useFormikContext } from 'formik';
import './PageForm.css';
import { BottomBar } from '@components/BottomBar/BottomBar.tsx';
import { Button } from '@radix-ui/themes';
import { useEffect, useMemo } from 'react';
import { InsertButton } from '@components/InsertEventButton/index.ts';
import { emptyParagraph } from '@lib/slate/index.tsx';
import { FileEarmarkText } from 'react-bootstrap-icons';

const defaultPage: FormPage = {
  content: emptyParagraph,
  title: '',
  parent: undefined,
  autogenerate: {
    enabled: false,
    type: 'custom',
  },
};

interface Props {
  i18n: Translations;
  page?: Page;
  uuid?: string;
  onSubmit: (page: FormPage) => Promise<any>;
  project: ProjectData;
}

const FormContents: React.FC<Props> = (props) => {
  const { t } = props.i18n;
  const { isSubmitting, setFieldValue, values } = useFormikContext();

  const hasTitle = useMemo(() => !!(values as FormPage).title, [values]);

  const parentPageOptions: { label: string; value: string | undefined }[] =
    useMemo(
      () => [
        { label: t['No Parent'], value: undefined },
        ...Object.keys(props.project.pages)
          .filter((uuid) => uuid !== props.uuid)
          .map((uuid) => {
            const page = props.project.pages![uuid];
            return {
              label: page.title,
              value: uuid,
            };
          }),
      ],
      [props.uuid, props.project.pages]
    );

  // Radix UI seems to use the label as the value when an undefined value
  // is provided. We have to get around this by watching the "No Parent"
  // value and returning the form state to undefined when it's found.
  useEffect(() => {
    const parentValue = (values as FormPage).parent;
    if (parentValue && parentValue === 'No Parent') {
      setFieldValue('parent', undefined);
    }
  }, [(values as FormPage).parent]);

  return (
    <Form className='page-form'>
      <div className='page-form-body'>
        <div className='top-config-bar'>
          <div className='top-config-bar-icon'>
            <FileEarmarkText size={32} />
          </div>
          <div>
            <TextInput
              label={t['Title']}
              name='title'
              required
              aria-label='Edit Title'
            />
          </div>
          <div>
            <SelectInput
              label={t['Parent Page']}
              name='parent'
              options={parentPageOptions}
              required
              aria-label='set parent page'
            />
          </div>
        </div>
        <RichTextInput
          className='page-content-editor'
          elementTypes={['blocks', 'marks', 'images', 'iframes']}
          i18n={props.i18n}
          name='content'
          project={props.project}
        >
          <InsertButton i18n={props.i18n} project={props.project} />
        </RichTextInput>
      </div>
      <BottomBar>
        <div className='bottom-bar-flex'>
          <Button
            className='cancel-button outline'
            onClick={() => history.back()}
            type='button'
            variant='outline'
          >
            {t['cancel']}
          </Button>
          <Button
            className='save-button primary'
            disabled={!hasTitle || isSubmitting}
            type='submit'
          >
            {t['save']}
          </Button>
        </div>
      </BottomBar>
    </Form>
  );
};

export const PageForm: React.FC<Props> = (props) => {
  return (
    <Formik initialValues={props.page || defaultPage} onSubmit={props.onSubmit}>
      <FormContents {...props} />
    </Formik>
  );
};
