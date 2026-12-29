// Transform only the publish directory. Keep source pages usable directly via file://.
const fs = require('fs');
const path = require('path');
const { createHash } = require('crypto');
const root = path.resolve(process.argv[2]);
const fingerprint = data => createHash('sha256').update(data).digest('hex').slice(0, 12);
const versions = new Map();

function asset(url, from) {
  if (!url || /^(?:[a-z]+:|\/|#)/i.test(url)) return url;
  const [raw, fragment] = url.split('#');
  const [name, query = ''] = raw.split('?');
  if (!/\.(?:css|js|webp|png|jpe?g|svg|gif|ico|woff2?|mp4|pdf|html)$/i.test(name)) return url;
  const file = path.resolve(path.dirname(from), decodeURIComponent(name));
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file)) return url;
  // Links between main pages always keep the human-readable route.
  if (name.endsWith('.html') && path.dirname(file) === root) return url;
  if (!versions.has(file)) versions.set(file, fingerprint(fs.readFileSync(file)));
  const params = new URLSearchParams(query.replace(/&amp;/g, '&'));
  params.set('v', versions.get(file));
  return name + '?' + params.toString().replace(/&/g, '&amp;') + (fragment ? '#' + fragment : '');
}

function rewrite(file, transform) {
  const source = fs.readFileSync(file, 'utf8');
  const output = transform(source, file);
  if (output !== source) fs.writeFileSync(file, output);
}

function css(source, file) {
  return source.replace(/url\((['"]?)([^'")]+)\1\)/g, (_, q, url) =>
    'url(' + q + asset(url, file) + q + ')');
}

function html(source, file) {
  const output = source.replace(/\s(src|href|poster|srcset|data-full-src|data-agent-image|data-narrow-image)=(["'])(.*?)\2/gs,
    (match, key, q, url) => {
      const value = key === 'srcset'
        ? url.replace(/(^|,\s*)([^\s,]+)/g, (_, prefix, src) => prefix + asset(src, file))
        : asset(url, file);
      return match.replace(url, () => value);
    });
  if (path.dirname(file) !== root) return output;
  const tag = '<meta name="portfolio-version" content="' + fingerprint(output) + '">';
  return output.replace('<meta charset="utf-8">', '$&' + tag);
}

// Version dependencies before their parents so an asset change also updates its page.
function findFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(item => {
    const file = path.join(dir, item.name);
    return item.isDirectory() ? findFiles(file) : [file];
  });
}
const files = findFiles(root).filter(file => !file.endsWith('.html') ||
  path.dirname(file) === root || file.startsWith(path.join(root, 'demos') + path.sep));
for (const file of files.filter(f => f.endsWith('.css'))) rewrite(file, css);
for (const name of ['home-lanyard.js', 'assets/about/flight/intro.js']) {
  rewrite(path.join(root, name), (source, file) =>
    source.replace(/'(assets\/three-lanyard\.js|engine\.min\.js|trip\.js)'/g,
      (_, url) => "'" + asset(url, file) + "'"));
}
const pages = files.filter(f => f.endsWith('.html'));
for (const file of pages.filter(f => path.dirname(f) !== root && !f.endsWith('/index.html'))) rewrite(file, html);
for (const file of pages.filter(f => path.dirname(f) !== root && f.endsWith('/index.html'))) rewrite(file, html);
for (const file of pages.filter(f => path.dirname(f) === root)) rewrite(file, html);
