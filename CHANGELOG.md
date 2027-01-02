# Changelog

## 1.0.0a9 (unreleased)


- Nothing changed yet.


## 1.0.0a8 (2027-01-02)


- Repair `locales/update.py`. It runs from any directory, picks up new texts on
  the first run, and keeps the translations when i18ndude cannot read a file.


## 1.0.0a7 (2026-12-29)


- Show screenshots in the README.
- Ship the example images of a new block with the package: three Unsplash
  photos replace the cat pictures the editor loaded from cataas.com.


## 1.0.0a6 (2026-12-03)

- The block's `feature` and `compact` styles are Aurora variations now:
  `blocksConfig` declares `variations` (Default, Feature, Compact) instead of
  `blockStyle: true`, the editor stores the choice as `variation` and marks
  the wrapper with `data-variation="<id>"`. A theme styling
  `[data-style-block-style="<name>"] .galleryreflist` selects
  `[data-variation="<name>"]` instead. The profile no longer adds entries to
  the editor's `blockStyle` field; upgrade step 1005 removes `feature` and
  `compact` from a `blockStyle` entry that is still there, after upgrading the
  editor's profile to 1015. Requires `plone.blicca.auroraeditor` with upgrade
  step 1015, which moves stored `blockStyle` values to `variation`.
- The nested Reference List's variation field is titled "List layout" in the
  sidebar, so it does not clash with the block's own Variation control.

- The gallery's background style field is now `theme`, the name the editor
  gives it (`block_style_fields` entry `theme`, stored as `theme`, rendered as
  `data-style-theme`). Requires `plone.blicca.auroraeditor` with upgrade step
  1014, which moves stored values on every page; the block needs no migration
  of its own.

- Take the block's styles from the `blockStyle` entry of the editor's
  `block_style_fields` record, which replaces the `block_styles` record. The
  editor now marks the block wrapper with `data-style-block-style="<name>"`
  instead of the class `has--blockStyle--<name>`, so a rule reads
  `[data-style-block-style="<name>"] .galleryreflist`. Requires the editor's
  upgrade step 1012. The upgrade to 1004 runs it where it is missing, keeps
  the styles a site has and adds `feature` and `compact`. A theme styling
  `.has--blockStyle--<name> .galleryreflist` moves its rules to the attribute.
- The upgrade to 1002 no longer imports the editor's `block_styles` record,
  which the editor does not define any more, so it still runs on a site
  that upgrades in order.

- Tests and e2e fixtures store the page body the way the editor now does:
  in the `main` region with `"@type": "plate"`, not in `__somersault__`,
  and keep the region out of `blocks_layout`. Requires
  `plone.blicca.auroraeditor>=2.0.0a1`, whose upgrade step 1011 moves
  stored pages, and plone.restapi 10.3.0.


## 1.0.0a5 (2026-11-30)


- Develop and test against the `@plone/*` packages the editor ships
  (`@plone/cmsui` 1.0.0-alpha.19).


## 1.0.0a4 (2026-11-26)

- Develop and test against the `@plone/*` packages the editor ships
  (`@plone/cmsui` 1.0.0-alpha.15).
- A test fails when a component uses an editor utility class that is in none
  of those packages, since the editor's sheet then lacks it.
- The browser test starts its own Plone through a plone.app.testing layer
  and runs with `uv run --frozen --extra test invoke e2e`. It no longer needs
  a running site, and it uses the shared helpers of `@blicca/aurora-e2e`.

- The editor half is linted: `pnpm lint` fails on literal JSX text and on a
  literal `aria-label`, `alt`, `placeholder` or `title`. A test fails when a
  word the block shows itself does not come from the catalog or lacks its
  German entry. The two canvas notices, the Heading and Text labels and the
  Default and Styling fieldset titles moved into the catalog
  (`locales/en` and `locales/de`), which the bundle now exports for the
  editor. Pre-commit and CI run lint, typecheck and the tests.


## 1.0.0a3 (2026-11-13)

- Take the block's styles from the Aurora editor's block styles, edited in the
  Aurora Editor control panel. The editor now puts the style class on the
  block's wrapper instead of `section.galleryreflist`, so a rule reads
  `.has--blockStyle--<id> .galleryreflist`. The upgrade moves a site's styles
  to the editor's list and removes the `collective.blicca.galleryreflist.styles`
  record.
- The upgrade to 1003 removes what `derico.blicca.gallerysection`, this
  block's predecessor, left on a site: its browser layer, its block add-on
  records and its profile version. Without it every profile import logged a
  skipped add-on and failed the Aurora block add-on diagnostics.


## 1.0.0a2 (2026-11-10)

- Keep the caret in place when typing in the middle of the heading or the
  text; it jumped to the end after the first key.


## 1.0.0a1 (2026-11-09)

- Hide upgrade profiles from the add-ons control panel while keeping them
  available to GenericSetup migrations.

- Initial release: the Gallery Reference List block, a heading, a text and a
  Reference List composed into one block, with registrable styles. An empty
  styles record hides the Style control, also on a block that stored a style.
- Restore the plonecli scaffold files: `upgrades/base.py`,
  `upgrades/1001/.gitkeep` and the view and vocabulary tests.
