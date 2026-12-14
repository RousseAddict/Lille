import { gzipSync } from 'node:zlib'
import { axes } from '../src/streetAxes.js'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import sharp from 'sharp'
import { places } from '../src/places.js'

mkdirSync('dist/map', { recursive: true })
writeFileSync('dist/map/streets.bin', gzipSync(JSON.stringify(axes)))
mkdirSync('dist/thumb', { recursive: true })
// The overview stays underneath the visible tiles during zoom and pan.
const overview = []
for (let y = 0; y < 6; y++) {
  for (let x = 0; x < 9; x++) {
    const source = sharp('map-source/' + x + '-' + y + '.jpg')
    overview.push({ input: await source.clone().resize(192).png().toBuffer(), left: 192 * x, top: 192 * y })
    await source.clone().resize(512).jpeg({ quality: 78 }).toFile('dist/map/m-' + x + '-' + y + '.jpg')
    for (let j = 0; j < 3; j++) {
      for (let i = 0; i < 3; i++) {
        await source.clone().extract({ left: 512 * i, top: 512 * j, width: 512, height: 512 })
          .jpeg({ quality: 84 }).toFile('dist/map/h-' + (3 * x + i) + '-' + (3 * y + j) + '.jpg')
      }
    }
  }
}
await sharp({ create: { width: 1728, height: 1152, channels: 3, background: 'black' } })
  .composite(overview).jpeg({ quality: 87 }).toFile('dist/map/overview.jpg')
for (const { file } of places) {
  const source = 'dist/views/' + file + '.jpg'
  if (!existsSync(source)) throw Error('Run node scripts/photos.mjs ' + file + ' to render the missing tour view')
  await sharp(source).resize(180).jpeg({ quality: 76 }).toFile('dist/thumb/' + file + '.jpg')
}
