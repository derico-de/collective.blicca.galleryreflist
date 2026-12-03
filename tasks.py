"""Tasks: `invoke test` runs the Python tests, `invoke e2e` the browser tests."""

import sys
from pathlib import Path

from invoke import task
from plone.blicca.auroraeditor.e2e_tasks import e2e  # noqa: F401
from plone.blicca.auroraeditor.e2e_tasks import run_pytest
from plone.blicca.auroraeditor.e2e_tasks import TEST_LOGS


@task(help={"log": f"write the output here instead of {TEST_LOGS}/test-<time>.log"})
def test(c, log=""):
    """Run the Python tests; the browser tests skip, see `e2e`."""
    run_pytest(c, Path.cwd(), f"{sys.executable} -m pytest", "-q", "test", log=log)
