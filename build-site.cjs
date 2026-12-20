// Build only referenced public assets; keep editable originals in Git.
const fs = require('node:fs/promises');
const path = require('node:path');
const sharp = require('sharp');

const root = process.cwd();
const out = path.join(root, 'site-public');
const publicFiles = ['index.html', 'admin.html', 'thanks.html', 'content.js', 'common.js', 'style.css', 'ai-widget.js', 'ai-widget.css'];
const assetRoots = ['assets', 'photos'];
const map = {};
const report = { sourceBytes: 0, outputBytes: 0, images: 0, omittedFiles: 0 };

async function walk(dir) {
  const rows = [];
  for (const e of await fs.readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) rows.push(...await walk(p));
    else if (e.isFile()) rows.push(p);
  }
  return rows;
}

async function build() {
  await fs.rm(out, { recursive: true, force: true });
  await fs.mkdir(out, { recursive: true });
  const source = (await Promise.all(publicFiles.map(f => fs.readFile(path.join(root, f), 'utf8')))).join('\n');
  for (const f of publicFiles) await fs.copyFile(path.join(root, f), path.join(out, f));
  const candidates = (await Promise.all(assetRoots.map(d => walk(path.join(root, d))))).flat();
  for (const e of await fs.readdir(root, { withFileTypes: true })) {
    if (e.isFile() && /\.(png|jpe?g|webp|gif|svg|pdf|mp4)$/i.test(e.name)) candidates.push(path.join(root, e.name));
  }
  for (const file of candidates) {
    const rel = path.relative(root, file).split(path.sep).join('/');
    if (!source.includes(rel) && !source.includes(encodeURI(rel))) { report.omittedFiles++; continue; }
    const stat = await fs.stat(file);
    report.sourceBytes += stat.size;
    let target = rel;
    if (/\.(png|jpe?g)$/i.test(rel)) {
      target = rel + '.webp';
      await fs.mkdir(path.dirname(path.join(out, target)), { recursive: true });
      const documentImage = /meal-plan|committee|bus|poster|guide2027\/preview/i.test(rel);
      let image = sharp(file).autoOrient();
      if (!documentImage) image = image.resize({ width: 2000, height: 2000, fit: 'inside', withoutEnlargement: true });
      await image.webp(documentImage ? { lossless: true, effort: 4 } : { quality: 85, effort: 4 }).toFile(path.join(out, target));
      map[rel] = target;
      report.images++;
    } else {
      await fs.mkdir(path.dirname(path.join(out, target)), { recursive: true });
      await fs.copyFile(file, path.join(out, target));
    }
    report.outputBytes += (await fs.stat(path.join(out, target))).size;
  }
  await fs.writeFile(path.join(out, 'asset-map.js'), 'window.YEIL_ASSETS=' + JSON.stringify(map) + ';\n');
  console.log(JSON.stringify(report));
}
build().catch(err => { console.error(err); process.exitCode = 1; });
