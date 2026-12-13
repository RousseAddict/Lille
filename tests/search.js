import assert from 'node:assert/strict'
import { places } from '../src/places.js'
import { searchViewpoints } from '../src/viewpointSearch.js'

const files = (query) => searchViewpoints(query).map((i) => places[i].file)
assert.deepEqual(
  files('  '),
  places.map((p) => p.file),
)
for (const [i, place] of places.entries()) {
  assert.equal(searchViewpoints(place.title)[0], i, place.title)
  assert(searchViewpoints(place.label).includes(i), place.label)
}
assert.deepEqual(files('  oPÉra  '), ['opera', 'parvis', 'approche'])
assert.deepEqual(files('sacre coeur'), ['sacre', 'portails'])
assert.deepEqual(files('sacre-coeur'), files('Sacré-Cœur'))
assert.deepEqual(files("GRAND'PLACE"), files('grand place'))
assert.deepEqual(files('grandplace'), files('Grand’Place'))
assert.deepEqual(files('rue dangleterre'), ['angleterre'])
assert.deepEqual(files('29 pollet bonte'), ['bonte29'])
assert.equal(files('bonte pollet')[0], 'bonte')
assert.equal(files('port')[0], 'port')
assert.equal(files('wazemmes')[0], 'quartierwaz')
for (const id of ['flandres', 'europe', 'stso']) assert(files('gare').includes(id))
assert.deepEqual(files('gare de lille flandres'), ['flandres'])
for (const id of ['grand', 'bourse', 'deesse']) assert(files('grand place').includes(id))
assert.deepEqual(files('oignons vieux lille'), ['oignons'])
assert.deepEqual(files('vauban catho chapelle'), ['joseph'])
assert.equal(files('rue du pas')[0], 'pas')
assert.equal(files('rue des stations')[0], 'ruestations')
assert(files('faculte juridique').includes('droit'))
assert(files('porte de douai').includes('novalille'))
assert(files('deule citadelle').includes('bras'))
assert.equal(files('crown plaza')[0], 'crowne')
assert.equal(files('hilton lille')[0], 'hilton')
assert(files('crowne plaza').includes('hilton'))
assert.equal(files('boulevard de leeds')[0], 'leeds')
assert(files('leeds lille europe').includes('crowne'))
assert.equal(files('zenith')[0], 'zenith')
assert.equal(files('grand palais')[0], 'grandpalais')
assert(files('congrexpo').includes('expositions'))
assert.equal(files('rue javary')[0], 'javary')
assert.deepEqual(files('gare inconnue'), [])
console.log('Viewpoint names, aliases and neighborhoods passed')
