import { jsx, jsxs, Fragment } from "react/jsx-runtime";
import { useRef, useState, useLayoutEffect, useEffect } from "react";
import config from "@plone/registry";
import { getI18n } from "react-i18next";
const coast = "" + new URL("examples/coast.jpg", import.meta.url).href;
const forest = "" + new URL("examples/forest.jpg", import.meta.url).href;
const lake = "" + new URL("examples/lake.jpg", import.meta.url).href;
const GALLERYREFLIST_BLOCK_TYPE = "plone-collective.galleryreflist";
const REFERENCELIST_BLOCK_TYPE = "plone-collective.referencelist";
function seededData() {
  return {
    blocks: {
      heading: { type: "h3", children: [{ text: "A heading for this gallery" }] },
      text: { type: "p", children: [{ text: "A few words that introduce the items below." }] },
      gallery: {
        "@type": REFERENCELIST_BLOCK_TYPE,
        variation: "grid",
        headlineTag: "h3",
        references: []
      }
    },
    blocks_layout: { items: ["heading", "text", "gallery"] }
  };
}
const textOf = (node) => (node?.children ?? []).map((leaf) => leaf.text ?? "").join("");
const withText = (node, type, text) => ({
  ...node ?? { type },
  children: [{ text }]
});
const hasReferences = (gallery) => Array.isArray(gallery?.references) && gallery.references.length > 0;
const EXAMPLE_PHOTOS = [lake, forest, coast];
function photoScale(url) {
  const slash = url.lastIndexOf("/");
  return {
    base_path: url.slice(0, slash),
    scales: { preview: { download: url.slice(slash + 1), width: 800, height: 450 } }
  };
}
function placeholderGallery(gallery = {}) {
  const { references: _references, ...rest } = gallery;
  return {
    ...rest,
    linkItems: false,
    items: EXAMPLE_PHOTOS.map((url, index) => ({
      "@id": `#example-${index + 1}`,
      title: `Example item ${index + 1}`,
      description: "Shown until references are picked.",
      image_scales: { image: [photoScale(url)] }
    }))
  };
}
const galleryreflist$1 = { "fieldset": { "default": "Standard", "styling": "Gestaltung" }, "field": { "heading": "Überschrift", "text": "Text", "list_variation": "Listenlayout" }, "note": { "no_referencelist": "Der Block Referenzliste ist nicht verfügbar.", "examples": "Beispielbilder. Wählen Sie Referenzen in der Seitenleiste aus." }, "variation": { "default": "Standard", "feature": "Hervorgehoben", "compact": "Kompakt" } };
const de = {
  galleryreflist: galleryreflist$1
};
const galleryreflist = { "fieldset": { "default": "Default", "styling": "Styling" }, "field": { "heading": "Heading", "text": "Text", "list_variation": "List layout" }, "note": { "no_referencelist": "The Reference List block is not available.", "examples": "Example images. Pick references in the sidebar." }, "variation": { "default": "Default", "feature": "Feature", "compact": "Compact" } };
const en = {
  galleryreflist
};
const locales = { de, en };
function english(key) {
  const found = key.split(".").reduce((node, part) => node?.[part], en);
  return typeof found === "string" ? found : key;
}
const filledIn = (words, values) => words.replace(/\{\{(\w+)\}\}/g, (slot, name) => values[name] ?? slot);
function translate(key, values = {}) {
  const fallback = filledIn(english(key), values);
  const options = { ...values, defaultValue: fallback, interpolation: { escapeValue: false } };
  return getI18n()?.t(key, options) ?? fallback;
}
const stop = (event) => event.stopPropagation();
function InlineField({ value, onChange, label }) {
  const ref = useRef(null);
  const [typed, setTyped] = useState(null);
  const shown = typed ?? value;
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    element.style.height = "auto";
    element.style.height = `${element.scrollHeight}px`;
  }, [shown]);
  return /* @__PURE__ */ jsx(
    "textarea",
    {
      ref,
      className: "galleryreflist-input",
      rows: 1,
      value: shown,
      placeholder: label,
      "aria-label": label,
      onChange: (event) => {
        const text = event.target.value.replace(/[\r\n]+/g, " ");
        setTyped(text);
        onChange(text);
      },
      onBlur: () => setTyped(null),
      onKeyDown: (event) => {
        event.stopPropagation();
        if (event.key === "Enter") event.preventDefault();
      },
      onKeyUp: stop,
      onBeforeInput: stop,
      onPaste: stop,
      onCopy: stop,
      onCut: stop,
      onDrop: stop
    }
  );
}
function Gallery({ gallery }) {
  const entry = config.blocks?.blocksConfig?.[REFERENCELIST_BLOCK_TYPE];
  if (!entry) {
    return /* @__PURE__ */ jsx("p", { className: "referencelist-notice", contentEditable: false, children: translate("galleryreflist.note.no_referencelist") });
  }
  if (hasReferences(gallery)) return /* @__PURE__ */ jsx(entry.edit, { data: gallery });
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(entry.view, { data: placeholderGallery(gallery), isEditMode: true }),
    /* @__PURE__ */ jsx("p", { className: "referencelist-notice", contentEditable: false, children: translate("galleryreflist.note.examples") })
  ] });
}
function GalleryReflistEdit({ block, data = {}, onChangeBlock }) {
  const seedWritten = useRef(false);
  useEffect(() => {
    if (seedWritten.current || !onChangeBlock || data.blocks) return;
    seedWritten.current = true;
    onChangeBlock(block ?? "", { ...data, ...seededData() });
  }, [block, data, onChangeBlock]);
  const blocks = data.blocks ?? {};
  const setText = (key, type) => (text) => onChangeBlock?.(block ?? "", {
    ...data,
    blocks: { ...blocks, [key]: withText(blocks[key], type, text) }
  });
  return /* @__PURE__ */ jsxs("section", { className: "galleryreflist", children: [
    /* @__PURE__ */ jsx("div", { className: "block block-h3", children: /* @__PURE__ */ jsx("h3", { children: /* @__PURE__ */ jsx(
      InlineField,
      {
        label: translate("galleryreflist.field.heading"),
        value: textOf(blocks.heading),
        onChange: setText("heading", "h3")
      }
    ) }) }),
    /* @__PURE__ */ jsx("div", { className: "block block-p", children: /* @__PURE__ */ jsx("p", { children: /* @__PURE__ */ jsx(
      InlineField,
      {
        label: translate("galleryreflist.field.text"),
        value: textOf(blocks.text),
        onChange: setText("text", "p")
      }
    ) }) }),
    /* @__PURE__ */ jsx(Gallery, { gallery: blocks.gallery })
  ] });
}
function GalleryReflistIcon(props) {
  return /* @__PURE__ */ jsxs(
    "svg",
    {
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: "1.5",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      "aria-hidden": "true",
      focusable: "false",
      ...props,
      children: [
        /* @__PURE__ */ jsx("path", { d: "M4 5h9M4 9h16" }),
        /* @__PURE__ */ jsx("rect", { x: "3.5", y: "13", width: "5", height: "6.5", rx: "1" }),
        /* @__PURE__ */ jsx("rect", { x: "9.5", y: "13", width: "5", height: "6.5", rx: "1" }),
        /* @__PURE__ */ jsx("rect", { x: "15.5", y: "13", width: "5", height: "6.5", rx: "1" })
      ]
    }
  );
}
const GALLERY_FIELDS = ["variation", "linkItems", "references"];
const STYLING_FIELDS = ["blockWidth", "theme"];
const galleryPath = (name) => `blocks.gallery.${name}`;
const withOwnTitle = (name, property) => name === "variation" ? { ...property, title: translate("galleryreflist.field.list_variation") } : property;
function referenceListProperties(formData) {
  const entry = config.blocks?.blocksConfig?.[REFERENCELIST_BLOCK_TYPE];
  const schema = entry?.blockSchema?.({ formData: formData.blocks?.gallery ?? {} });
  return schema?.properties ?? {};
}
function GalleryReflistSchema({ formData = {} } = {}) {
  const inherited = referenceListProperties(formData);
  const gallery = GALLERY_FIELDS.filter((name) => name in inherited);
  const styling = STYLING_FIELDS.filter((name) => name in inherited);
  return {
    title: "Gallery reference list",
    fieldsets: [
      {
        id: "default",
        title: translate("galleryreflist.fieldset.default"),
        fields: gallery.map(galleryPath)
      },
      { id: "styling", title: translate("galleryreflist.fieldset.styling"), fields: styling }
    ],
    properties: {
      ...Object.fromEntries(gallery.map((name) => [galleryPath(name), withOwnTitle(name, inherited[name])])),
      ...Object.fromEntries(styling.map((name) => [name, inherited[name]]))
    },
    required: []
  };
}
function GalleryReflistView({ data = {} }) {
  const { heading, text, gallery } = data.blocks ?? {};
  const headingText = textOf(heading);
  const bodyText = textOf(text);
  const showGallery = hasReferences(gallery);
  if (!headingText.trim() && !bodyText.trim() && !showGallery) return null;
  const GalleryView = config.blocks?.blocksConfig?.[REFERENCELIST_BLOCK_TYPE]?.view;
  return /* @__PURE__ */ jsxs("section", { className: "galleryreflist", children: [
    headingText.trim() ? /* @__PURE__ */ jsx("div", { className: "block block-h3", children: /* @__PURE__ */ jsx("h3", { children: headingText }) }) : null,
    bodyText.trim() ? /* @__PURE__ */ jsx("div", { className: "block block-p", children: /* @__PURE__ */ jsx("p", { children: bodyText }) }) : null,
    showGallery && GalleryView ? /* @__PURE__ */ jsx(GalleryView, { data: gallery }) : null
  ] });
}
const variation = (id, isDefault = false) => ({
  id,
  get title() {
    return translate(`galleryreflist.variation.${id}`);
  },
  ...isDefault ? { isDefault } : {}
});
const GalleryReflistBlockInfo = {
  id: GALLERYREFLIST_BLOCK_TYPE,
  title: "Gallery reference list",
  description: "A heading, a text and a reference list as one block",
  edit: GalleryReflistEdit,
  view: GalleryReflistView,
  blockSchema: GalleryReflistSchema,
  icon: GalleryReflistIcon,
  category: "referencelist",
  variations: [variation("default", true), variation("feature"), variation("compact")]
};
function install(config2) {
  config2.blocks.blocksConfig[GALLERYREFLIST_BLOCK_TYPE] = GalleryReflistBlockInfo;
  return config2;
}
export {
  GALLERYREFLIST_BLOCK_TYPE,
  GalleryReflistBlockInfo,
  GalleryReflistEdit,
  GalleryReflistIcon,
  GalleryReflistSchema,
  GalleryReflistView,
  install as default,
  locales
};
//# sourceMappingURL=galleryreflist-block.js.map
