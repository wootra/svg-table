// Moves the npm "homepage" and README links from svg-table.com to svg-table.sh-jun.com.
// npm metadata only changes with a new release, so this takes each package's
// published `latest` tarball, changes nothing but the links and the version, and
// publishes it again. Local sources are not built or published.
//
//   node scripts/republish-homepage.mjs             # dry run
//   node scripts/republish-homepage.mjs --publish   # publish (npm login first)
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const HOMEPAGE = 'https://svg-table.sh-jun.com';
const OLD_LINK = /https?:\/\/(www\.)?svg-table\.com\/?/g;
const PACKAGES = ['core', 'react', 'solid', 'vanilla']
	.map(name => `@shjeon0730/svg-table-${name}`)
	.concat('@shjeon0730/svg-table');
const publish = process.argv.includes('--publish');

const npm = (args, options = {}) => execFileSync('npm', args, { encoding: 'utf8', ...options });

const live = await fetch(HOMEPAGE);
if (!live.ok) {
	console.error(`${HOMEPAGE} returned ${live.status}. Deploy the site first.`);
	if (publish) process.exit(1);
}

for (const name of PACKAGES) {
	if (npm(['view', name, 'homepage']).trim() === HOMEPAGE) {
		console.log(`${name}: already updated, skipping`);
		continue;
	}
	const dir = mkdtempSync(join(tmpdir(), 'republish-'));
	const tarball = npm(['pack', `${name}@latest`, '--silent', '--ignore-scripts'], { cwd: dir }).trim();
	execFileSync('tar', ['xzf', tarball], { cwd: dir });
	const root = join(dir, 'package');

	const manifestPath = join(root, 'package.json');
	const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
	const [major, minor, patch] = manifest.version.split('-')[0].split('.').map(Number);
	// 1.2.3-0 -> 1.2.3, 1.2.3 -> 1.2.4
	const version = `${major}.${minor}.${manifest.version.includes('-') ? patch : patch + 1}`;
	console.log(`${name}: ${manifest.version} -> ${version}`);
	writeFileSync(manifestPath, JSON.stringify({ ...manifest, version, homepage: HOMEPAGE }, null, '\t') + '\n');

	const readme = join(root, 'README.md');
	if (existsSync(readme)) {
		writeFileSync(readme, readFileSync(readme, 'utf8').replace(OLD_LINK, HOMEPAGE));
	}

	npm(['publish', '--access', 'public', '--tag', 'latest', '--ignore-scripts', ...(publish ? [] : ['--dry-run'])], {
		cwd: root,
		stdio: 'inherit',
	});
}
