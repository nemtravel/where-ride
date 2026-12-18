import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
import sync


class ReleaseTests(unittest.TestCase):
    sha = 'a' * 40

    def setUp(self):
        self.run_data = dict(repository={'id': sync.REPO_ID}, head_repository={'id': sync.REPO_ID},
                             path='.github/workflows/production.yml', status='in_progress',
                             event='workflow_dispatch', head_branch='main', actor={'id': sync.OWNER},
                             triggering_actor={'id': sync.OWNER}, run_attempt=1,
                             display_title='Release ' + self.sha, created_at='2026-01-01T00:00:00Z')

    def test_owner_dispatch_only(self):
        self.assertTrue(sync.valid_run(self.run_data, 'production', self.sha))
        for key, value in [('event', 'push'), ('head_branch', 'develop'), ('actor', {'id': 42}),
                           ('triggering_actor', {'id': 42}), ('run_attempt', 2), ('status', 'completed'),
                           ('path', '.github/workflows/other.yml'), ('head_repository', {'id': 1}),
                           ('display_title', 'Release ' + 'b' * 40)]:
            with self.subTest(key=key):
                self.assertFalse(sync.valid_run({**self.run_data, key: value}, 'production', self.sha))
        self.assertFalse(sync.valid_run(self.run_data, 'production', self.sha, 1800000000))

    def test_stage_requirements(self):
        run = dict(self.run_data, path='.github/workflows/stage.yml', event='push',
                   head_branch='develop', head_sha=self.sha)
        self.assertTrue(sync.valid_run(run, 'stage', self.sha))
        self.assertFalse(sync.valid_run(run, 'production', self.sha))
        self.assertFalse(sync.valid_run(dict(run, event='pull_request'), 'stage', self.sha))
        self.assertFalse(sync.valid_run(run, 'stage', 'b' * 40))

    def test_failed_checks_restore_previous_release(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp).resolve()
            old = root / 'releases' / 'previous'
            old.mkdir(parents=True)
            (root / 'releases' / self.sha).mkdir()
            sync.switch(root, old)
            with patch.object(sync, 'STAGE', root), patch.object(sync, 'command') as cmd, \
                    patch.object(sync, 'smoke', side_effect=ValueError('bad release')):
                with self.assertRaises(ValueError):
                    sync.activate(True, self.sha)
                self.assertEqual((root / 'current').resolve(), old)
                self.assertEqual(cmd.call_count, 2)
