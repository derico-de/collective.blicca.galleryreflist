/**
 * The words this block shows itself: the sidebar's fieldset titles and the
 * canvas's labels and notices. The gallery fields' own words (titles, hints,
 * choices) are the Reference List's and stay with its catalog, so they are
 * not checked here.
 */
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import config from '@plone/registry';

import referenceListInstall from '../../../collective.blicca.referencelist/bundle-src/src/index';
import GalleryReflistEdit from '../src/galleryreflist/GalleryReflistEdit';
import GalleryReflistSchema from '../src/galleryreflist/schema';
import { GalleryReflistBlockInfo } from '../src/index';
import { locales } from '../src/i18n';
import { editorIn } from './i18n';
import { installUpstreamRegistry } from './upstream-registry';

beforeAll(() => {
  referenceListInstall(installUpstreamRegistry(config as any));
});
afterEach(() => {
  cleanup();
  editorIn('en');
});

type Catalog = Record<string, unknown>;

const entryIn = (catalog: Catalog, key: string): unknown =>
  key.split('.').reduce<unknown>((node, part) => (node as Catalog | undefined)?.[part], catalog);

/** The dotted keys of a nested catalog: `{ a: { b: 'x' } }` gives `['a.b']`. */
const keysOf = (catalog: Catalog, prefix = ''): string[] =>
  Object.entries(catalog).flatMap(([name, value]) =>
    typeof value === 'string' ? [prefix + name] : keysOf(value as Catalog, `${prefix}${name}.`),
  );

/** The words the block's own sidebar fieldsets and its canvas show, in `cimode`. */
function ownWords(): string[] {
  const schema = GalleryReflistSchema();
  const fieldsets = [
    ...schema.fieldsets.map((fieldset) => fieldset.title),
    (schema.properties as any)['blocks.gallery.variation'].title,
  ];
  const { container } = render(<GalleryReflistEdit />);
  const canvas = [
    ...container.querySelectorAll('textarea'),
    ...container.querySelectorAll('.referencelist-notice'),
  ].flatMap((element) => [
    element.getAttribute('aria-label'),
    element.getAttribute('placeholder'),
    element.classList.contains('referencelist-notice') ? element.textContent : null,
  ]);
  return [...fieldsets, ...canvas].filter((word): word is string => Boolean(word));
}

describe('the catalog', () => {
  // i18next's `cimode` answers every lookup with its key, so a word that
  // comes back as anything else never went through `translate()`.
  it('holds a German and an English entry for every word the block shows itself', () => {
    editorIn('cimode');
    const words = ownWords();
    expect(words.length).toBeGreaterThanOrEqual(5);
    expect(words.filter((word) => !word.startsWith('galleryreflist.'))).toEqual([]);
    for (const catalog of [locales.de, locales.en]) {
      expect(words.filter((key) => typeof entryIn(catalog, key) !== 'string')).toEqual([]);
    }
  });

  it('holds the same words in German and English', () => {
    expect(keysOf(locales.de).sort()).toEqual(keysOf(locales.en).sort());
  });

  it('shows the missing Reference List notice in the catalog too', () => {
    editorIn('cimode');
    const blocksConfig = (config as any).blocks.blocksConfig;
    const entry = blocksConfig['plone-collective.referencelist'];
    delete blocksConfig['plone-collective.referencelist'];
    try {
      const { container } = render(<GalleryReflistEdit />);
      const key = container.querySelector('.referencelist-notice')?.textContent ?? '';
      expect(typeof entryIn(locales.de, key)).toBe('string');
    } finally {
      blocksConfig['plone-collective.referencelist'] = entry;
    }
  });
});

describe('the variations', () => {
  const { variations } = GalleryReflistBlockInfo as any;

  it('are default, feature and compact, the default marked', () => {
    expect(variations.map((v: any) => v.id)).toEqual(['default', 'feature', 'compact']);
    expect(variations.filter((v: any) => v.isDefault).map((v: any) => v.id)).toEqual(['default']);
  });

  it('declare no template, so they only change the look', () => {
    expect(variations.filter((v: any) => 'template' in v)).toEqual([]);
  });

  it('have titles in the catalog, in German and English', () => {
    editorIn('cimode');
    const keys = variations.map((v: any) => v.title);
    expect(keys).toEqual(variations.map((v: any) => `galleryreflist.variation.${v.id}`));
    for (const catalog of [locales.de, locales.en]) {
      expect(keys.filter((key: string) => typeof entryIn(catalog, key) !== 'string')).toEqual([]);
    }
  });

  it('show the German titles in a German editor', () => {
    editorIn('de');
    expect(variations.map((v: any) => v.title)).toEqual(['Standard', 'Hervorgehoben', 'Kompakt']);
  });
});
