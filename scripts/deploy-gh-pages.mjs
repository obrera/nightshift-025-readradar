import { cpSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

function run(command, args, options = {}) {
  const result = spawnSync(command, args, {
    stdio: 'pipe',
    encoding: 'utf8',
    ...options,
  });

  if (result.status !== 0) {
    const stderr = result.stderr?.trim();
    const stdout = result.stdout?.trim();
    const detail = stderr || stdout || `${command} exited with status ${result.status}`;
    throw new Error(detail);
  }

  return result.stdout.trim();
}

const repoRoot = run('git', ['rev-parse', '--show-toplevel']);
const distDir = path.join(repoRoot, 'dist');
const tempDir = mkdtempSync(path.join(os.tmpdir(), 'readradar-gh-pages-'));

try {
  cpSync(distDir, tempDir, { recursive: true });
  writeFileSync(path.join(tempDir, '.nojekyll'), '');

  run('git', ['init', '--initial-branch=gh-pages'], { cwd: tempDir });
  run('git', ['remote', 'add', 'origin', run('git', ['remote', 'get-url', 'origin'], { cwd: repoRoot })], {
    cwd: tempDir,
  });
  run('git', ['add', '--all'], { cwd: tempDir });

  const commitMessage = `chore: deploy gh-pages ${new Date().toISOString()}`;
  run(
    'git',
    [
      '-c',
      'user.name=Codex',
      '-c',
      'user.email=codex@local',
      'commit',
      '--allow-empty',
      '-m',
      commitMessage,
    ],
    { cwd: tempDir },
  );
  run('git', ['push', '--force', 'origin', 'gh-pages'], { cwd: tempDir });

  process.stdout.write(`Published dist to gh-pages with commit "${commitMessage}".\n`);
} finally {
  rmSync(tempDir, { recursive: true, force: true });
}
