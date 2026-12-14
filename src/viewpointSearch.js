import { places } from './places.js'

// Use the same stable IDs as the shared links, independent of the tour order.
const groups = {
  'Grand’Place': 'grand bourse deesse bronze voix furet alcide',
  'Colonne de la Déesse Grand Place fontaine': 'deesse',
  'Théophile Bra statue de la Déesse couronne': 'bronze',
  'Place du Général de Gaulle': 'grand',
  'Place du Théâtre': 'opera parvis bourse carlton dome',
  'Gares de Lille trains stations SNCF': 'flandres europe turin',
  'Gare Saint-Sauveur St-So': 'stso bistrot cours frichestso guerin triplex bazaar parcstso jeuxstso blanqui cambrai',
  'Friche St So halle B ferme urbaine': 'frichestso cours bazaar',
  'Parc Saint-Sauveur tyrolienne aire de jeux': 'parcstso jeuxstso',
  'Gymnase complexe sportif Triplex rue Camille Guérin': 'triplex guerin',
  'Métro aérien ligne 2 boulevard de Belfort': 'valenciennes cambrai blanqui',
  'Hôtel de Ville mairie beffroi': 'mairie salengro beffroi geants parvissalengro ruereduit',
  'Place Roger Salengro': 'salengro parvissalengro',
  'Place Simon Vollant rue de Denain': 'simonvollant denain vollant13',
  'Rue Pierre Mauroy ancienne rue de Paris': 'mauroy mauroy121 kennedy residencebeffroi gantois',
  'Avenue du Président John Fitzgerald Kennedy': 'kennedy',
  'Maison de Gilles de la Boë Joker Bar place Louise de Bettignies': 'gilles boe',
  'Apple Store Lille rue Faidherbe place du Théâtre': 'apple vitrineapple rotondeapple',
  'Géants de Lille Lydéric Phinaert Sarrabezolles': 'geants',
  'Porte de Paris place Simon Vollant arc de triomphe': 'porteparis vollant victoire jardinsvollant',
  'Chapelle du Réduit fort Saint-Sauveur square': 'reduit',
  'Ancien hospice Gantois rue de Paris': 'gantois',
  'Cathédrale cathedral': 'treille jardins',
  'Musée museum': 'musee mhn comtesse',
  'La Catho université catholique': 'catho honneur joseph campus',
  'Marché market place de la Nouvelle Aventure': 'halles wazmarche',
  'Faubourg de Béthune CHU Lille Sud': 'faubourgbethune pontbethune passerellea25 viaducchu oscarlambret chu huriez rogersalengro jeanneflandre calmette eurasante',
  'Centre hospitalier universitaire CHR CHRU hôpitaux': 'chu huriez rogersalengro jeanneflandre calmette entreehuriez coeurpoumon parvisjeanne',
  'CHU cardiologie boulevard Professeur Jules Leclercq': 'coeurpoumon',
  'Lille Sud CHU maisons Gustave Courbet': 'vincisud cavaignac courier',
  'Métro ligne 1 aérien VAL Lille CHR': 'viaducchu oscarlambret eurasante',
  'A25 autoroute passerelle piétonne Oscar Lambret': 'passerellea25 pontbethune',
  'Roger Salengro urgences': 'rogersalengro',
  'Maternité de Lille': 'jeanneflandre',
  'Porte des Postes place Barthélemy-Dorez': 'dorez portedp viaducpostes lillenium postesmetz straspostes postesdorez facadesdorez',
  'Rue des Postes': 'postes postesdorez facadesdorez mignot labre colmar postes191 citepostes camille solidarite serpent stappaert postes114 soleillevant posteskolb postesseb',
  'Place de la Solidarité rond-point du serpent ruban de Moebius': 'solidarite serpent',
  'Église Saint Benoît Joseph Labre rue de Colmar': 'labre colmar',
  'Courées Cité des Quatre Chemins Villa Camille': 'citepostes camille',
  'Hotel Crown Plaza Crowne 335 boulevard de Leeds': 'crowne hilton',
  'Gare Lille Europe boulevard de Leeds': 'leeds leedsnord crowne hilton cologne',
  'Lille Grand Palais Zénith Arena Congrexpo congrès': 'grandpalais zenith expositions congrexpo',
  'Boulevard des Cités Unies': 'grandpalais expositions congrexpo',
  'Rue Gustave Delory Paul Duez': 'citeadmin citezenith facepalais',
  'Palais des congrès Dubuisson': 'grandpalais citezenith facepalais biotope',
  'Métropole Européenne de Lille MEL': 'biotope',
  'Conseil régional Hauts de France': 'hautsdefrance',
  'Rue Saint-Sauveur mairie de Lille': 'laurent debierre',
  'Pont de Flandres passerelle quais': 'quaisflandres javary',
  'Tribunal judiciaire de Lille OMA nouveau palais de justice': 'tribunal parvisjustice toitjustice',
  'Ancien palais de justice avenue du Peuple-Belge': 'justice courjustice toitpalais',
  'Rue du Palais de Justice': 'ruepalais lloyd',
  'Ancien siège Lloyd Continental rue Alphonse Colas': 'lloyd',
  'Conservatoire de Lille place du Concert': 'conservatoire',
  'Palais des Beaux Arts musée': 'musee lame reflets',
  'Rue de Valmy rue Jeanne d’Arc': 'valmy',
  'Rue Gauthier de Chatillon Nicolas Leblanc': 'chatillon',
  'Arrière du musée bâtiment lame miroir verrière Ibos Vitart': 'lame reflets',
  'Rue du Nord rue du Rempart': 'ruedunord',
  'Caserne Saint Ruth rue du Nord': 'saintruth casernerue',
  'Rue de la Porte d’Ypres stade Adolphe Max': 'adolphemax stademax',
  'Le Cerisier Coldefy 14 avenue du Peuple Belge': 'cerisier',
  'Rue Saint André rue du Pont Neuf': 'archives',
  'Rue de Gand parking': 'gandnord',
  'Rue des Bateliers': 'tribunal parvisjustice toitjustice bateliers gandhi',
  'Plaine Winston Churchill': 'bateliers gandhi',
  'Carrefour Schuman Coubertin rue du Général de Gaulle': 'schuman coubertin',
  'Rue Paul Ramadier': 'ramadier',
  'Square Carnot Jardin des Arts collège': 'collegecarnot linerenaud',
  'Rue de la Monnaie musée': 'courscomtesse',
  'Rue Pierre Dupont Square Morrison': 'fosses',
  'OKKO Wojo Le 31 rue du Court Debout': 'amiens',
  'Carrefour City Jeanne Maillotte': 'richebe',
  'La Poste Inkermann': 'hotelpostes',
  'Rue Jean Sans Peur Alexandre Leleux': 'fenelon',
  'Dumont d’Urville Fives Boulevard Louis Pasteur': 'ekla',
  'Parking Halles Solférino Match': 'hallescentrales',
  'Louis Niquet Saint-Maurice': 'bethanie',
  'Les Arcuriales Tournai passerelle Flandres': 'arcuriales',
  'Rue de Thumesnil Courmont Lillomômes': 'courmont',
  'Résidence au cœur des arts': 'deconynck',
  'Faubourg Notre Dame': 'aiglon',
  'Rue des Stations 37 Meurein': 'edilys',
  'Rue des Stations 73 maison Saint Jean': 'stjean courjean',
  'Rue Nationale Catel Béghin': 'catel',
  'Rue du Pas': 'pas',
  'Nouveau Siècle Poissonceaux': 'pas mendes ruesiecle comptes',
  Arbonnoise: 'ruestations vaillant',
  'Porte de Douai': 'droit deliot alain novalille portedouai',
  'Faculté juridique université de Lille Le Blan': 'droit deliot',
  'Rue du Faubourg des Postes centre commercial Lillenium': 'lillenium viaducpostes',
  'Boulevard de Metz Moselle': 'concorde metz postesmetz accesport',
  'Port fluvial': 'accesport jouhaux bras',
  'Deûle Citadelle': 'jouhaux bras ory soubise hautedeule',
  'Boulevard de Strasbourg': 'marianne padoue strasvue straspostes',
  'Rue des Canonniers': 'canonniers carnot avenue',
  'Quai du Wault': 'wault bassin minimes arrierequai daubenton',
  'Vue aérienne ensemble overview': 'panorama',
  Centre: `
    grand opera parvis trulin clef carnotarts carlton dome voix furet bourse deesse bronze alcide
    valmy chatillon lame reflets monnoyer
    nationale printemps strasbourg solferino rihour palais bethune ugc republique musee prefecture
    laurent debierre paulduez tournai citeadmin citezenith facepalais biotope hautsdefrance javary quaisflandres
    parvissalengro simonvollant vollant13 denain residencebeffroi mauroy mauroy121 kennedy ruereduit
    apple vitrineapple rotondeapple
    mairie salengro porteparis vollant victoire jardinsvollant beffroi geants reduit gantois eglisesauveur
    flandres siecle beauxarts solfe sebasto marche lebon lebas grilles allee
    lebasouest jeanbart malus gosselet mhn lebasest maubeuge faidherbe approche maurice brasseries
    buisses liberte libertest lebassud stso bistrot cours massena puebla ratisbonne foch dutilleul
    neuve nicolas sec tanneurs molinel maertens dupont sanspeur morisson militaire fosses amiens richebe hotelpostes fenelon hallescentrales bethanie arcuriales deconynck aiglon pas mendes ruesiecle comptes
  `,
  'Vieux-Lille old town': `
    cerisier archives beaubouquet pologne ruepalais lloyd conservatoire courjustice toitpalais gandnord ruedunord casernerue saintruth adolphemax stademax
    vieux collegecarnot linerenaud courscomtesse treille jardins oignons monnaie comtesse angleterre gand bettignies chaussee esquermoise
    meert royale wault bassin minimes facade deule napoleon champ catherine basse rousseau doudin
    royalenord standre princesse ruesaintandre voltaire concert sucres pontneuf peuple justice
    gilles boe tours portegand ruedebris arrierequai
    tribunal parvisjustice toitjustice bateliers gandhi schuman coubertin ramadier
  `,
  Euralille: `
    euralille westfield europe turin eurensemble tripostal brandt barriere pontflandres dondaines ekla
    cic avenue retour souham mama swam leeds leedsnord crowne hilton cologne dubuisson grandpalais zenith expositions congrexpo
  `,
  Vauban: `
    vauban catho honneur joseph campus nationaleouest jonction leclerc sacre portails rameau
    rotonde avila birdwood
  `,
  Esquermes: `
    bigo cormontaigne isly islynord tacq desmoulins bonte bonte29 maisons bonteouest moselle
    basseerue oriels musset delavigne bdmoselle market ruestations vaillant deco accesport
  `,
  Wazemmes: `
    gambetta halles wazmarche wazeglise sarrazins folie quartierwaz meuniers artois guesde postes
    postesdorez facadesdorez mignot labre colmar postes191 citepostes camille solidarite serpent stappaert postes114 soleillevant posteskolb postesseb
    montebello mmonte lycee edilys stjean courjean catel
  `,
  Moulins:
    'courmont bdstrasbourg droit deliot alain novalille febvrier portearras arras douai moulins portedouai victor wazrue versparc',
  Citadelle: 'porteroyale parade chapelle arcades citadelle',
  'Port de Lille': 'port terminal portique darse dunkerque quaidunkerque rampebois quaiport portfluvial',
  'Bois-Blancs': `
    boisblancs rampebois dunkerquebois metrobois pontcanteleu canteleu dunkerquelomme bretagne euratech leblan tourleblan
    saintignon lafont jardindeau fourchon mairiebois quaiouest ruebois saintcharles garedeau marxdormoy
  `,
  'Avenue de Dunkerque Lomme Lambersart': 'dunkerque quaidunkerque rampebois dunkerquebois metrobois pontcanteleu canteleu dunkerquelomme',
  'Métro ligne 2': 'metrobois canteleu',
  'EuraTechnologies Eura Technologies filature Le Blan Lafont': 'euratech leblan tourleblan saintignon lafont jardindeau',
  'Rives de la Haute Deûle canal de Canteleu': 'pontcanteleu bretagne euratech jardindeau fourchon mairiebois quaiouest garedeau',
  'Rue du Pont à Fourchon': 'fourchon mairiebois',
  'Rue Surcouf': 'saintcharles',
  'Port de plaisance': 'garedeau',
  Fives: 'fives caulier notredamefives prieure mairiefives placefives legrand lannoy longpot',
  'Fives Cail': 'fivescail passagecail verriere chaud',
}

export function normalize(text) {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/œ/g, 'oe')
    .replace(/æ/g, 'ae')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

// Index both “Grand Place” and “GrandPlace” without changing the displayed spelling.
function variants(text) {
  return normalize(text + ' ' + text.replace(/[’'‑-]/g, ''))
}

const keywords = new Map()
for (const [group, files] of Object.entries(groups)) {
  const terms = variants(group)
  for (const file of files.trim().split(/\s+/)) keywords.set(file, (keywords.get(file) ?? '') + ' ' + terms)
}

const index = places.map(({ title, label, file }, id) => {
  const names = variants(title + ' ' + label)
  const text = names + (keywords.get(file) ?? '')
  return { id, title: normalize(title), label: normalize(label), names, text }
})

export function searchViewpoints(query) {
  const phrase = normalize(query)
  if (!phrase) return query.trim() ? [] : index.map((view) => view.id)
  const terms = phrase.split(' ')
  const matches = (text) => terms.every((term) => text.includes(term))
  const results = []
  for (const view of index) {
    if (!matches(view.text)) continue
    let rank = 5
    if (view.title === phrase) rank = 0
    else if (view.label === phrase) rank = 1
    else if (view.title.startsWith(phrase + ' ')) rank = 2
    else if (view.title.startsWith(phrase)) rank = 3
    else if (matches(view.names)) rank = 4
    results.push({ id: view.id, rank })
  }
  return results.sort((a, b) => a.rank - b.rank).map((view) => view.id)
}
