"""Install only the revision checked on develop and explicitly released by its owner."""
import datetime as dt
import fcntl
import json
import os
from pathlib import Path
import re
import shutil
import sqlite3
import subprocess
import tempfile
import time
import urllib.error
import urllib.request

ROOT = Path('/opt/katka-pipeline')
STATUS = ROOT / 'status'
PROD = Path('/opt/katka')
STAGE = Path('/opt/katka-stage')
REPO = 'nemtravel/where-ride'
OWNER = 213639395
REPO_ID = 1480775652
SHA = re.compile('[0-9a-f]{40}')


def api(path):
    req = urllib.request.Request('https://api.github.com/repos/' + REPO + path,
                                 headers={'User-Agent': 'katka-release', 'Cache-Control': 'no-cache'})
    with urllib.request.urlopen(req, timeout=18) as response:
        return json.load(response)


def head(branch):
    return api('/git/ref/heads/' + branch)['object']['sha']


def write(path, value):
    tmp = path.with_suffix('.next')
    tmp.write_text(value + '\n')
    os.replace(tmp, path)


def command(*args):
    subprocess.run(args, check=True)


def valid_run(run, kind, sha, ready=0):
    if not SHA.fullmatch(sha) or run['repository']['id'] != REPO_ID or run['head_repository']['id'] != REPO_ID:
        return False
    if run['path'] != f'.github/workflows/{kind}.yml' or run['status'] != 'in_progress':
        return False
    if kind == 'stage':
        return run['event'] == 'push' and run['head_branch'] == 'develop' and run['head_sha'] == sha
    return (kind == 'production' and run['event'] == 'workflow_dispatch' and run['head_branch'] == 'main'
            and run['actor']['id'] == OWNER and run['triggering_actor']['id'] == OWNER
            and run['run_attempt'] == 1 and run['display_title'] == 'Release ' + sha
            and dt.datetime.fromisoformat(run['created_at']).timestamp() > ready)


def passed(run, name):
    jobs = api(f"/actions/runs/{int(run['id'])}/attempts/{int(run['run_attempt'])}/jobs")['jobs']
    return any(j['name'] == name and j['conclusion'] == 'success' and j['head_sha'] == run['head_sha'] for j in jobs)


def build(sha):
    # All source extraction and build execution happens inside a disposable, unprivileged unit.
    with tempfile.TemporaryDirectory(dir='/var/cache/katka-pipeline') as tmp:
        base = Path(tmp)
        shutil.chown(base, user='katka-build')
        for phase in ['download', 'compile']:
            command('systemd-run', '--quiet', '--collect', '--wait', '--uid=katka-build',
                    '--working-directory=' + tmp, '-p', 'ProtectSystem=strict', '-p', 'ProtectHome=yes',
                    '-p', 'PrivateTmp=yes', '-p', 'NoNewPrivileges=yes', '-p', 'PrivateDevices=yes',
                    '-p', 'ReadWritePaths=' + tmp, '-p', 'MemoryMax=600M', '-p', 'CPUQuota=80%',
                    '-p', 'TasksMax=80', '-p', 'RuntimeMaxSec=135',
                    '-p', 'InaccessiblePaths=-/etc/katka -/var/lib/private -/opt/katka/journal-backups',
                    *(['-p', 'PrivateNetwork=yes'] if phase == 'compile' else [
                        '-p', 'IPAddressDeny=127.0.0.0/8', '-p', 'IPAddressDeny=::1/128',
                        '-p', 'IPAddressDeny=169.254.0.0/16', '-p', 'IPAddressDeny=fe80::/10']),
                    '/bin/bash', str(ROOT / 'build.sh'), phase, sha)
        # Import plain runtime files only. Do not copy hooks, ops scripts, links or node_modules.
        src = base / 'source'
        files = ['package.json', 'portal/server.mjs', 'portal/node-server.mjs', 'lib/privacy-policy.md']
        files.extend(str(p.relative_to(src)) for p in (src / 'drizzle').glob('*.sql'))
        dest = STAGE / 'releases' / sha
        if dest.exists():
            raise RuntimeError('Release already exists')
        with tempfile.TemporaryDirectory(dir=STAGE) as scratch:
            release = Path(scratch) / 'release'
            for rel in files + ['dist/server/index.js', 'production.js']:
                source = base / rel if rel == 'production.js' else src / rel
                if (source.resolve() != source or not source.is_file() or source.stat().st_nlink != 1
                        or source.stat().st_size > 16000000):
                    raise ValueError('Unsafe release file')
                target = release / rel
                target.parent.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(source, target)
            release.rename(dest)


def smoke(stage):
    url = 'http://127.0.0.1:' + ('4174' if stage else '4173')
    expected = 'https://stage.katka-katka.ru' if stage else 'https://katka-katka.ru'
    for i in range(12):
        try:
            with urllib.request.urlopen(url + '/', timeout=4) as response:
                home = response.read().decode()
            break
        except OSError:
            if i == 11:
                raise
            time.sleep(0.5)
    if f'rel="canonical" href="{expected}/"' not in home or (stage and 'mc.yandex.ru' in home):
        raise ValueError('Wrong origin or analytics on preview')
    for path, needle in [('/sitemap.xml', expected + '/gornolyzhnye/sheregesh'),
                         ('/gornolyzhnye/sheregesh', 'Перепад высот'),
                         ('/sravnenie/arkhyz-ili-dombay', 'compare-table'), ('/zhurnal', '<h1')]:
        with urllib.request.urlopen(url + path, timeout=6) as response:
            if needle not in response.read().decode():
                raise ValueError('Health check failed: ' + path)
    for path in ['/admin', '/api/admin/static-pages']:
        try:
            urllib.request.urlopen(url + path, timeout=5)
        except urllib.error.HTTPError as error:
            if error.code == 401:
                continue
        raise ValueError('Editor access is not protected')


def switch(root, dest):
    link = root / '.next'
    link.unlink(missing_ok=True)
    link.symlink_to(dest)
    os.replace(link, root / 'current')


def activate(stage, sha):
    root, unit, status = (STAGE, 'katka-stage', 'stage') if stage else (PROD, 'katka', 'production')
    old = (root / 'current').resolve(strict=True) if (root / 'current').exists() else None
    dest = root / 'releases' / sha
    if not stage:
        # Never copy stage data into production. Back up SQLite before startup migrations.
        backups = PROD / 'journal-backups'
        backups.mkdir(mode=0o700, exist_ok=True)
        backup = backups / ('before-' + sha + '-' + str(time.time_ns()) + '.sqlite')
        backup.touch(mode=0o600, exist_ok=False)
        with sqlite3.connect('file:/var/lib/katka/articles.sqlite?mode=ro', uri=True) as db, sqlite3.connect(backup) as copy:
            db.backup(copy)
            if copy.execute('PRAGMA quick_check').fetchone()[0] != 'ok':
                raise ValueError('Backup integrity check failed')
        if not dest.exists():
            with tempfile.TemporaryDirectory(dir=PROD) as tmp:
                candidate = Path(tmp) / 'release'
                shutil.copytree(STAGE / 'releases' / sha, candidate)
                os.replace(candidate / 'production.js', candidate / 'dist/server/index.js')
                candidate.rename(dest)
        if head('main') != sha or head('develop') != sha:
            raise ValueError('Revision changed during approval')
    switch(root, dest)
    try:
        command('systemctl', 'restart', unit)
        smoke(stage)
        command('systemctl', 'is-active', '--quiet', unit)
        write(STATUS / status, sha)
    except BaseException:
        if old:
            switch(root, old)
            command('systemctl', 'restart', unit)
        else:
            command('systemctl', 'stop', unit)
            (root / 'current').unlink()
        raise
    print('Activated', status, sha, flush=True)


def main():
    current = (STATUS / 'stage').read_text().strip()
    live = (STATUS / 'production').read_text().strip()
    runs = api('/actions/runs?status=in_progress&per_page=30')['workflow_runs']
    for run in runs:
        sha = run['head_sha']
        if run.get('head_repository') is None or run['repository']['id'] != REPO_ID:
            continue
        if sha != current and valid_run(run, 'stage', sha) and passed(run, 'Checks') and head('develop') == sha:
            if not (STAGE / 'releases' / sha).exists():
                build(sha)
            if head('develop') == sha and valid_run(api('/actions/runs/' + str(run['id'])), 'stage', sha):
                activate(True, sha)
            return
        if live == current or not valid_run(run, 'production', current, (STATUS / 'stage').stat().st_mtime):
            continue
        if (STAGE / 'current').resolve() != STAGE / 'releases' / current:
            continue
        receipt = ROOT / ('approval-' + str(run['id']))
        if receipt.exists() or not passed(run, 'Authorize') or head('main') != current or head('develop') != current:
            continue
        stage_runs = api('/actions/workflows/stage.yml/runs?branch=develop&event=push&head_sha=' + current + '&per_page=1')
        if not stage_runs['workflow_runs'] or stage_runs['workflow_runs'][0]['conclusion'] != 'success':
            continue
        smoke(True)
        if valid_run(api('/actions/runs/' + str(run['id'])), 'production', current, (STATUS / 'stage').stat().st_mtime):
            # Consume a failed approval as well. A retry needs a new, explicit dispatch.
            receipt.touch(exist_ok=False)
            activate(False, current)
        return


if __name__ == '__main__':
    with (PROD / '.release.lock').open('a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        main()
