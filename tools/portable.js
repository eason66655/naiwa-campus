// Produce a single HTML file. Everything, including the GLB and Three.js license, travels with it.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const read = (p) => readFile(resolve(root, p), 'utf8')
const glb = (await readFile(resolve(root, 'dist/naiwa.glb'))).toString('base64')
let page = await read('dist/index.html')
const src = page.match(/<script [^>]*src="\/?([^"]+.js)"[^>]*><\/script>/)
const css = page.match(/<link [^>]*href="\/?([^"]+.css)"[^>]*>/)
let js = await read('dist/' + src[1])
if (!js.includes('./naiwa.glb')) throw Error('Model path changed')
js = js.replace('./naiwa.glb', () => 'data:model/gltf-binary;base64,' + glb).replace(/<\/script/gi, '<\\/script')
const style = await read('dist/' + css[1])
const license = await read('node_modules/three/LICENSE')
page = page
  .replace(src[0], '')
  .replace(css[0], () => '<style>' + style + '</style>')
  .replace('</body>', () => '<!--\n' + license + '\n-->\n<script type="module">' + js + '</script></body>')
await writeFile(resolve(root, process.argv[2] || '../奶娃-广东机电校园漫游记.html'), page)
if (!process.argv[2]) {
  await mkdir(resolve(root, 'play'), { recursive: true })
  await writeFile(resolve(root, 'play/naiwa.html'), page)
}
console.log('Portable game generated (' + (page.length / 1e6).toFixed(2) + ' MB)')
