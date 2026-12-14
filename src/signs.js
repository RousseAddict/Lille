import { CanvasTexture } from 'three'
import { LETTERS } from './geometry.js'

// One atlas keeps dial faces and lettering in the same draw call as the architecture.
const labels = [
  ['GARE   DE   LILLE   FLANDRES', 'bold 80px Georgia', '#ffe09a'],
  ['GARE DE LILLE FLANDRES', '80px Arial', '#ffffff'],
  ['GARE DE LILLE EUROPE', '80px Arial', '#ffffff'],
  ['Westfield', 'italic bold 108px Georgia', '#ff2a30'],
  ['EURALILLE', '78px Arial', '#ffffff'],
  ['T R I P O S T A L', 'bold 90px Arial', '#ffffff'],
  ['SNCF', 'italic bold 90px Arial', '#ffffff'],
  ['LILLE EUROPE', 'bold 86px Arial', '#ffffff'],
]
// Shop signs use the lower half beside the clock and both halves beyond the station labels.
const shops = {
  oscar: ['CHU – Centre Oscar Lambret', 'bold 49px Arial', '#ffffff'],
  eurasante: ['CHU – Eurasanté', 'bold 49px Arial', '#ffffff'],
  huriez: ['HÔPITAL CLAUDE HURIEZ', 'bold 50px Arial', '#273446'],
  salengro: ['Hôpital Roger Salengro', 'bold 49px Arial', '#243145'],
  maternite: ['Hôpital Jeanne de Flandre', 'bold 49px Arial', '#ffffff'],
  calmette: ['HÔPITAL ALBERT CALMETTE', 'bold 48px Arial', '#ffffff'],
  centreOscar: ['Centre Oscar Lambret', 'bold 51px Arial', '#ffffff'],
  chr: ['Lille CHR', 'bold 56px Arial', '#ffffff'],
  cardiologie: ['INSTITUT CŒUR POUMON', 'bold 50px Arial', '#ffffff'],
  chu: ['CHU DE LILLE', 'bold 48px Arial', '#ffffff'],
  oldCite: ['CITÉ ADMINISTRATIVE', 'bold 49px Arial', '#fff6db'],
  biotope: ['MÉTROPOLE EUROPÉENNE DE LILLE', 'bold 49px Arial', '#f4f3ed'],
  region: ['Région Hauts-de-France', 'bold 49px Arial', '#ffffff'],
  tribunalLille: ['PALAIS DE JUSTICE', 'bold 49px Arial', '#f5f4ed'],
  bateliers: ['RUE DES BATELIERS', 'bold 49px Arial', '#ffffff'],
  landGandhi: ['Jardin Gandhi', 'bold 52px Arial', '#ffffff'],
  churchill: ['Plaine Winston Churchill', '49px Arial', '#ffffff'],
  palaisLille: ['Lille Grand Palais', 'bold 57px Arial', '#ffffff'],
  zenith: ['Zénith', 'italic bold 61px Georgia', '#ffffff'],
  expo: ['EXPOSITIONS', 'bold 48px Arial', '#feffe4'],
  congres: ['CONGRÈS', 'bold 50px Arial', '#ffffff'],
  hilton: ['Hilton', 'bold 57px Georgia', '#ffffff'],
  hotelDining: ['R E S T A U R A N T', '46px Arial', '#f1ede2'],
  leeds: ['BOULEVARD DE LEEDS', 'bold 49px Arial', '#ffffff'],
  tournai: ['RUE DE TOURNAI', 'bold 51px Arial', '#ffffff'],
  javary: ['RUE JAVARY', 'bold 51px Arial', '#ffffff'],
  dubuisson: ['BD ÉMILE DUBUISSON', 'bold 48px Arial', '#ffffff'],
  vaillant: ['RUE DES FRÈRES VAILLANT', 'bold 47px Arial', '#ffffff'],
  stationsRue: ['RUE DES STATIONS', 'bold 47px Arial', '#ffffff'],
  portSortie: ['PORT FLUVIAL', 'bold 46px Arial', '#ffffff'],
  versMetz: ['BD DE METZ', 'bold 46px Arial', '#ffffff'],
  versBassee: ['RUE DE LA BASSÉE', 'bold 46px Arial', '#ffffff'],
  faculte: ['FACULTÉ DE DROIT  •  UNIVERSITÉ DE LILLE', 'bold 47px Arial', '#ffffff'],
  buDroit: ['BIBLIOTHÈQUE UNIVERSITAIRE', 'bold 49px Arial', '#ffefdc'],
  univLille: ['Université de Lille', 'bold 48px Arial', '#ffffff'],
  rueAlain: ['RUE ALAIN DE LILLE', 'bold 47px Arial', '#ffffff'],
  citeMarianne: ['CITÉ ADMINISTRATIVE MARIANNE', 'bold 46px Arial', '#f8f7ec'],
  strasbourgSud: ['BOULEVARD DE STRASBOURG', 'bold 47px Arial', '#ffffff'],
  antoine: ['SAINT-ANTOINE DE PADOUE', 'bold 46px Arial', '#fffbee'],
  market: ['market', 'bold 56px Arial', '#ffffff'],
  boucherie: ['LA BOUCHERIE', 'bold 50px Arial', '#ffded3'],
  marketDrive: ['D R I V E', 'bold 51px Arial', '#ffffff'],
  carrefour: ['Carrefour', 'bold 53px Georgia', '#143977'],
  massena: ['RUE MASSÉNA', 'bold 51px Arial', '#ffffff'],
  musset: ['RUE ALFRED DE MUSSET', 'bold 48px Arial', '#ffffff'],
  delavigne: ['RUE CASIMIR DELAVIGNE', 'bold 48px Arial', '#ffffff'],
  latina: ['LATINA CAFÉ', 'bold 51px Arial', '#fff1b4'],
  mama: ['MAMA', 'bold 53px Arial', '#fffef1'],
  shelter: ['S H E L T E R', 'bold 40px Arial', '#fffef7'],
  panorama: ['RESTAURANT PANORAMIQUE', 'bold 46px Arial', '#ffffff'],
  nu: ['nū', 'bold 55px Georgia', '#fffaef'],
  carlton: ['C A R L T O N', 'bold 54px Georgia', '#ffffed'],
  hotel: ['HÔTEL', 'bold 52px Georgia', '#ffffed'],
  stars: ['✶   ✶   ✶   ✶', '44px Arial', '#ffe190'],
  voix: ['L A   V O I X   D U   N O R D', 'bold 48px Arial', '#ffe3a1'],
  furet: ['le furet du nord', 'bold 51px Arial', '#ffffff'],
  books: ['le furet du nord', 'bold 51px Arial', '#e11b29'],
  belle: ['Hôtel Bellevue', 'italic 55px Georgia', '#fff8df'],
  garde: ['THÉÂTRE DU NORD', 'bold 45px Georgia', '#e1b968'],
  fnac: ['fnac', 'bold 59px Arial', '#ffffff'],
  club: ['LE CLUB', '44px Arial', '#ffefe2'],
  bourse: ['LA BOURSE', 'bold 48px Georgia', '#ffe8ab'],
  restaurant: ['GRAND CAFÉ', 'bold 45px Georgia', '#f7e5bd'],
  zara: ['ZARA', '46px Georgia', '#ffffff'],
  papeterie: ['papeterie', '44px Arial', '#fffdf7'],
  librairie: ['librairie', '44px Arial', '#fffdf7'],
  alcide: ['ALCIDE', 'bold 58px Georgia', '#ff3421'],
  small: ['RESTAURANT', '48px Arial', '#f7ead4'],
  voute: ['La Voûte', 'italic 54px Georgia', '#ffffec'],
  brass: ['LE PETIT BOUILLON', '41px Georgia', '#fff5d1'],
  meert: ['M É E R T', 'bold 52px Georgia', '#ffd786'],
  chicoree: ['La Chicorée', 'italic bold 56px Georgia', '#fff9d9'],
  rihour: ['LE RIHOUR', 'bold 48px Georgia', '#fff5e0'],
  paix: ['LA PAIX', 'bold 53px Georgia', '#ffde86'],
  metro: ['M', 'bold 57px Arial', '#fff9ed'],
  palace: ['PALAIS  RIHOUR', 'bold 43px Georgia', '#ffecb4'],
  memorial: ['AUX  LILLOIS', '51px Georgia', '#776758'],
  dates: ['1914    —    1918', '47px Georgia', '#776758'],
  royale: ['RUE  ROYALE', 'bold 48px Arial', '#ffffff'],
  nationale: ['RUE  NATIONALE', 'bold 48px Arial', '#ffffff'],
  esquermoise: ['RUE  ESQUERMOISE', 'bold 48px Arial', '#ffffff'],
  station: ['Rihour', 'bold 49px Arial', '#fffceb'],
  ugc: ['UGC CINÉ CITÉ', 'bold italic 47px Arial', '#fffdfa'],
  cinema: ['UGC', 'bold italic 55px Arial', '#ffffff'],
  printemps: ['PRINTEMPS', 'bold 55px Arial', '#fffdf7'],
  shadow: ['PRINTEMPS', 'bold 55px Arial', '#202020'],
  bethune: ['RUE DE BÉTHUNE', 'bold 46px Arial', '#ffffff'],
  mango: ['MANGO', '51px Arial', '#fffef3'],
  solferino: ['RUE SOLFÉRINO', 'bold 48px Arial', '#ffffff'],
  gantois: ['HERMITAGE GANTOIS', 'bold 48px Georgia', '#f1d397'],
  mairie: ['HÔTEL  DE  VILLE', 'bold 49px Georgia', '#f4cc78'],
  musee: ['PALAIS  DES  BEAUX-ARTS', 'bold 52px Georgia', '#f7db96'],
  republique: ['République • Beaux-Arts', 'bold 46px Arial', '#ffffff'],
  sebasto: ['THÉÂTRE SÉBASTOPOL', 'bold 51px Georgia', '#594539'],
  siecle: ['Le Nouveau Siècle', 'bold 52px Arial', '#ffe5bf'],
  parc: ['PARC JEAN-BAPTISTE LEBAS', 'bold 42px Arial', '#ffffff'],
  hospice: ['HOSPICE COMTESSE', 'bold 45px Georgia', '#edcd95'],
  gand: ['RUE DE GAND', 'bold 54px Arial', '#ffffff'],
  oignons: ['PLACE AUX OIGNONS', 'bold 48px Arial', '#ffffff'],
  monnaie: ['RUE DE LA MONNAIE', 'bold 46px Arial', '#ffffff'],
  tri: ['T R I P O S T A L', 'bold 52px Arial', '#fffef9'],
  newYorker: ['NewYorker', 'bold 52px Georgia', '#402e2d'],
  centre: ['CENTRE COMMERCIAL', 'bold 46px Arial', '#ffffff'],
  flandres: ['Gare Lille Flandres', 'bold 48px Arial', '#ffffff'],
  il: ['ilévia', 'bold 55px Arial', '#ffffff'],
  qg: ['LE QG', 'bold 51px Georgia', '#ffe8b2'],
  trois: ['LES 3 BRASSEURS', 'bold 49px Georgia', '#ffd696'],
  chagnot: ['HÔTEL CHAGNOT', 'bold 45px Georgia', '#fff3db'],
  CIC: ['CIC', 'bold 60px Arial', '#ffffff'],
  liberte: ['BOULEVARD DE LA LIBERTÉ', 'bold 47px Arial', '#ffffff'],
  vauban: ['BOULEVARD VAUBAN', 'bold 49px Arial', '#fffdf2'],
  universite: ['UNIVERSITÉ CATHOLIQUE DE LILLE', 'bold 42px Georgia', '#ffffff'],
  faidherbe: ['RUE FAIDHERBE', 'bold 48px Arial', '#ffffff'],
  barriere: ['Hôtel Casino Barrière', 'italic bold 53px Georgia', '#cf3732'],
  hotelB: ['HÔTEL CASINO BARRIÈRE', 'bold 49px Arial', '#f6f1e3'],
  canonniers: ['RUE DES CANONNIERS', 'bold 50px Arial', '#ffffff'],
  roubaix: ['RUE DE ROUBAIX', 'bold 50px Arial', '#ffffff'],
  carnot: ['BOULEVARD CARNOT', 'bold 50px Arial', '#ffffff'],
  urbanistes: ['RUE DES URBANISTES', 'bold 50px Arial', '#ffffff'],
  ouest: ['RUE NATIONALE', 'bold 50px Arial', '#ffffff'],
  leclerc: ['PLACE DU MARÉCHAL LECLERC', 'bold 50px Arial', '#ffffff'],
  bigo: ['BOULEVARD BIGO-DANEL', 'bold 50px Arial', '#ffffff'],
  cormontaigne: ['PLACE CORMONTAIGNE', 'bold 50px Arial', '#ffffff'],
  isly: ['RUE D’ISLY', 'bold 50px Arial', '#ffffff'],
  desmoulins: ['RUE CAMILLE DESMOULINS', 'bold 50px Arial', '#ffffff'],
  bassee: ['RUE DE LA BASSÉE', 'bold 50px Arial', '#ffffff'],
  bonte: ['RUE BONTE-POLLET', 'bold 50px Arial', '#ffffff'],
  vergniaud: ['RUE VERGNIAUD', 'bold 50px Arial', '#ffffff'],
  halles: ['MARCHÉ COUVERT DE WAZEMMES', 'bold 50px Arial', '#fff7e6'],
  postes: ['RUE DES POSTES', 'bold 50px Arial', '#fff7e6'],
  gambetta: ['RUE LÉON GAMBETTA', 'bold 50px Arial', '#fff7e6'],
  marche: ['PLACE DE LA NOUVELLE AVENTURE', 'bold 50px Arial', '#fff7e6'],
  sarrazins: ['RUE DES SARRAZINS', 'bold 50px Arial', '#fff7e6'],
  guesde: ['RUE JULES GUESDE', 'bold 50px Arial', '#fff7e6'],
  arcole: ['RUE D’ARCOLE', 'bold 50px Arial', '#fff7e6'],
  wazemmes: ['RUE DE WAZEMMES', 'bold 50px Arial', '#fff7e6'],
  montebello: ['BOULEVARD MONTEBELLO', 'bold 50px Arial', '#fff7e6'],
  victor: ['BOULEVARD VICTOR HUGO', 'bold 50px Arial', '#fff7e6'],
  dorez: ['Porte des Postes', 'bold 50px Arial', '#fff7e6'],
  mMonte: ['Montebello', 'bold 50px Arial', '#fff7e6'],
  mWaz: ['Wazemmes', 'bold 50px Arial', '#fff7e6'],
  lycee: ['LYCÉE INTERNATIONAL MONTEBELLO', 'bold 50px Arial', '#fff7e6'],
  wault: ['QUAI DU WAULT', 'bold 49px Arial', '#ffffff'],
  facade: ['FAÇADE DE L’ESPLANADE', 'bold 49px Arial', '#ffffff'],
  bistrot: ['BISTROT DE ST SO', 'bold 51px Arial', '#ffffff'],
  halleB: ['HALLE  B', 'bold 52px Arial', '#ffffff'],
  peuple: ['AVENUE DU PEUPLE BELGE', 'bold 47px Arial', '#fffdf7'],
  multimedia: ['multimédia', '44px Arial', '#fffdf7'],
  mhn: ['MUSÉE D’HISTOIRE NATURELLE', 'bold 48px Arial', '#ffffff'],
  jeanBart: ['RUE JEAN BART', 'bold 48px Arial', '#ffffff'],
  malus: ['RUE MALUS', 'bold 48px Arial', '#ffffff'],
  gosselet: ['RUE GOSSELET', 'bold 48px Arial', '#ffffff'],
  maubeuge: ['RUE DE MAUBEUGE', 'bold 48px Arial', '#ffffff'],
  cambrai: ['RUE DE CAMBRAI', 'bold 48px Arial', '#ffffff'],
  bichat: ['RUE BICHAT', 'bold 48px Arial', '#ffffff'],
  bruxelles: ['RUE DE BRUXELLES', 'bold 48px Arial', '#ffffff'],
  lebasBlvd: ['BD JEAN-BAPTISTE LEBAS', 'bold 48px Arial', '#ffffff'],
  strasbourg: ['BOULEVARD DE STRASBOURG', 'bold 48px Arial', '#ffffff'],
  douai: ['RUE DE DOUAI', 'bold 48px Arial', '#ffffff'],
  arras: ['RUE D’ARRAS', 'bold 48px Arial', '#ffffff'],
  pDouai: ['PORTE DE DOUAI', 'bold 48px Arial', '#ffffff'],
  pArras: ['PORTE D’ARRAS', 'bold 48px Arial', '#ffffff'],
  alsace: ['BOULEVARD D’ALSACE', 'bold 48px Arial', '#ffffff'],
  belfort: ['BOULEVARD DE BELFORT', 'bold 48px Arial', '#ffffff'],
  folieW: ['MAISON FOLIE WAZEMMES', 'bold 49px Arial', '#ffffff'],
  opera: ['OPÉRA DE LILLE', 'bold 51px Arial', '#fff5db'],
  fives: ['MAIRIE DE QUARTIER DE FIVES', 'bold 44px Georgia', '#fff5df'],
  cail: ['F I V E S   C A I L', 'bold 53px Arial', '#fff4d5'],
  lyceeCail: ['LYCÉE HÔTELIER INTERNATIONAL', 'bold 49px Arial', '#f9f5ed'],
  caulier: ['CAULIER', 'bold 49px Arial', '#ffffff'],
  international: ['PASSAGE DE L’INTERNATIONALE', 'bold 46px Arial', '#ffffff'],
  chaud: ['CHAUD BOUILLON', 'bold 55px Arial', '#fff9e9'],
  ports: ['PORTS DE LILLE', 'bold 46px Arial', '#ffffff'],
  clef: ['LE CARNOT', 'bold 45px Georgia', '#fff0cc'],
  trulin: ['RUE LÉON TRULIN', 'bold 50px Arial', '#ffffff'],
  serment: ['NOUS VENONS DE RENOUVELER NOTRE', 'bold 49px Georgia', '#834944'],
  nationLille: ['SERMENT D’ÊTRE FIDÈLE À LA NATION', 'bold 49px Georgia', '#834944'],
  voeuLille: ['DE MAINTENIR LA LIBERTÉ ET L’ÉGALITÉ', 'bold 49px Georgia', '#834944'],
  poste: ['OU DE MOURIR À NOTRE POSTE', 'bold 49px Georgia', '#834944'],
  parjures: ['NOUS NE SOMMES PAS DES PARJURES', 'bold 49px Georgia', '#834944'],
  habitants: ['LES HABITANTS DE LILLE', 'bold 49px Georgia', '#834944'],
  patrie: ['ONT BIEN MÉRITÉ DE LA PATRIE', 'bold 49px Georgia', '#834944'],
  decret: ['12 OCTOBRE 1792', 'bold 49px Georgia', '#834944'],
  lillois: ['AUX LILLOIS DE 1792', 'bold 49px Georgia', '#834944'],
  hommage: ['HOMMAGE DE NOS CONCITOYENS', 'bold 49px Georgia', '#834944'],
  dateLille: ['1842', 'bold 49px Georgia', '#834944'],
  levee: ['LEVÉE DU SIÈGE', 'bold 49px Georgia', '#834944'],
  nuit: ['NUIT DU 7 AU 8', 'bold 49px Georgia', '#834944'],
  octobre: ['OCTOBRE 1792', 'bold 49px Georgia', '#834944'],
  triplex: ['L E   T R I P L E X', 'bold 52px Arial', '#ffffff'],
  bazaar: ['BAZAAR ST-SO', 'bold 56px Arial', '#823324'],
  pValenciennes: ['Porte de Valenciennes', 'bold 49px Arial', '#ffffff'],
  match: ['match', 'bold 56px Arial', '#fffdf7'],
  hallesCentrales: ['H A L L E S   C E N T R A L E S', 'bold 51px Georgia', '#ffe5ae'],
  collegeCarnot: ['COLLÈGE CARNOT', 'bold 54px Arial', '#ffffff'],
  fenelon: ['LYCÉE FÉNELON', 'bold 52px Georgia', '#fee5a5'],
  hotelPostes: ['POSTES ET TÉLÉGRAPHES', 'bold 51px Georgia', '#634931'],
  okko: ['OKKO HOTELS', 'bold 54px Arial', '#fffdf5'],
  wojo: ['WOJO', 'bold 54px Arial', '#ffffff'],
  amiens: ['RUE D’AMIENS', 'bold 50px Arial', '#fff7e6'],
  cityMolinel: ['Carrefour city', 'bold 52px Arial', '#ffffff'],
  ekla: ['E K L A', 'bold 51px Arial', '#ffffff'],
  basic: ['BASIC-FIT', 'bold 55px Arial', '#ffffff'],
  bethanie: ['BÉTHANIE', 'bold 48px Georgia', '#efdfbf'],
  arcuriales: ['LES ARCURIALES', 'bold 51px Arial', '#f8efe4'],
  arcuriales45: ['45', 'bold 56px Arial', '#202941'],
  parkGare: ['P   GARE LILLE FLANDRES', 'bold 48px Arial', '#ffffff'],
  lilleMomes: ['Lillomômes', 'bold 53px Arial', '#fff7eb'],
  aiglon: ['L’AIGLON', 'bold 51px Georgia', '#f4dfb7'],
  edilys: ['RÉSIDENCE ÉDILYS', 'bold 50px Arial', '#273952'],
  maisonJean: ['MAISON SAINT-JEAN', 'bold 49px Arial', '#274362'],
  catel: ['RUE CATEL BÉGHIN', 'bold 50px Arial', '#fff7e6'],
  parcStSo: ['PARC SAINT-SAUVEUR', 'bold 51px Arial', '#ffffff'],
  solidarite: ['PLACE DE LA SOLIDARITÉ', 'bold 50px Arial', '#fff7e6'],
  labre: ['SAINT-BENOÎT LABRE', 'bold 52px Georgia', '#fff6dc'],
  citePostes: ['CITÉ DES POSTES', 'bold 50px Arial', '#fff7e6'],
  euratech: ['EuraTechnologies', 'bold 48px Arial', '#f7f5e9'],
  leblan: ['LE BLAN   &   Cᴵᴱ', 'bold 49px Georgia', '#584535'],
  bois: ['Bois Blancs', 'bold 49px Arial', '#fefefa'],
  canteleu: ['Canteleu', 'bold 49px Arial', '#fefefa'],
  mairiebois: ['MAIRIE DE QUARTIER', 'bold 49px Arial', '#faf4e9'],
  lillenium: ['L I L L E N I U M', 'bold 51px Arial', '#faf5eb'],
  marx: ['PISCINE  MARX  DORMOY', 'bold 49px Arial', '#354447'],
}
// Two 1024px shelves share six columns with the clock and station names.
const rowHeight = 26,
  rows = Math.floor(1024 / rowHeight),
  dv = rowHeight / 2048
function cell(i) {
  return {
    left: (i < 4 * rows ? 2 + Math.floor(i / rows) : Math.floor(i / rows)) * 512,
    top: (i < 4 * rows ? 1024 : 0) + rowHeight * (i % rows),
  }
}
export function fascia(f, name, x, z, y, w, h, vertical = false) {
  const idx = Object.keys(shops).indexOf(name)
  if (idx < 0 || idx >= 6 * rows) throw new Error('Unavailable sign ' + name)
  const { left, top } = cell(idx),
    u = left / 3072,
    v = 1 - (top + rowHeight) / 2048
  if (vertical) {
    const pos = (u, t) => f.p(x + (u * w) / 2, y + t * h, z)
    f.b.quad(pos(-1, 0), pos(-1, 1), pos(1, 1), pos(1, 0), 0xffffff, LETTERS, u, v + dv, 1 / 6, -dv)
  } else f.face(x, z, y, w, h, 0xffffff, LETTERS, u, v, 1 / 6, dv)
}
export function signs(scale = 1) {
  const bitmap = document.createElement('canvas')
  bitmap.width = 3072 * scale
  bitmap.height = 2048 * scale
  const c = bitmap.getContext('2d')
  c.scale(scale, scale)
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  for (const [i, [text, font, color]] of labels.entries()) {
    c.save()
    c.font = font
    c.fillStyle = color
    c.translate(1024, 64 + i * 128)
    c.scale(1920 / c.measureText(text).width, 1)
    c.fillText(text, 0, 0)
    c.restore()
  }
  for (const [i, [text, font, ink]] of Object.values(shops).entries()) {
    c.save()
    c.font = font
    c.fillStyle = ink
    const { left, top } = cell(i)
    c.translate(left + 256, top + rowHeight / 2)
    c.scale(488 / c.measureText(text).width, rowHeight / 63)
    if (text === 'CIC') {
      c.fillText('C', -27, 1)
      c.fillText('C', 27, 1)
      c.fillStyle = '#ed3e31'
      c.fillRect(-5, -20, 10, 42)
    } else c.fillText(text, 0, 1)
    c.restore()
  }
  c.translate(512, 1536)
  const circle = (r, color) => {
    c.beginPath()
    c.arc(0, 0, r, 0, 2 * Math.PI)
    c.fillStyle = color
    c.fill()
  }
  circle(511, '#b4a78f')
  circle(496, '#403c37')
  circle(480, '#fffef3')
  c.font = 'bold 82px Georgia'
  for (let i = 0; i < 60; i++) {
    c.fillStyle = '#242733'
    c.fillRect(-5, -471, 10, i % 5 ? 22 : 42)
    if (i % 5 === 0)
      c.fillText(['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'][i / 5], 0, -363)
    c.rotate(Math.PI / 30)
  }
  for (const [angle, length] of [
    [-1.04, 277],
    [1.32, 410],
  ]) {
    c.rotate(angle)
    c.fillRect(-17, -length, 34, length + 51)
    c.rotate(-angle)
  }
  circle(44, '#32313a')
  const atlas = new CanvasTexture(bitmap)
  atlas.anisotropy = 4
  return atlas
}
export function sign(f, id, x, z, y, w, h) {
  if (id === 'clock') f.face(x, z, y, w, h, 0xffffff, LETTERS, 0, 0, 1 / 3, 0.5)
  else f.face(x, z, y, w, h, 0xffffff, LETTERS, 0, 1 - (id + 1) / 16, 2 / 3, 1 / 16)
}
