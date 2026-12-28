"""Upgrade step 1004 moves the styles into the editor's block_style_fields record."""

import pytest
from plone.registry import field
from plone.registry import Record
from plone.registry.interfaces import IRegistry
from zope.component import getUtility


PROFILE = "collective.blicca.galleryreflist:default"
EDITOR_PROFILE = "plone.blicca.auroraeditor:default"
FIELDS_RECORD = "plone.blicca.auroraeditor.block_style_fields"
OLD_STYLES_RECORD = "plone.blicca.auroraeditor.block_styles"
OLD_OWN_RECORD = "collective.blicca.galleryreflist.styles"
OWN = [{"name": "feature", "label": "Feature"}, {"name": "compact", "label": "Compact"}]


def pairs():
    return field.List(
        value_type=field.Tuple(value_type=field.TextLine(), min_length=2, max_length=2)
    )


class TestUpgrade1004:
    @pytest.fixture(autouse=True)
    def _setup(self, integration):
        self.registry = getUtility(IRegistry)
        self.setup = integration["portal"].portal_setup
        self.setup.setLastVersionForProfile(PROFILE, "1003")

    def _block_styles(self, entry):
        fields = dict(self.registry[FIELDS_RECORD])
        fields["blockStyle"] = entry
        self.registry[FIELDS_RECORD] = fields

    def _names(self):
        return [definition["name"] for definition in self.registry[FIELDS_RECORD]["blockStyle"]]

    def test_reaches_the_profile_version(self):
        self.setup.upgradeProfile(PROFILE, dest="1004")
        assert self.setup.getLastVersionForProfile(PROFILE) == ("1004",)

    def test_adds_the_definitions(self):
        self._block_styles([])
        self.setup.upgradeProfile(PROFILE, dest="1004")
        assert self.registry[FIELDS_RECORD]["blockStyle"] == OWN

    def test_keeps_the_site_styles_and_adds_nothing_twice(self):
        self._block_styles([
            {"name": "quiet", "label": "Quiet"},
            {"name": "feature", "label": "Hervorgehoben"},
        ])
        self.setup.upgradeProfile(PROFILE, dest="1004")
        assert self.registry[FIELDS_RECORD]["blockStyle"] == [
            {"name": "quiet", "label": "Quiet"},
            {"name": "feature", "label": "Hervorgehoben"},
            {"name": "compact", "label": "Compact"},
        ]

    def test_keeps_the_other_style_fields(self):
        before = self.registry[FIELDS_RECORD]["theme"]
        self.setup.upgradeProfile(PROFILE, dest="1004")
        assert self.registry[FIELDS_RECORD]["theme"] == before

    def test_moves_the_styles_step_1002_left_after_the_editor_1012(self):
        self._block_styles([])
        self.registry.records[OLD_STYLES_RECORD] = Record(pairs(), [("forest", "Forest")])
        self.setup.upgradeProfile(PROFILE, dest="1004")
        assert self._names() == ["forest", "feature", "compact"]
        assert OLD_STYLES_RECORD not in self.registry.records

    def test_upgrading_a_1001_site_in_order_keeps_its_styles(self):
        """The editor's 1011 site: 1002 stores the styles, its 1012 moves them."""
        del self.registry.records[FIELDS_RECORD]
        self.setup.setLastVersionForProfile(EDITOR_PROFILE, "1011")
        self.setup.setLastVersionForProfile(PROFILE, "1001")
        self.registry.records[OLD_STYLES_RECORD] = Record(pairs(), [("quiet", "Quiet")])
        self.registry.records[OLD_OWN_RECORD] = Record(
            pairs(), [("forest", "Forest"), ("feature", "Feature")]
        )
        self.setup.upgradeProfile(PROFILE, dest="1004")
        assert self.setup.getLastVersionForProfile(PROFILE) == ("1004",)
        assert self.setup.getLastVersionForProfile(EDITOR_PROFILE) == ("1012",)
        assert self._names() == ["quiet", "forest", "feature", "compact"]
        assert OLD_STYLES_RECORD not in self.registry.records
        assert OLD_OWN_RECORD not in self.registry.records
