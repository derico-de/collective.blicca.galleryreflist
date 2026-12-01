"""Move the block styles into the editor's block_style_fields record."""

import logging

from plone.registry.interfaces import IRegistry
from zope.component import getUtility


logger = logging.getLogger(__name__)

EDITOR_PROFILE = "plone.blicca.auroraeditor:default"
EDITOR_VERSION = "1012"
RECORD = "plone.blicca.auroraeditor.block_style_fields"
OLD_STYLES_RECORD = "plone.blicca.auroraeditor.block_styles"
OWN_STYLES = [("feature", "Feature"), ("compact", "Compact")]


def add_styles(registry, styles):
    """Append the ``(name, label)`` pairs the ``blockStyle`` entry lacks.

    Matching is by name: a profile import with ``purge="false"`` compares the
    whole definition, so it would add ``feature`` a second time to a site that
    renamed its label.
    """
    fields = dict(registry[RECORD] or {})
    entry = list(fields.get("blockStyle", []))
    known = {definition["name"] for definition in entry}
    entry += [{"name": name, "label": label} for name, label in styles if name not in known]
    fields["blockStyle"] = entry
    registry[RECORD] = fields


def upgrade(context):
    """Add the feature and compact definitions to the ``blockStyle`` entry.

    The editor's step 1012 moves the ids a site already has out of
    ``block_styles``, so it runs first: it only fills an entry that is still
    missing, and would drop the site's own styles from one this step wrote.
    A ``block_styles`` record that is still there was left by step 1002 on a
    site that had 1012 already; its styles move too.

    Upgrade from profile version 1003 to 1004.
    """
    logger.info("Running upgrade step: Move the block styles into block_style_fields")
    editor_version = context.getLastVersionForProfile(EDITOR_PROFILE)
    if editor_version != "unknown" and editor_version < (EDITOR_VERSION,):
        context.upgradeProfile(EDITOR_PROFILE, dest=EDITOR_VERSION)
    registry = getUtility(IRegistry)
    if OLD_STYLES_RECORD in registry.records:
        add_styles(registry, registry[OLD_STYLES_RECORD])
        del registry.records[OLD_STYLES_RECORD]
    add_styles(registry, OWN_STYLES)
