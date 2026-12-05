// Obsidian's own stylesheet (app.css), taken from the official release on GitHub and kept in test/.cache.
// It isn't committed: it's Obsidian's, not ours. The first run downloads about 9 MB with curl.
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');

const CACHE = path.join(__dirname, '..', '.cache');

/** Read one file out of an Electron .asar archive. The header is JSON after a 16-byte prefix; file offsets count from its end. */
function readAsarFile(archive, name) {
  const headerPickleSize = archive.readUInt32LE(4);
  const jsonLength = archive.readUInt32LE(12);
  const header = JSON.parse(archive.toString('utf8', 16, 16 + jsonLength));
  const entry = header.files[name];
  if (!entry || entry.offset === undefined) throw new Error(`${name} is not in the archive`);
  const start = 8 + headerPickleSize + Number(entry.offset);
  const file = archive.subarray(start, start + entry.size);
  if (entry.integrity) {
    const hash = crypto.createHash('sha256').update(file).digest('hex');
    if (hash !== entry.integrity.hash) throw new Error(`${name} failed its checksum`);
  }
  return file;
}

/** app.css for one Obsidian version, downloaded once. */
function obsidianAppCss(version) {
  const cssPath = path.join(CACHE, `obsidian-${version}-app.css`);
  if (fs.existsSync(cssPath)) return fs.readFileSync(cssPath, 'utf8');
  fs.mkdirSync(CACHE, { recursive: true });
  const gzPath = path.join(CACHE, `obsidian-${version}.asar.gz`);
  const url = `https://github.com/obsidianmd/obsidian-releases/releases/download/v${version}/obsidian-${version}.asar.gz`;
  execFileSync('curl', ['-sSLf', '-o', gzPath, url], { stdio: 'inherit' });
  const css = readAsarFile(zlib.gunzipSync(fs.readFileSync(gzPath)), 'app.css');
  fs.writeFileSync(cssPath, css);
  fs.rmSync(gzPath);
  return css.toString('utf8');
}

module.exports = { obsidianAppCss, readAsarFile };
