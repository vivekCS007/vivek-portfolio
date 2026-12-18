// Bundle the already-built page for use directly from disk, with no server.
import { readFileSync, writeFileSync } from 'node:fs'
import { join, dirname, extname } from 'node:path'
import { profile } from '../src/data/profile.js'
const read = (path) => readFileSync(join('dist', path), 'utf8')
const types = {
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.pdf': 'application/pdf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
}
function data(path) {
  const mime = types[extname(path)]
  if (!mime) throw new Error('Unsupported type ' + path)
  return 'data:' + mime + ';base64,' + readFileSync(join('dist', path)).toString('base64')
}
let html = read('index.html')
const script = html.match(/<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/)
const styles = html.match(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/)
if (!script || !styles) throw new Error('Expected one Vite entry and one stylesheet')
let js = read(script[1])
for (const file of [profile.photo, profile.resume]) {
  if (!js.includes(file)) throw new Error('Missing asset ' + file)
  const uri = data(file)
  js = js.replaceAll(file, () => uri)
  html = html.replaceAll(file, () => uri)
}
const css = read(styles[1]).replace(/url\(["']?([^"')]+)["']?\)/g, (_, file) =>
  file.startsWith('data:')
    ? 'url(' + file + ')'
    : 'url(' + data(join(dirname(styles[1]), file)) + ')',
)
const licenses = ['fonts/dm-sans-OFL.txt', 'fonts/jetbrains-mono-OFL.txt', 'licenses.txt']
  .map(read)
  .join('\n')
html = html
  .replace('./mark.svg', data('mark.svg'))
  .replace(styles[0], () => '<style>' + css + '</style>')
  .replace(script[0], '')
html = html.replace(
  '</body>',
  () =>
    '<script>window.__PORTFOLIO_SNAPSHOT__=' +
    read('coding-stats.json').replaceAll('<', '\\u003c') +
    '</script><script type="module">' +
    js.replace(/<\/script/gi, '<\\/script') +
    '</script>\n<!--' +
    licenses.replaceAll('--', '- -') +
    '-->\n</body>',
)
writeFileSync('standalone.html', html)
console.log('Created standalone.html')
