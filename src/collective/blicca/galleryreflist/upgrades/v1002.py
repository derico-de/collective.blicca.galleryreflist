"""Use the editor's block styles."""

import logging

from plone.registry import field
from plone.registry import Record
from plone.registry.interfaces import IRegistry
from zope.component import getUtility


logger = logging.getLogger(__name__)

OLD_RECORD = "collective.blicca.galleryreflist.styles"
STYLES_RECORD = "plone.blicca.auroraeditor.block_styles"
DEFAULT_STYLES = [("feature", "Feature"), ("compact", "Compact")]


def upgrade(context):
    """Move this package's styles into the editor's ``block_styles`` record.

    The editor's step 1012 moves that record into ``block_style_fields``. On
    a site that has 1012 already the record is gone, so a plain one is created
    here and step 1004 moves it.

    Upgrade from profile version 1001 to 1002.
    """
    logger.info("Running upgrade step: Use the editor's block styles")
    registry = getUtility(IRegistry)
    old = registry.records.get(OLD_RECORD)
    styles = DEFAULT_STYLES if old is None else list(old.value or [])
    if STYLES_RECORD not in registry.records:
        # The editor no longer defines the record. A plain one holds the
        # styles until step 1012 or step 1004 moves them.
        registry.records[STYLES_RECORD] = Record(
            field.List(
                value_type=field.Tuple(value_type=field.TextLine(), min_length=2, max_length=2)
            ),
            [],
        )
    current = list(registry[STYLES_RECORD] or [])
    known = {style_id for style_id, _name in current}
    registry[STYLES_RECORD] = current + [style for style in styles if style[0] not in known]
    if old is not None:
        del registry.records[OLD_RECORD]
