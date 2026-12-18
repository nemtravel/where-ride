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

    def test_release_gate_with_mock_github_and_disposable_status(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp).resolve()
            (root / 'releases' / self.sha).mkdir(parents=True)
            sync.switch(root, root / 'releases' / self.sha)
            sync.write(root / 'stage', self.sha)
            sync.write(root / 'production', 'b' * 40)
            run = dict(self.run_data, id=1, head_sha='b' * 40, created_at='2099-01-01T00:00:00Z')
            def api(path):
                if path.startswith('/actions/runs?'):
                    return {'workflow_runs': [run]}
                if path.startswith('/actions/workflows/stage.yml'):
                    return {'workflow_runs': [{'conclusion': 'success'}]}
                if path == '/actions/runs/1':
                    return run
                raise AssertionError(path)
            with patch.multiple(sync, ROOT=root, STATUS=root, STAGE=root, api=api), \
                    patch.object(sync, 'passed') as passed, patch.object(sync, 'head') as head, \
                    patch.object(sync, 'smoke'), patch.object(sync, 'activate') as activate:
                passed.return_value = False
                head.return_value = self.sha
                sync.main()
                activate.assert_not_called()
                passed.return_value = True
                head.return_value = 'c' * 40
                sync.main()
                activate.assert_not_called()
                head.return_value = self.sha
                sync.main()
                sync.main()
                activate.assert_called_once_with(False, self.sha)
