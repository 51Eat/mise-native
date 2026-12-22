#!/usr/bin/env node
// Fills workbench/fonts/gunterz/ with the Gunterz .otf files. Gunterz is
// licensed and this repo is public, so the files are never committed: the
// folder is gitignored and they come from the private 51Eat/app repo.
//   npm run fonts                         downloads them with the GitHub CLI (gh), which needs access to 51Eat/app
//   npm run fonts -- --from ../../app     copies them from a checkout of 51Eat/app (or the folder holding the .otf files)
// Restart Metro afterwards. Without the files the workbench still runs and draws
// display text in the platform's own face.
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const target = path.join(__dirname, '..', 'fonts', 'gunterz');
const SOURCE = 'assets/fonts/gunterz';
const fromIndex = process.argv.indexOf('--from');

function copyFrom(dir) {
  const folder = fs.existsSync(path.join(dir, SOURCE)) ? path.join(dir, SOURCE) : dir;
  const files = fs.readdirSync(folder).filter((f) => f.endsWith('.otf'));
  if (files.length === 0) throw new Error(`No .otf files in ${folder}`);
  for (const f of files) fs.copyFileSync(path.join(folder, f), path.join(target, f));
  return files;
}

function download() {
  const gh = (args, encoding) => execFileSync('gh', ['api', ...args], { encoding, maxBuffer: 16 * 1024 * 1024 });
  const listing = JSON.parse(gh([`repos/51Eat/app/contents/${SOURCE}`], 'utf8'));
  const files = listing.map((entry) => entry.name).filter((f) => f.endsWith('.otf'));
  for (const f of files) {
    fs.writeFileSync(path.join(target, f), gh(['-H', 'Accept: application/vnd.github.raw', `repos/51Eat/app/contents/${SOURCE}/${f}`]));
  }
  return files;
}

fs.mkdirSync(target, { recursive: true });
try {
  const files = fromIndex > -1 ? copyFrom(path.resolve(process.argv[fromIndex + 1] ?? '')) : download();
  console.log(`Gunterz: ${files.length} files in ${path.relative(process.cwd(), target) || '.'}. Restart Metro to load them.`);
} catch (error) {
  console.error(`Could not fetch Gunterz: ${error.message.split('\n')[0]}`);
  console.error('Pass a checkout of 51Eat/app instead: npm run fonts -- --from ../../app');
  process.exit(1);
}
