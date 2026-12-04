// Checks, builds and publishes the version in package.json: the Windows installer and the
// Linux AppImage, in one release.
//   --skip-build   publish what is already in release/ (used by the GitHub workflow)
//   --dry-run      everything but publishing
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const MAIN_BRANCH = 'main';

const { version } = JSON.parse(readFileSync(`${ROOT}/package.json`, 'utf8')) as { version: string };
const tag = `v${version}`;
const installer = 'release/Huntera-Multiview.exe';
const appImage = 'release/Huntera-Multiview.AppImage';
// The AppImage has its block map inside.
const updateInfos = ['release/latest.yml', 'release/latest-linux.yml'];
const files = [installer, `${installer}.blockmap`, appImage, ...updateInfos];
const builtFolders = ['src', 'build'];

const skipBuild = process.argv.includes('--skip-build');
const isDryRun = process.argv.includes('--dry-run');

function read(command: string, ...commandArguments: string[]): string {
  return execFileSync(command, commandArguments, { cwd: ROOT, encoding: 'utf8' }).trim();
}

function run(command: string, ...commandArguments: string[]): void {
  execFileSync(command, commandArguments, {
    cwd: ROOT,
    stdio: 'inherit',
    shell: process.platform === 'win32' && command === 'pnpm',
  });
}

function stop(reason: string): never {
  console.error(`release: ${reason}`);
  process.exit(1);
}

function checkGitHubLogin(): void {
  try {
    read('gh', 'auth', 'status', '--active', '--hostname', 'github.com');
  } catch {
    stop('install the GitHub CLI and log in (gh auth login)');
  }
}

function checkCommit(): string {
  const commit = read('git', 'rev-parse', 'HEAD');
  const changes = read('git', 'status', '--porcelain', '--untracked-files=no');
  const untracked = read('git', 'ls-files', '--others', '--exclude-standard', ...builtFolders);
  const [publishedCommit] = read('git', 'ls-remote', 'origin', `refs/heads/${MAIN_BRANCH}`).split(
    '\t',
  );

  if (changes) stop('commit your changes first');
  if (untracked) stop(`commit or remove these first:\n${untracked}`);
  if (commit !== publishedCommit) stop(`this commit is not what is on origin/${MAIN_BRANCH}`);
  if (read('git', 'ls-remote', 'origin', `refs/tags/${tag}`)) stop(`${tag} is already released`);

  return commit;
}

function checkFiles(): void {
  const missing = files.filter((file) => !existsSync(`${ROOT}/${file}`));

  if (missing.length) stop(`missing ${missing.join(', ')}`);

  for (const updateInfo of updateInfos) {
    const lines = readFileSync(`${ROOT}/${updateInfo}`, 'utf8').split(/\r?\n/);

    if (!lines.includes(`version: ${version}`)) stop(`${updateInfo} is not for ${version}`);
  }
}

if (!isDryRun) checkGitHubLogin();

const commit = checkCommit();

if (!skipBuild) {
  run('pnpm', 'check');
  run('pnpm', 'dist');
  run('pnpm', 'dist:linux');
}

checkFiles();

if (isDryRun) {
  console.log(`release: ${tag} would be published`);
} else {
  run(
    'gh',
    'release',
    'create',
    tag,
    ...files,
    '--target',
    commit,
    '--title',
    tag,
    '--generate-notes',
  );
}
