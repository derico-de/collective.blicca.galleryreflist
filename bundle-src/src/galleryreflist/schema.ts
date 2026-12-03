/**
 * The sidebar form. The gallery's fields are the Reference List's own schema
 * properties, keyed by dotted path: the form reads and writes them inside the
 * nested child, and the widgets never know.
 */
import config from '@plone/registry';

import { translate } from '../i18n';
import { REFERENCELIST_BLOCK_TYPE, type GalleryReflistData } from './data';

const GALLERY_FIELDS = ['variation', 'linkItems', 'references'];
const STYLING_FIELDS = ['blockWidth', 'theme'];

const galleryPath = (name: string) => `blocks.gallery.${name}`;

// The editor's own Variation control is the block's; the nested list's choice needs another name.
const withOwnTitle = (name: string, property: unknown) =>
  name === 'variation'
    ? { ...(property as object), title: translate('galleryreflist.field.list_variation') }
    : property;

function referenceListProperties(formData: GalleryReflistData) {
  const entry = (config as any).blocks?.blocksConfig?.[REFERENCELIST_BLOCK_TYPE];
  const schema = entry?.blockSchema?.({ formData: formData.blocks?.gallery ?? {} });
  return (schema?.properties ?? {}) as Record<string, unknown>;
}

export function GalleryReflistSchema({ formData = {} }: { formData?: GalleryReflistData } = {}) {
  const inherited = referenceListProperties(formData);
  const gallery = GALLERY_FIELDS.filter((name) => name in inherited);
  const styling = STYLING_FIELDS.filter((name) => name in inherited);
  return {
    title: 'Gallery reference list',
    fieldsets: [
      {
        id: 'default',
        title: translate('galleryreflist.fieldset.default'),
        fields: gallery.map(galleryPath),
      },
      { id: 'styling', title: translate('galleryreflist.fieldset.styling'), fields: styling },
    ],
    properties: {
      ...Object.fromEntries(gallery.map((name) => [galleryPath(name), withOwnTitle(name, inherited[name])])),
      ...Object.fromEntries(styling.map((name) => [name, inherited[name]])),
    },
    required: [],
  };
}

export default GalleryReflistSchema;
