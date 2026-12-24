import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const web = path.join(root, 'www');
const excluded = new Set([
  '.git', '.github', 'android', 'node_modules', 'www', 'scripts', 'docs',
  'DECISIONS', 'EVALS', 'OPLOG', 'package.json', 'package-lock.json',
  'capacitor.config.json', '.gitignore', '.gitattributes', 'README.md'
]);

fs.rmSync(web, { recursive: true, force: true });
fs.mkdirSync(web, { recursive: true });

function copyTree(src, dest) {
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      if (entry.startsWith('.')) continue;
      copyTree(path.join(src, entry), path.join(dest, entry));
    }
  } else {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
}

for (const entry of fs.readdirSync(root)) {
  if (excluded.has(entry) || entry.startsWith('.')) continue;
  copyTree(path.join(root, entry), path.join(web, entry));
}
if (!fs.existsSync(path.join(web, 'index.html'))) {
  throw new Error('index.html missing from prepared Android web assets');
}
console.log('Prepared current main-branch web assets in www/.');
