"""Move the block styles into block_style_fields."""
import logging

from .base import reload_gs_profile

logger = logging.getLogger(__name__)


def upgrade(context):
    """A custom upgrade step

    Upgrade from profile version 1003 to 1004.
    """
    logger.info("Running upgrade step: Move the block styles into block_style_fields")
    reload_gs_profile(context)
