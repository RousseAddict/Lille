import { generate } from './buildings.js'

fetch('./assets/lille.bin')
  .then((res) => generate(res, (tile, buffers) => postMessage(tile, buffers)))
  .then(() => postMessage({ done: true }))
  .catch((e) => postMessage({ error: e.message }))
