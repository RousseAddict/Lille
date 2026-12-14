import { execFileSync } from 'node:child_process'
import { standalone } from './scripts/standalone.js'
import { context } from 'esbuild'
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'

mkdirSync('dist', { recursive: true })
cpSync('public', 'dist', { recursive: true })
cpSync('index.html', 'dist/index.html')
writeFileSync('dist/style.css', ['style.css', 'report.css'].map(file => readFileSync('public/' + file, 'utf8')).join('\n'))
const notices = [
  'node_modules/three/LICENSE',
  'node_modules/fflate/LICENSE',
  'node_modules/lucide/LICENSE',
  'public/fonts/dm-sans.txt',
  'public/fonts/source-serif-4.txt',
]
writeFileSync('dist/NOTICES.txt', notices.map((path) => readFileSync(path, 'utf8')).join('\n\n'))

const dev = process.argv.includes('--serve')
execFileSync(process.execPath, ['scripts/mobile.mjs'], { stdio: 'inherit' })
execFileSync(process.execPath, ['scripts/flat.mjs'], { stdio: 'inherit' })
const project = await context({
  entryPoints: ['src/boot.js', 'src/main.js', 'src/worker.js', 'src/flat.js'],
  bundle: true,
  define: { 'globalThis.lilleRevision': JSON.stringify(process.env.GITHUB_SHA?.slice(0, 8) || 'local') },
  format: 'iife',
  outdir: 'dist',
  minify: !dev,
  sourcemap: dev ? 'inline' : false,
  target: ['es2017'],
})
await project.rebuild()
if (dev) {
  const { port } = await project.serve({
    servedir: 'dist',
    host: '127.0.0.1',
    port: Number(process.env.PORT || 5173),
  })
  console.log('Lille is ready at http://127.0.0.1:' + port)
} else {
  await project.dispose()
  standalone()
  console.log('Built dist/ and Lille.html')
}
