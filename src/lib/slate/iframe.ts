import type { IframeElement } from '../../types/slate.ts';

export type IframeParseResult =
  | { node: IframeElement }
  | { error: 'markup' | 'url' | 'size' };

export const isSafeIframeUrl = (value: string): boolean => {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password;
  } catch {
    return false;
  }
};

export const parseIframe = (
  markup: string,
  document: Document,
  defaultTitle: string
): IframeParseResult => {
  const template = document.createElement('template');
  template.innerHTML = markup;
  const nodes = Array.from(template.content.childNodes).filter(
    (node) => node.nodeType !== 3 || node.textContent?.trim()
  );
  if (
    nodes.length !== 1 ||
    nodes[0].nodeType !== 1 ||
    (nodes[0] as Element).tagName !== 'IFRAME' ||
    nodes[0].textContent?.trim()
  ) {
    return { error: 'markup' };
  }

  const frame = nodes[0] as HTMLIFrameElement;
  const url = frame.getAttribute('src')?.trim() || '';
  if (!isSafeIframeUrl(url)) return { error: 'url' };

  const style = frame.getAttribute('style') || '';
  const declarations = style.split(';').map((part) => part.trim());
  const property = (name: string) => {
    const declaration = declarations.find((part) =>
      new RegExp(`^${name}\\s*:`, 'i').test(part)
    );
    return declaration?.slice(declaration.indexOf(':') + 1).trim();
  };

  const rawHeight = frame.getAttribute('height')?.trim() || property('height');
  const rawRatio = property('aspect-ratio');
  let height: number | undefined;
  let aspectRatio: string | undefined;

  if (rawHeight) {
    const match = /^(\d+)(?:px)?$/i.exec(rawHeight);
    height = match ? Number(match[1]) : undefined;
    if (!height || height > 2000) return { error: 'size' };
  }
  if (rawRatio) {
    const match = /^(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)$/.exec(rawRatio);
    if (!match) return { error: 'size' };
    const width = Number(match[1]);
    const ratioHeight = Number(match[2]);
    if (!width || !ratioHeight || width > 10000 || ratioHeight > 10000) {
      return { error: 'size' };
    }
    aspectRatio = `${width} / ${ratioHeight}`;
  }
  if (!height && !aspectRatio) height = 500;

  return {
    node: {
      type: 'iframe',
      url,
      title: frame.getAttribute('title')?.trim() || defaultTitle,
      ...(height ? { height } : {}),
      ...(aspectRatio ? { aspectRatio } : {}),
      allowFullscreen: frame.hasAttribute('allowfullscreen'),
      children: [{ text: '' }],
    },
  };
};

export const parseIframeInput = (
  input: string,
  document: Document,
  defaultTitle: string,
  existing?: IframeElement
): IframeParseResult => {
  const value = input.trim();
  if (value.startsWith('<')) return parseIframe(value, document, defaultTitle);
  if (!isSafeIframeUrl(value)) return { error: 'url' };
  return {
    node: {
      ...(existing || {
        type: 'iframe',
        title: defaultTitle,
        height: 500,
        allowFullscreen: false,
        children: [{ text: '' }],
      }),
      url: value,
    },
  };
};
