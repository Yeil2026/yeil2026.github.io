import fs from 'node:fs';
import path from 'node:path';

// Preserve the existing site dataset; never execute content.js.
const root = path.resolve(process.argv[2] || '.');
const contentPath = path.join(root, 'content.js');
const raw = fs.readFileSync(contentPath, 'utf8').trim();
const match = raw.match(/^window\.YEIL\s*=\s*([\s\S]*?);?\s*$/);
if (!match) throw new Error('content.js must contain only window.YEIL = JSON data');
const data = JSON.parse(match[1]);
if (!Array.isArray(data.posts)) throw new Error('Existing posts array missing');
const inbox = path.join(root, 'incoming');
const files = fs.existsSync(inbox) ? fs.readdirSync(inbox).filter(n => n.endsWith('.json')).sort() : [];
const ids = new Set(data.posts.map(p => p.id));
const additions = [];
const now = new Date();
for (const file of files) {
  const p = JSON.parse(fs.readFileSync(path.join(inbox, file), 'utf8'));
  if (typeof p.id !== 'string' || !/^[a-zA-Z0-9_-]{1,100}$/.test(p.id)) throw new Error(`${file}: invalid id`);
  if (ids.has(p.id)) continue;
  if (p.publicationApproved !== true) throw new Error(`${file}: publication approval missing`);
  if (p.publishAt) {
    const when = new Date(p.publishAt);
    if (Number.isNaN(+when) || !/(Z|[+-]\d{2}:\d{2})$/.test(p.publishAt)) throw new Error(`${file}: publishAt needs timezone`);
    if (when > now) continue;
  }
  if (typeof p.title !== 'string' || !p.title.trim() || typeof p.body !== 'string' || !p.body.trim()) throw new Error(`${file}: title/body missing`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(p.date) || Number.isNaN(Date.parse(p.date)) || new Date(p.date).toISOString().slice(0,10) !== p.date) throw new Error(`${file}: invalid date`);
  if (!Number.isInteger(p.category) || p.category < 0) throw new Error(`${file}: invalid category`);
  const section = p.section || 'gallery';
  if (!['gallery', 'events', 'media'].includes(section)) throw new Error(`${file}: unsupported section`);
  const categories = data.menu?.[section]?.categories;
  const defaultCount = {gallery:3, events:3, media:3}[section];
  if (p.category >= (categories?.length ?? defaultCount)) throw new Error(`${file}: category out of range`);
  if (!Array.isArray(p.images) || !p.images.length || p.images.length > 30) throw new Error(`${file}: 1–30 images required`);
  for (const src of p.images) {
    if (typeof src !== 'string' || !/^assets\/weekly\/[a-zA-Z0-9/_-]+\.(jpg|jpeg|png|webp)$/i.test(src) || src.includes('..')) throw new Error(`${file}: invalid image path`);
    if (!fs.statSync(path.join(root, src)).isFile()) throw new Error(`${file}: image missing`);
  }
  additions.push({id:p.id,section,category:p.category,date:p.date,title:p.title.trim(),body:p.body,images:p.images,attachments:[],youtube:'',video:'',link:''});
  ids.add(p.id);
}
// Validate the entire batch before writing anything. A repeated run adds no duplicate posts.
if (additions.length) {
  data.posts.push(...additions);
  const temp = contentPath + '.tmp';
  fs.writeFileSync(temp, 'window.YEIL = ' + JSON.stringify(data, null, 2) + ';\n');
  fs.renameSync(temp, contentPath);
}
console.log(JSON.stringify({added:additions.length,total:data.posts.length}));
