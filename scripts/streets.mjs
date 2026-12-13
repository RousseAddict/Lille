// Compile IGN street axes for the website and the embedded offline viewer.
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'
const dir = process.argv[2] || '.cache'
mkdirSync(dir, { recursive: true })
const prefixes = {
  R: 'Rue',
  PL: 'Place',
  AV: 'Avenue',
  BD: 'Boulevard',
  ALL: 'Allée',
  SEN: 'Sentier',
  RES: 'Résidence',
  PAS: 'Passage',
  RLE: 'Ruelle',
  FACADE: 'Façade',
  QU: 'Quai',
  IMP: 'Impasse',
  COUR: 'Cour',
  CHE: 'Chemin',
  PRV: 'Parvis',
  SQ: 'Square',
  CITE: 'Cité',
  PONT: 'Pont',
  CRS: 'Cours',
  VLA: 'Villa',
  PLE: 'Passerelle',
  CLOS: 'Clos',
  VC: 'Voie',
  VOI: 'Voie',
  PAV: 'Pavé',
  PORT: 'Port',
}
const accents = {
  BETHUNE: 'Béthune',
  GENERAL: 'Général',
  MARECHAL: 'Maréchal',
  LIBERTE: 'Liberté',
  REPUBLIQUE: 'République',
  THEATRE: 'Théâtre',
  SEBASTOPOL: 'Sébastopol',
  SOLFERINO: 'Solférino',
  LEON: 'Léon',
  NORD: 'Nord',
  BARTHELEMY: 'Barthélemy',
  BASSEE: 'Bassée',
  LIEGE: 'Liège',
  LEONARD: 'Léonard',
  UNIVERSITE: 'Université',
  GARE: 'Gare',
  EGLISE: 'Église',
  PREFECTURE: 'Préfecture',
  ILE: 'Île',
  HALLEVY: 'Halévy',
  HALEVY: 'Halévy',
  METRO: 'Métro',
  OPERA: 'Opéra',
  CITADELLE: 'Citadelle',
  CITE: 'Cité',
  FOSSE: 'Fossé',
  PRESIDENT: 'Président',
  JEAN: 'Jean',
  PASTEUR: 'Pasteur',
  GANTOIS: 'Gantois',
  MARCHE: 'Marché',
  GRAND: 'Grand',
  VIEUX: 'Vieux',
  TRESSIN: 'Tressin',
  LILLE: 'Lille',
  CHATEAU: 'Château',
  EDOUARD: 'Édouard',
  FACADE: 'Façade',
  BEAUX: 'Beaux',
  CLEMENCEAU: 'Clemenceau',
  PALAIS: 'Palais',
  HOPITAL: 'Hôpital',
  FREDERIC: 'Frédéric',
  CATHEDRALE: 'Cathédrale',
  ROYALE: 'Royale',
  ECOLE: 'École',
  LABBE: 'Labbé',
  ESPERANCE: 'Espérance',
  BIGO: 'Bigo',
  EMILE: 'Émile',
  ANGELS: 'Angels',
  DESIREE: 'Désirée',
  ABBAYE: 'Abbaye',
  CIMETIERE: 'Cimetière',
  PAVE: 'Pavé',
  IENA: 'Iéna',
  DETOURNEE: 'Détournée',
  MONTEE: 'Montée',
  GRANDE: 'Grande',
  CHAUSSEE: 'Chaussée',
  BLE: 'Blé',
  MUSEE: 'Musée',
  BASSE: 'Basse',
  SOCIETE: 'Société',
  NAPOLEON: 'Napoléon',
  MOSELLE: 'Moselle',
  BERNARD: 'Bernard',
  VETERANS: 'Vétérans',
  LEFEBVRE: 'Lefebvre',
  PAVEE: 'Pavée',
  PORTE: 'Porte',
  HOTEL: 'Hôtel',
  ARTS: 'Arts',
  DEULE: 'Deûle',
  FIVES: 'Fives',
  EUGENE: 'Eugène',
  CAIL: 'Cail',
  ECOLES: 'Écoles',
  BOURGEOIS: 'Bourgeois',
  PIERRE: 'Pierre',
  AVINEE: 'Avinée',
  PARE: 'Paré',
  LAINE: 'Laine',
  VERHAEGHE: 'Verhaeghe',
  ANDRE: 'André',
  ALLEE: 'Allée',
}
function label(str) {
  const raw = str.replaceAll("'", '’').trim().replace(/\s+/g, ' ')
  if (raw !== raw.toUpperCase()) return raw
  const [prefix, ...tail] = raw.split(' ')
  if (!prefixes[prefix] || !tail.length) return ''
  const words = tail
    .join(' ')
    .replace(/\b([LD]) /g, '$1’')
    .replace(/[A-ZÀ-Ü]+/g, (token, at, s) => {
      if (['DE', 'LA', 'DU', 'DES', 'LES', 'AUX', 'AU', 'SUR', 'EN', 'D', 'L'].includes(token))
        return token.toLowerCase()
      if (token === 'LE' && !s.includes('CORBUSIER')) return 'le'
      return accents[token] || token[0] + token.slice(1).toLowerCase()
    })
  return prefixes[prefix] + ' ' + words
}
const features = new Map(),
  routes = new Map()
for (let j = 0; j < 6; j++)
  for (let i = j === 0 ? 0 : -1; i < (j >= 4 ? 1 : j === 0 ? 2 : 3); i++) {
    const file = dir + '/network' + j + i + '.json',
      x = -2560 + i * 2304,
      z = -2048 + j * 1152
    if (!existsSync(file)) {
      const box = [
        3.0635 + x / 70750,
        50.63715 - (z + 1152) / 111240,
        3.0635 + (x + 2304) / 70750,
        50.63715 - z / 111240,
      ]
        .map((n) => n.toFixed(8))
        .join(',')
      const res = await fetch(
        'https://data.geopf.fr/wfs/ows?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetFeature&TYPENAMES=BDTOPO_V3:troncon_de_route&OUTPUTFORMAT=application/json&SRSNAME=EPSG:4326&COUNT=5000&PROPERTYNAME=geometrie,nature,nom_collaboratif_gauche,nom_collaboratif_droite,importance,largeur_de_chaussee,etat_de_l_objet&BBOX=' +
          box +
          ',EPSG:4326',
      )
      if (!res.ok) throw Error(res.status)
      writeFileSync(file, await res.text())
    }
    const geo = JSON.parse(readFileSync(file))
    if (geo.numberReturned !== geo.numberMatched) throw Error('Incomplete ' + file)
    for (const row of geo.features) {
      if (
        j >= 4 &&
        !row.geometry.coordinates.some(([lon, lat]) => {
          const x = (lon - 3.0635) * 70750,
            z = (50.63715 - lat) * 111240
          return x > -3072 && x < -512 && z < 4070
        })
      )
        continue
      features.set(row.id, row)
    }
  }
// Several carriageways have no collaborative street name at the municipal
// boundary. Retain the IGN geometry and group only these links with their
// approach road. The parallel cycle paths stay out of the traffic layer.
const churchill = new Map()
for (const [road, ids] of [
  [
    'Boulevard Robert Schuman',
    [
      19963247, 8513220, 8516122, 15934181, 8516123, 19963246, 12395986, 8516137, 19963245, 20074552, 8513284,
      8513291, 8513293,
    ],
  ],
  ['Rue du Général de Gaulle', [8516124, 20188045, 8516140, 19963250, 12395961, 8516141]],
  ['Boulevard Pierre de Coubertin', [19663322]],
]) {
  for (const id of ids) churchill.set('troncon_de_route.' + id, road)
}
for (let { id, properties: p, geometry: g } of features.values()) {
  let title = label(p.nom_collaboratif_gauche || p.nom_collaboratif_droite || churchill.get(id) || '')
  title = title
    .replace(/^Port Fluvial (\d+)Eme /, 'Port fluvial · $1ᵉ ')
    .replace(/^Port Fluvial 1Ere /, 'Port fluvial · 1ʳᵉ ')
    .replace('du Prieure', 'du Prieuré')
    .replace(/^Rue du Général De Gaulle$/, 'Rue du Général de Gaulle')
    .replace(/^Boulevard Pierre De Coubertin$/, 'Boulevard Pierre de Coubertin')
    .replace('Saint Hubert', 'Saint-Hubert')
    .replace('Saint-Andre', 'Saint-André')
    .replace('Saint-Sebastien', 'Saint-Sébastien')
    .replace('Peuple Belge', 'Peuple-Belge')
    .replace('Rue du Pont Neuf', 'Rue du Pont-Neuf')
    .replace('Rue Jean Jacques Rousseau', 'Rue Jean-Jacques Rousseau')
    .replace(/^Rue Massena$/, 'Rue Masséna')
    .replace('Sec Arembault', 'Sec-Arembault')
    .replace(/^Rue des Freres Vaillant$/, 'Rue des Frères Vaillant')
    .replace(/^Rue de la Tranquillite$/, 'Rue de la Tranquillité')
    .replace(/^Voie 10ème Rue port de Lille$/, 'Port fluvial · 10ᵉ Rue')
    .replace(/^Rue des 2 Epees$/, 'Rue des Deux Épées')
    .replace(/^Rue du Nouveau Siecle$/, 'Rue du Nouveau Siècle')
    .replace(/^Rue Saint-Etienne$/, 'Rue Saint-Étienne')
    .replace(/^Place Pierre Mendes France$/, 'Place Pierre Mendès France')
    .replace(/^Rue Fenelon$/, 'Rue Fénelon')
    .replace(/^Rue de Trevise$/, 'Rue de Trévise')
    .replace(/^rue (Léon Blum|du Professeur Lamaze)$/, 'Rue $1')
    .replace(/^Boulevard des Cites Unies$/, 'Boulevard des Cités Unies')
    .replace(/^Rue des Deportes$/, 'Rue des Déportés')
    .replace('Bonte Pollet', 'Bonte-Pollet')
    .replace('Bigo Danel', 'Bigo-Danel')
    .replace('Barthelemy Dorez', 'Barthélemy Dorez')
  if (!title || p.etat_de_l_objet !== 'En service' || g.type !== 'LineString') continue
  const path = []
  for (const [lon, lat] of g.coordinates) {
    const x = Math.round((lon - 3.0635) * 70750),
      z = Math.round((50.63715 - lat) * 111240)
    if (path.at(-2) !== x || path.at(-1) !== z) path.push(x, z)
  }
  if (path.length < 4) continue
  // The connection between the turning loop and Le Corbusier is pedestrian paving.
  if (title === 'Avenue Willy Brandt' && path.includes(550) && path.includes(-48)) continue
  let rank =
    title.startsWith('Boulevard') || title.startsWith('Place')
      ? 3
      : title.startsWith('Avenue') || Number(p.importance) <= 3
        ? 2
        : p.nature === 'Sentier'
          ? 0
          : 1
  if (!routes.has(title)) routes.set(title, [])
  routes.get(title).push([rank, ...path])
}
// The older road axis cuts through the lycée. Follow the open F7 trusses
// and the apron at the eastern entrance instead.
routes.set('Passage de l’Internationale', [[0, 2030, 1087, 2049, 1079, 2117, 1053, 2164, 1035]])
const rows = [...routes].sort(([a], [b]) => a.localeCompare(b, 'fr'))
writeFileSync(
  'src/streetAxes.js',
  '// Generated by scripts/streets.mjs from IGN BD TOPO. Name and [rank, x1, z1, ...] routes.\nexport const axes = [\n' +
    rows.map((row) => '  ' + JSON.stringify(row) + ',').join('\n') +
    '\n]\n',
)
console.log(rows.length + ' named roads and spaces')
