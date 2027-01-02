// Lists every file of the app for offline use: node scripts/build-pwa.cjs (after any change, before publishing). --check only compares.
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto'), root = path.resolve(__dirname, '..'), sha = b => crypto.createHash('sha256').update(b).digest('hex');
const walk = dir => fs.readdirSync(path.join(root, dir), { withFileTypes: true }).flatMap(e => e.name.startsWith('.') ? [] : e.isDirectory() ? walk(`${dir}/${e.name}`) : [`${dir}/${e.name}`]), print = f => sha(fs.readFileSync(path.join(root, f)));
const isMedia = f => /^assets\/(snd|img)\//.test(f), all = ['index.html', 'manifest.webmanifest', ...walk('assets')].sort(), shell = all.filter(f => !isMedia(f)), media = all.filter(isMedia).map(f => [f, print(f).slice(0, 10)]);
const version = sha(JSON.stringify([...shell, 'sw.js'].map(f => [f, print(f)])) + JSON.stringify(media)).slice(0, 16), text = `self.FD_RELEASE=${JSON.stringify({ version, shell, media })};\n`, file = path.join(root, 'release.js');
if (process.argv.includes('--check')) { if (fs.readFileSync(file, 'utf8') !== text) { console.error('release.js is old: run node scripts/build-pwa.cjs'); process.exit(1); } } else fs.writeFileSync(file, text);
console.log(`اتبع التعليمات: ${shell.length} app files, ${media.length} pictures and voices, ${version}`);
