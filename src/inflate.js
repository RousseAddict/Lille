import { gunzipSync } from 'fflate'

// Avoid copying streamed geometry on modern browsers. Older versions of
// Safari can fetch a gzip file even when the Streams API is unavailable.
export async function inflate(response, length) {
  let bytes
  if (typeof DecompressionStream === 'undefined' || !response.body?.pipeThrough) {
    bytes = gunzipSync(new Uint8Array(await response.arrayBuffer()))
  } else {
    const stream = response.body.pipeThrough(new DecompressionStream('gzip'))
    if (!length) return new Response(stream).arrayBuffer()
    bytes = new Uint8Array(length)
    const reader = stream.getReader()
    let offset = 0
    while (true) {
      const { value, done } = await reader.read()
      if (done) break
      bytes.set(value, offset)
      offset += value.length
    }
    if (offset !== length) throw Error('Incomplete tile')
  }
  if (length && bytes.length !== length) throw Error('Incomplete tile')
  return bytes.buffer
}
