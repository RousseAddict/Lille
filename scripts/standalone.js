import { readFileSync, writeFileSync, readdirSync } from 'node:fs'

export function standalone() {
  const read = (file) => readFileSync('dist/' + file, 'utf8')
  const encode = (file) => readFileSync('dist/' + file).toString('base64')
  const worker = read('worker.js').replace(
    './assets/lille.bin',
    'data:application/octet-stream;base64,' + encode('assets/lille.bin'),
  )
  const files = { addresses: 'data:application/octet-stream;base64,' + encode('addresses.bin') }
  for (const name of readdirSync('dist/assets').filter((n) => n.endsWith('.webp'))) {
    files[name.slice(0, -5)] = 'data:image/webp;base64,' + encode('assets/' + name)
  }
  files.streets = 'data:application/octet-stream;base64,' + encode('map/streets.bin')
  files.overview = 'data:image/jpeg;base64,' + encode('map/overview.jpg')
  files.thumbs = {}
  for (const name of readdirSync('dist/thumb')) {
    files.thumbs[name.slice(0, -4)] = 'data:image/jpeg;base64,' + encode('thumb/' + name)
  }
  const boot =
    'window.localFiles=' +
    JSON.stringify(files) +
    ';localFiles.worker=URL.createObjectURL(new Blob([' +
    JSON.stringify(worker) +
    '],{type:"text/javascript"}));\n' +
    read('boot.js')
  const css = read('style.css').replace(
    /\.\/fonts\/[\w-]+\.woff2/g,
    (name) => 'data:font/woff2;base64,' + encode(name),
  )
  const html = read('index.html')
    .replace(/<link rel="stylesheet" href="\.\/style\.css"\s*\/?\>/, () => '<style>' + css + '</style>')
    .replace(
      '<script src="./boot.js"></script>',
      () => ['main', 'flat'].map(name =>
        '<script type="text/plain" id="' + name + 'Source">' +
        read(name + '.js').replaceAll('</script', '<\\/script') + '</script>',
      ).join('') + '<script>' + boot.replaceAll('</script', '<\\/script') + '</script>',
    )
  if (!html.includes('<style>') || !html.includes('window.localFiles='))
    throw Error('Standalone build is missing scripts or styles')
  writeFileSync('Lille.html', html + '\n<!--\n' + read('NOTICES.txt').replaceAll('-->', '-- >') + '\n-->')
}
