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
assert(files('saint sauveur').includes('parcstso'))
assert(files('camille guerin').includes('triplex'))
assert(files('ligne 2').includes('valenciennes'))
assert(files('st so').includes('bazaar'))
assert.deepEqual(files('gare de lille flandres'), ['flandres'])
for (const id of ['grand', 'bourse', 'deesse']) assert(files('grand place').includes(id))
assert.deepEqual(files('oignons vieux lille'), ['oignons'])
assert.deepEqual(files('vauban catho chapelle'), ['joseph'])
assert.equal(files('rue du pas')[0], 'pas')
assert.equal(files('rue des stations')[0], 'ruestations')
assert(files('faculte juridique').includes('droit'))
assert(files('porte de douai').includes('novalille'))
assert(files('deule citadelle').includes('bras'))
assert(files('palais des congres').includes('facepalais'))
assert(files('cite administrative').includes('citezenith'))
assert(files('metropole europeenne').includes('biotope'))
assert.equal(files('chu de lille')[0], 'chu')
assert(files('cardiologie').includes('coeurpoumon'))
assert(files('lille sud').includes('cavaignac'))
assert(files('metro ligne 1').includes('eurasante'))
assert(files('passerelle A25').includes('passerellea25'))
assert(files('faubourg de bethune').includes('faubourgbethune'))
assert.equal(files('crown plaza')[0], 'crowne')
assert.equal(files('hilton lille')[0], 'hilton')
assert(files('crowne plaza').includes('hilton'))
assert.equal(files('boulevard de leeds')[0], 'leeds')
assert(files('leeds lille europe').includes('crowne'))
assert.equal(files('zenith')[0], 'zenith')
assert.equal(files('grand palais')[0], 'grandpalais')
assert(files('congrexpo').includes('expositions'))
assert.equal(files('rue javary')[0], 'javary')
assert.equal(files('colonne de la deesse')[0], 'deesse')
assert.equal(files('statue de la deesse')[0], 'bronze')
assert.equal(files('bronze grand place')[0], 'bronze')
assert.equal(files('palais de justice')[0], 'justice')
assert.equal(files('nouveau palais de justice')[0], 'tribunal')
assert.equal(files('tribunal judiciaire de lille')[0], 'tribunal')
assert(files('toiture bateliers').includes('toitjustice'))
assert.equal(files('rue des bateliers')[0], 'bateliers')
assert(files('schuman coubertin').includes('schuman'))
assert.equal(files('jardin gandhi')[0], 'gandhi')
assert.equal(files('rue d amiens')[0], 'amiens')
for (const [query, file] of [
  ['louis niquet', 'bethanie'],
  ['arcuriales', 'arcuriales'],
  ['thumesnil', 'courmont'],
  ['deconynck', 'deconynck'],
  ['faubourg notre dame', 'aiglon'],
  ['meurein', 'edilys'],
  ['catel beghin', 'catel'],
  ['73 rue des stations', 'stjean'],
  ['73 rue des stations', 'courjean'],
])
  assert(files(query).includes(file), query)
assert.equal(files('porte de paris')[0], 'porteparis')
for (const id of ['porteparis', 'vollant', 'victoire', 'jardinsvollant'])
  assert(files('Simon Vollant').includes(id))
assert(files('hotel de ville').includes('geants'))
assert.equal(files('lyderic')[0], 'geants')
assert.equal(files('beffroi')[0], 'beffroi')
assert.equal(files('fort saint sauveur')[0], 'reduit')
assert.equal(files('hospice gantois')[0], 'gantois')
assert.equal(files('eglise saint sauveur')[0], 'eglisesauveur')
assert(files('supermarché match').includes('hallescentrales'))
assert(files('dumont urville').includes('ekla'))
assert(files('la poste inkermann').includes('hotelpostes'))
assert.deepEqual(files('gare inconnue'), [])
console.log('Viewpoint names, aliases and neighborhoods passed')
