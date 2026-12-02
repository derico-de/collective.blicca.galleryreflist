"""Upgrade step 1005 drops the block's definitions from the editor's blockStyle entry."""

import pytest
from plone.registry.interfaces import IRegistry
from zope.component import getUtility


PROFILE = "collective.blicca.galleryreflist:default"
EDITOR_PROFILE = "plone.blicca.auroraeditor:default"
FIELDS_RECORD = "plone.blicca.auroraeditor.block_style_fields"
OWN = [{"name": "feature", "label": "Feature"}, {"name": "compact", "label": "Compact"}]


class EditorSetupStub:
    def __init__(self, editor_version):
        self.editor_version = (editor_version,)
        self.upgraded = []

    def getLastVersionForProfile(self, profile):
        return self.editor_version

    def upgradeProfile(self, profile, dest):
        self.upgraded.append((profile, dest))


class TestUpgrade1005:
    @pytest.fixture(autouse=True)
    def _setup(self, integration):
        self.registry = getUtility(IRegistry)
        self.setup = integration["portal"].portal_setup
        self.setup.setLastVersionForProfile(PROFILE, "1004")
        self.setup.setLastVersionForProfile(EDITOR_PROFILE, "1015")

    def _block_style(self, entry):
        fields = dict(self.registry[FIELDS_RECORD])
        fields["blockStyle"] = entry
        self.registry[FIELDS_RECORD] = fields

    def test_reaches_the_profile_version(self):
        self.setup.upgradeProfile(PROFILE)
        assert self.setup.getLastVersionForProfile(PROFILE) == ("1005",)

    def test_drops_the_entry_when_only_the_own_definitions_were_in_it(self):
        self._block_style(OWN)
        self.setup.upgradeProfile(PROFILE)
        assert "blockStyle" not in self.registry[FIELDS_RECORD]

    def test_keeps_the_site_definitions(self):
        self._block_style([{"name": "quiet", "label": "Quiet"}, *OWN])
        self.setup.upgradeProfile(PROFILE)
        assert self.registry[FIELDS_RECORD]["blockStyle"] == [{"name": "quiet", "label": "Quiet"}]

    def test_drops_the_definitions_whatever_their_label(self):
        self._block_style([{"name": "feature", "label": "Hervorgehoben"}])
        self.setup.upgradeProfile(PROFILE)
        assert "blockStyle" not in self.registry[FIELDS_RECORD]

    def test_does_nothing_where_the_editor_removed_the_entry(self):
        fields = dict(self.registry[FIELDS_RECORD])
        fields.pop("blockStyle", None)
        self.registry[FIELDS_RECORD] = fields
        self.setup.upgradeProfile(PROFILE)
        assert "blockStyle" not in self.registry[FIELDS_RECORD]

    def test_keeps_the_other_style_fields(self):
        before = self.registry[FIELDS_RECORD]["theme"]
        self._block_style(OWN)
        self.setup.upgradeProfile(PROFILE)
        assert self.registry[FIELDS_RECORD]["theme"] == before

    def test_upgrades_an_older_editor_first(self):
        from collective.blicca.galleryreflist.upgrades.v1005 import upgrade

        context = EditorSetupStub("1014")
        upgrade(context)
        assert context.upgraded == [(EDITOR_PROFILE, "1015")]

    def test_leaves_an_editor_at_1015_alone(self):
        from collective.blicca.galleryreflist.upgrades.v1005 import upgrade

        context = EditorSetupStub("1015")
        upgrade(context)
        assert context.upgraded == []

    def test_runs_where_the_editor_is_not_installed(self):
        self.setup.setLastVersionForProfile(EDITOR_PROFILE, "unknown")
        self._block_style(OWN)
        self.setup.upgradeProfile(PROFILE)
        assert "blockStyle" not in self.registry[FIELDS_RECORD]
