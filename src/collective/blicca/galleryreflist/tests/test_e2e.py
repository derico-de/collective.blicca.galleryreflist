"""Browser tests: a Plone site started by the E2E layer, driven by playwright."""

from pathlib import Path

from plone.blicca.auroraeditor import e2e

from collective.blicca.galleryreflist.testing import E2E_TESTING


class TestBrowser(e2e.BrowserScriptTestCase):
    layer = E2E_TESTING
    # The checkout's e2e/ directory.
    e2e_dir = Path(__file__).parents[5] / "e2e"

    def test_gallery_reflist(self):
        self.run_script("gallery-reflist.e2e.js")
