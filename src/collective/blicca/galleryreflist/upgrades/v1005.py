"""Drop the feature and compact entries from the editor's blockStyle field."""

import logging

from plone.registry.interfaces import IRegistry
from zope.component import getUtility


logger = logging.getLogger(__name__)

EDITOR_PROFILE = "plone.blicca.auroraeditor:default"
EDITOR_VERSION = "1015"
RECORD = "plone.blicca.auroraeditor.block_style_fields"
OWN_STYLES = {"feature", "compact"}


def drop_own_styles(registry):
    """Remove this package's definitions from a ``blockStyle`` entry that is still there.

    The entry is dropped when none is left, so the editor's step 1015 or a
    fresh install is not undone by an empty leftover.
    """
    fields = dict(registry[RECORD] or {})
    if "blockStyle" not in fields:
        return
    remaining = [definition for definition in fields["blockStyle"] if definition["name"] not in OWN_STYLES]
    if remaining:
        fields["blockStyle"] = remaining
    else:
        del fields["blockStyle"]
    registry[RECORD] = fields


def upgrade(context):
    """Remove the feature and compact definitions from the ``blockStyle`` entry.

    The editor's step 1015 removes the entry and moves stored values to
    ``variation``, so it runs first. Step 1004 of this package re-adds the
    entry on a site that had 1015 already, which is why the entry is cleaned
    here too.

    Upgrade from profile version 1004 to 1005.
    """
    logger.info("Running upgrade step: Drop the block style entries")
    editor_version = context.getLastVersionForProfile(EDITOR_PROFILE)
    if editor_version != "unknown" and editor_version < (EDITOR_VERSION,):
        context.upgradeProfile(EDITOR_PROFILE, dest=EDITOR_VERSION)
    drop_own_styles(getUtility(IRegistry))
