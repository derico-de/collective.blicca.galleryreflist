# collective.blicca.galleryreflist

A **Gallery Reference List** block for the Aurora editor in [Plone](https://plone.org) Blicca.
Blicca is the former Plone Classic UI. One block holds a heading, a text and a
list of hand-picked content items, so an author inserts a whole gallery section
in one step instead of building it from three blocks. It brings two
variations of its own, Feature and Compact.

Typical uses:

- a "Our partners" or "Case studies" section with an introduction;
- a picture gallery with a heading and a few words above it;
- the same section in several looks across a site, through its variations.

The block needs [plone.blicca.auroraeditor](https://github.com/derico-de/plone.blicca.auroraeditor)
and [collective.blicca.referencelist](https://github.com/collective/collective.blicca.referencelist),
whose list and content picker it nests. The block's `@type` is
`plone-collective.galleryreflist`.

## Screenshots

The three variations on a page:

![Gallery sections in the Default, Feature and Compact variation](https://raw.githubusercontent.com/derico-de/collective.blicca.galleryreflist/main/docs/screenshots/variations.jpg)

The block in the editor, with three pages picked as references:

![A gallery section in the Feature variation on the editor canvas and its settings in the sidebar](https://raw.githubusercontent.com/derico-de/collective.blicca.galleryreflist/main/docs/screenshots/editor.jpg)

## Features

- **Ready on insert.** A new block starts with an example heading, an example
  text and three example images, so the author sees the finished section at
  once.
- **Examples that stay out of the page.** The example images exist on the
  editor canvas only and are never saved. They ship with the package, so the
  editor loads nothing from another site. They disappear as soon as references
  are picked. The heading and text are ordinary saved content, so an author
  replaces them.
- **The real Reference List.** List layout, Link items and the content picker
  are the Reference List's own fields, its templates apply, and its item
  lookup keeps the list current.
- **Variations.** The block offers the editor's Variation control with
  Default, Feature and Compact, which its stylesheet dresses.
- **Block width and theme** come from the editor's regular block styling
  controls.

## Requirements

- Plone 6.0 or later
- `plone.blicca.auroraeditor`
- `collective.blicca.referencelist`

The JavaScript bundle is committed to the package. No Node is needed at install
time.

## Installation

Add the package to your project's dependencies:

```toml
# pyproject.toml
dependencies = [
    "collective.blicca.galleryreflist",
]
```

Then install **Collective Blicca Galleryreflist** from Plone's Add-ons control
panel, or apply the `collective.blicca.galleryreflist:default` profile. It
installs the Reference List along with it. Uninstalling removes the block
registration again.

## Using the block

Insert the **Gallery reference list** block in the Aurora editor. Type the
heading and the text right on the canvas, and fill in the rest in the sidebar.

| Field | What it does |
|---|---|
| Variation | `Default`, `Feature` or `Compact`, the editor's own control for the block |
| List layout | The nested Reference List's variation: `Default`, `Summary` or `Grid` |
| Link items | On by default: each card links to its item |
| References | The picked items, in order |
| Block width | The editor's width control |
| Theme | A theme, if the site offers some |

Rules worth knowing:

- Heading and text are plain text fields, with no bold or links.
- Visitors see no gallery until references are picked. An empty heading or text
  is left out of the page.
- Item titles without a list headline are `h3`, the same level as the block's
  heading.

## Variations

The block declares three Aurora variations in its `blocksConfig`: `default`
(Default), `feature` (Feature) and `compact` (Compact). They change only the
look and have no template. The editor shows them as the block's Variation
control and stores the chosen id as `variation` on the block.

The editor puts `data-variation="<id>"` on the block's wrapper, on the public
page and on the canvas alike. `galleryreflist-block.css` styles Feature and
Compact by it, and a theme adds rules for them the same way:

```css
[data-variation="feature"] .galleryreflist {
  background: #e7f0e4;
}
```

The Reference List's own Variation (`Default`, `Summary`, `Grid`) is the
List layout field and is stored in the nested gallery.

The block's own words go through the bundle's catalog (`bundle-src/locales`),
variation titles included.

## Rendered markup

```html
<div class="block block-plone-collective-galleryreflist …" data-variation="feature">
  <section class="galleryreflist">
    <div class="block block-h3 …"><h3 id="…">Heading</h3></div>   <!-- only with a heading -->
    <div class="block block-p …"><p>Text</p></div>                <!-- only with a text -->
    <div class="block block-plone-collective-referencelist …">    <!-- only with references -->
      <div class="referencelist variation-summary">…</div>
    </div>
  </section>
</div>
```

The wrapper is the editor's, with its width, theme and variation attributes. The
nested blocks use the regular block classes, so the site's heading and text
styles apply. The list inside is the Reference List's own markup. The canvas
wraps the heading and text the same way, with an input in place of the words.

## How it works

The block stores its children the way a container block does:

```json
{
  "@type": "plone-collective.galleryreflist",
  "variation": "feature",
  "blocks": {
    "heading": { "type": "h3", "children": [{ "text": "…" }] },
    "text": { "type": "p", "children": [{ "text": "…" }] },
    "gallery": {
      "@type": "plone-collective.referencelist",
      "variation": "grid",
      "references": []
    }
  },
  "blocks_layout": { "items": ["heading", "text", "gallery"] }
}
```

The Reference List's transformers follow the nested `blocks`, so references are
resolved and stripped as they are on a standalone list. The sidebar reaches the
nested list's fields by dotted path, `blocks.gallery.variation`.

## Development

The JavaScript build output is committed into
`src/collective/blicca/galleryreflist/static/`. Rebuild and commit it whenever
`bundle-src/src/` changes.

```bash
cd bundle-src
pnpm install
pnpm build        # writes ../src/collective/blicca/galleryreflist/static/galleryreflist-block.{js,css,js.map}
pnpm test         # reads the built bundle, so build first; needs the Reference List checkout beside this one
pnpm typecheck
```

```bash
uv run --extra test pytest
```

`e2e/` drives the block with playwright-core, from inserting it to the published
page. The suite starts its own Plone through the `E2E_TESTING` layer in
`testing.py` (the Aurora editor's browser base with this add-on and
`collective.blicca.referencelist` installed) and builds and removes its fixture
there. It needs node, pnpm and Chrome or Chromium.

```bash
uv run --frozen --extra test invoke e2e
```

The task installs `e2e/`'s dependencies, runs `tests/test_e2e.py` and writes the
output to `var/test-logs/`. `AURORA_E2E_CHROMIUM` names the browser executable
when it is not `/usr/bin/google-chrome` or `/usr/bin/chromium`.

Every change to a GenericSetup profile XML file needs an upgrade step, even in
an alpha release. Scaffold it with `plonecli add upgrade_step`.

## License

GPL-2.0-or-later, except for the photos.

The photos come from [Unsplash](https://unsplash.com). They are cropped and
resized, and stay under the [Unsplash License](https://unsplash.com/license).

| Photo | Photographer | Used in |
|---|---|---|
| [Lake](https://unsplash.com/photos/GA09PKfRIQY) | Adam Vradenburg | example image |
| [Forest](https://unsplash.com/photos/H8vhhepiiaU) | Maksim Shutov | example image |
| [Coast](https://unsplash.com/photos/LmTgQa7pqw0) | Peter Mason | example image |
| [Lighthouse](https://unsplash.com/photos/l5b_Jd8Ttfg) | Courtney Corlew | screenshots |
| [Bridge](https://unsplash.com/photos/-mK2fgnHQ0Y) | Fabien TWB | screenshots |
| [Vineyard](https://unsplash.com/photos/0AgtPoAARtE) | Dan Meyers | screenshots |

## Author

Maik Derstappen, [derico.de](https://derico.de), <md@derico.de>
