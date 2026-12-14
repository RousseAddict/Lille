export async function serveSite(page, base) {
  const site = new URL('http://lille.test/Lille/')
  await page.route('http://lille.test/**', (route) => {
    const { pathname } = new URL(route.request().url())
    if (!pathname.startsWith(site.pathname)) return route.fulfill({ status: 404 })
    const path = pathname.slice(site.pathname.length) || 'index.html'
    if (!/^[\w./-]+$/.test(path) || path.includes('..')) return route.abort()
    return route.fulfill({ path: base + '/dist/' + path })
  })
  return site.href
}

// Exercise both the file build and the same paths a static host will serve.
export async function explore(page, base, standalone = false) {
  const problems = []
  const assert = (value, why) => {
    if (!value) throw new Error(why)
  }
  page.on('pageerror', (error) => problems.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') problems.push(message.text().slice(0, 250))
  })
  const title = () => page.locator('h1').textContent()
  const click = (id) => page.locator('#' + id).click()
  const coords = () => page.locator('#coordinates').textContent()
  const angle = () => page.locator('#needle').evaluate((node) => node.style.transform)
  const ready = async () => {
    await page.locator('#progress[hidden]').waitFor({ state: 'attached', timeout: 15000 })
    if (await page.locator('#toggleViews[aria-expanded="false"]').isVisible()) await click('toggleViews')
  }
  const entry = standalone ? 'file://' + base + '/Lille.html' : await serveSite(page, base)
  await page.setViewportSize(standalone ? { width: 390, height: 844 } : { width: 1400, height: 900 })
  await page.goto(entry)
  await ready()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  assert((await title()) === 'Grand’Place', 'initial view')
  assert((await page.locator('.card').count()) === 390, 'view selector')
  assert(
    await page.evaluate(() => [...document.images].every((i) => i.complete && i.naturalWidth > 0)),
    'local images',
  )
  const names = page.locator('#names')
  const labels = page.locator('#streetNames span:visible')
  if ((await names.getAttribute('aria-pressed')) === 'true') await click('names')
  await page.keyboard.press('l')
  await labels.first().waitFor({ state: 'visible' })
  assert((await names.getAttribute('aria-pressed')) === 'true', 'street overlay shortcut')
  const named = await labels.allTextContents()
  assert(new Set(named).size === named.length, 'one visible label per street')
  assert(await page.locator('#nearby').isVisible(), 'nearest street readout')
  await click('names')
  assert((await labels.count()) === 0, 'street names toggle')
  const initial = await coords()
  await click('next')
  await page.waitForTimeout(150)
  assert((await title()) === 'Opéra de Lille' && (await coords()) !== initial, 'fly to opera')
  await click('prev')
  await page.waitForTimeout(150)
  assert((await coords()) === initial, 'fly back')
  const initialAngle = await angle()
  const x = standalone ? 142 : 638,
    y = standalone ? 344 : 414
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + 72, y + 40, { steps: 6 })
  await page.mouse.up()
  await page.waitForTimeout(120)
  const panned = await coords()
  assert(initial !== panned && initialAngle === (await angle()), 'left drag moves the map without rotating')
  await page.mouse.down({ button: 'right' })
  await page.mouse.move(x, y, { steps: 5 })
  await page.mouse.up({ button: 'right' })
  await page.waitForTimeout(120)
  assert(initialAngle !== (await angle()) && panned === (await coords()), 'right drag orbits the same point')
  await click('compass')
  await page.waitForTimeout(140)
  assert((await angle()) === 'rotate(0rad)', 'north')
  await page.mouse.move(standalone ? 70 : 240, y)
  await page.mouse.wheel(0, -320)
  await page.waitForFunction((before) => document.getElementById('coordinates').textContent !== before, panned)
  assert((await angle()) === 'rotate(0rad)', 'off-centre zoom preserves north')
  await click('top')
  await page.getByRole('button', { name: 'Perspective view' }).waitFor({ timeout: 1500 })
  await click('top')
  await click('in')
  await click('out')
  await page.keyboard.press('r')
  await page.waitForTimeout(160)
  assert(initial === (await coords()), 'reset')
  const compact = await page.locator('#more').isVisible()
  for (const label of ['Morning', 'Daylight', 'Blue hour', 'Golden hour']) {
    if (compact) await click('more')
    await click('light')
    await page.locator('#times').getByRole('button', { name: label }).click()
    assert((await page.locator('#time').textContent()) === label, 'lighting ' + label)
  }
  if (compact) await click('more')
  await click('help')
  assert(await page.locator('#guide').isVisible(), 'help')
  assert((await page.locator('#touchGuide').isVisible()) === compact, 'touch help on compact screens')
  assert((await page.locator('#desktopGuide').isVisible()) !== compact, 'desktop help on large screens')
  await page.keyboard.press('Escape')
  await click('tour')
  await page.waitForTimeout(180)
  assert((await page.locator('#tour').getAttribute('aria-pressed')) === 'true', 'play tour')
  assert((await angle()) === initialAngle, 'reduced motion keeps the viewpoint still')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const moving = (before) => page.waitForFunction(
    a => document.getElementById('needle').style.transform !== a, before, { timeout: 5000 },
  )
  await moving(initialAngle)
  await click('tour')
  const paused = await angle()
  await page.waitForTimeout(300)
  assert((await angle()) === paused, 'pause keeps the exact camera angle')
  await click('tour')
  await moving(paused)
  await page.mouse.move(x, y)
  await page.mouse.wheel(0, -160)
  await page.waitForTimeout(200)
  assert((await page.locator('#tour').getAttribute('aria-pressed')) === 'false', 'tour interruption')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.keyboard.press('v')
  assert(!(await page.locator('nav').isVisible()), 'hide controls')
  await page.keyboard.press('v')
  for (const label of [
    'Opéra · parvis',
    'Rue Léon Trulin',
    'Boulevard Carnot · rue de la Clef',
    'Boulevard Carnot · rue des Arts',
    'Hôtel Carlton',
    'Carlton · façade',
    'La Voix du Nord',
    'Le Furet du Nord',
    'Vieille Bourse',
    'La Déesse',
    'La Déesse · le bronze',
    'Galerie Alcide',
    'Rue Esquermoise',
    'Maison Méert',
    'Rue Royale',
    'Rue Nationale',
    'Printemps Lille',
    'Place de Strasbourg',
    'Rue Nationale · Solférino',
    'Église du Sacré-Cœur',
    'Portails du Sacré-Cœur',
    'Place Rihour',
    'Palais Rihour',
    'Rue de Béthune',
    'Cinéma UGC',
    'Place de la République',
    'Palais des Beaux-Arts',
    'Préfecture du Nord',
    'Mairie de Lille',
    'Place Roger-Salengro',
    'Porte de Paris · place Simon-Vollant',
    'Porte de Paris · côté ville',
    'La Victoire · porte de Paris',
    'Beffroi de l’hôtel de ville',
    'Lydéric et Phinaert',
    'Chapelle du Réduit · fort Saint-Sauveur',
    'Hermitage Gantois',
    'Église Saint-Sauveur',
    'Jardins de la porte de Paris',
    'Lille-Flandres',
    'Lille-Europe',
    'Euralille',
    'Vieux-Lille',
    'Notre-Dame de la Treille',
    'Les jardins de la Treille',
    'Place aux Oignons',
    'Rue de la Monnaie',
    'Hospice Comtesse',
    'Rue d’Angleterre',
    'Rue de Gand',
    'Place Louise de Bettignies',
    'Rue Grande-Chaussée',
    'Le Nouveau Siècle',
    'République · Beaux-Arts',
    'Rue Solférino',
    'Théâtre Sébastopol',
    'Place Sébastopol',
    'Place Philippe-Lebon',
    'Parc Jean-Baptiste Lebas',
    'Portes du parc Lebas',
    'Allée Jean-Baptiste Lebas',
    'Boulevard Jean-Baptiste Lebas · ouest',
    'Rue Jean Bart',
    'Rue Malus',
    'Rue Gosselet',
    'Musée d’histoire naturelle',
    'Boulevard Jean-Baptiste Lebas · est',
    'Rue de Maubeuge',
    'Rue Faidherbe',
    'Rue Faidherbe · vers l’Opéra',
    'Église Saint-Maurice',
    'Place de la Gare',
    'Place des Buisses',
    'Le Tripostal',
    'Avenue Willy Brandt',
    'Euralille · entrée Flandres',
    'Boulevard de la Liberté',
    'Liberté · République',
    'Boulevard Vauban',
    'Université Catholique de Lille',
    'Cour d’honneur de la Catho',
    'Chapelle Saint-Joseph',
    'Campus Vauban',
    'Hôtel Casino Barrière',
    'Pont de Flandres',
    'Parc des Dondaines',
    'Lille-Europe · côté est',
    'Euralille · vue d’ensemble',
    'CIC Nord Ouest',
    'Avenue Le Corbusier',
    'Pont Le Corbusier · vers Lille',
    'Rue des Canonniers',
    'Canonniers · Boulevard Carnot',
    'Rue Nationale · vers Vauban',
    'Nationale et Vauban',
    'Place du Maréchal-Leclerc',
    'Boulevard Bigo-Danel',
    'Place Cormontaigne',
    'Rue d’Isly',
    'Isly · vers Cormontaigne',
    'Isly · place Antoine-Tacq',
    'Rue Camille Desmoulins',
    'Rue Bonte-Pollet',
    '29 Rue Bonte-Pollet',
    'Bonte-Pollet · maisons de ville',
    'Bonte-Pollet · vers la Moselle',
    'Boulevard de la Moselle · Bonte-Pollet',
    'Rue Léon Gambetta',
    'Halles de Wazemmes',
    'Marché de Wazemmes',
    'Église Saint-Pierre-Saint-Paul',
    'Rue des Sarrazins',
    'Maison Folie Wazemmes',
    'Wazemmes · vue d’ensemble',
    'Rue des Meuniers',
    'Rue d’Artois',
    'Rue Jules Guesde',
    'Rue des Postes · depuis Dorez',
    'Porte des Postes · les façades',
    'Rue des Postes · cour Mignot',
    'Église Saint-Benoît-Labre',
    'Saint-Benoît-Labre · rue de Colmar',
    '191 rue des Postes',
    'Cité des Postes · les Quatre Chemins',
    'Rue des Postes · Villa Camille',
    'Place de la Solidarité',
    'Le Serpent · anneau de Möbius',
    'Rue des Postes · rue Stappaert',
    '114 rue des Postes',
    'Rue des Postes · Soleil-Levant',
    'Rue des Postes · rue Henri-Kolb',
    'Rue des Postes · vers Sébastopol',
    'Rue des Postes',
    'Boulevard Montebello',
    'Métro Montebello',
    'Lycée international Montebello',
    'Place Barthélemy-Dorez',
    'Porte des Postes',
    'Porte des Postes · le viaduc',
    'Lillenium · rue du Faubourg des Postes',
    'Boulevard de Strasbourg',
    'Place Jacques-Febvrier',
    'Porte d’Arras',
    'Rue d’Arras',
    'Rue de Douai',
    'Rue de Douai · vers Moulins',
    'Porte de Douai · place Fernig',
    'Boulevard Victor Hugo',
    'Rue de Wazemmes',
    'Victor Hugo · vers le parc',
    'Jean-Baptiste Lebas · entrée sud',
    'Gare Saint-Sauveur',
    'Saint-Sauveur · le parvis',
    'Halle B · Cours St-So',
    'Saint-Sauveur · anciens faisceaux',
    'Rue Camille Guérin',
    'Le Triplex · Saint-Sauveur',
    'Bazaar St-So · les verrières',
    'Parc Saint-Sauveur',
    'Saint-Sauveur · aire de jeux',
    'Rue Auguste Blanqui · viaduc',
    'Rue de Cambrai · ligne 2',
    'Métro Porte de Valenciennes',
    'Quai du Wault',
    'Bassin du Wault',
    'Couvent des Minimes',
    'Façade de l’Esplanade',
    'Canal de la Moyenne-Deûle',
    'Pont Napoléon',
    'Champ de Mars',
    'Église Sainte-Catherine',
    'Rue Basse',
    'Rue Jean-Jacques Rousseau',
    'Rue Doudin',
    'Rue Royale · vers Saint-André',
    'Église Saint-André',
    'Maison natale Charles de Gaulle',
    'Rue Saint-André',
    'Rue Voltaire',
    'Place du Concert',
    'Halle aux Sucres',
    'Rue du Pont-Neuf',
    'Avenue du Peuple-Belge',
    'Palais de Justice',
    'Maison de Gilles de la Boë',
    'Rue des Tours',
    'Porte de Gand',
    'Rue des Débris-Saint-Étienne',
    'Port de Lille',
    'Terminal à conteneurs',
    'Portiques du port',
    'Darse du port',
    'Avenue de Dunkerque',
    'Avenue de Dunkerque · les quais du port',
    'Avenue de Dunkerque · rue des Bois-Blancs',
    'Bois-Blancs · depuis le port',
    'Avenue de Dunkerque · les façades',
    'Métro Bois Blancs',
    'Pont de Canteleu',
    'Métro Canteleu',
    'Avenue de Dunkerque · vers Lomme',
    'Avenue de Bretagne',
    'EuraTechnologies',
    'Filature Le Blan · côté jardin',
    'Tour de la filature Le Blan',
    'Place Pierre-de-Saintignon',
    'EuraTechnologies · la verrière',
    'Jardin d’eau de la Haute-Deûle',
    'Pont à Fourchon',
    'Mairie des Bois-Blancs',
    'Quai de l’Ouest',
    'Rue des Bois-Blancs',
    'Église Saint-Charles',
    'Gare d’eau des Bois-Blancs',
    'Avenue Marx-Dormoy · la piscine',
    'Quai du port',
    'Port fluvial · 10ᵉ Rue',
    'Fives',
    'Place Madeleine Caulier',
    'Notre-Dame de Fives',
    'Rue du Prieuré',
    'Mairie de Fives',
    'Place Pierre Degeyter',
    'Rue Pierre Legrand',
    'Rue de Lannoy',
    'Rue du Long Pot',
    'Fives Cail',
    'Passage de l’Internationale',
    'Sous la verrière',
    'Chaud Bouillon',
    'Caserne Souham',
    'Swam · Mama Shelter',
    'Swam · terrasse panoramique',
    'Rue Masséna',
    'Masséna · de Puebla au Faisan',
    'Masséna · rue Ratisbonne',
    'Palais Rameau',
    'Square Rameau · verrière',
    'Chapelle Sainte-Thérèse-d’Avila',
    'Square du Maréchal Birdwood',
    'Square Foch',
    'Square Dutilleul',
    'Derrière le quai du Wault',
    'Square Daubenton · le bassin',
    'Rue de la Bassée',
    'La Bassée · les maisons à oriels',
    'Rue Alfred de Musset',
    'Rue Casimir Delavigne',
    'Boulevard de la Moselle · vers le port',
    'Carrefour Market · Lille Moselle',
    'Rue Neuve',
    'Rue Saint-Nicolas',
    'Rue du Sec-Arembault',
    'Rue des Tanneurs',
    'Rue du Molinel',
    'Rue Georges Maertens',
    'Rue Pierre Dupont',
    'Rue Jean Sans Peur',
    'Square Morisson',
    'Rue de l’Hôpital Militaire',
    'Rue de Pas',
    'Place Pierre Mendès France',
    'Rue du Nouveau Siècle',
    'Rue Chambre des Comptes',
    'Rue des Stations',
    'Rue des Frères Vaillant',
    'Leclerc · les façades Art déco',
    'La Bassée · entrée du Port Fluvial',
    'Boulevard de Metz · Concorde',
    'Rue du Faubourg de Béthune',
    'Faubourg de Béthune · pont sur l’A25',
    'Avenue Oscar Lambret · passerelle de l’A25',
    'Ligne 1 · viaduc de Lille-CHR',
    'Métro CHU · Centre Oscar Lambret',
    'CHU de Lille · vue du campus',
    'Hôpital Claude Huriez',
    'Hôpital Roger Salengro',
    'Jeanne de Flandre · pôle hospitalier',
    'Hôpital Albert Calmette',
    'Métro CHU · Eurasanté',
    'Hôpital Huriez · entrée sud',
    'Institut Cœur Poumon · CHU',
    'Jeanne de Flandre · parvis',
    'Allée Léonard de Vinci · Lille-Sud',
    'Rue Godefroy Cavaignac',
    'Rue Paul Louis Courier',
    'Boulevard de Metz · square Albert Samain',
    'Porte des Postes · depuis Metz',
    'Boulevard de Strasbourg · depuis la Porte des Postes',
    'Cité Marianne',
    'Boulevard de Strasbourg · Saint-Antoine',
    'Boulevard de Strasbourg · les deux rives',
    'Faculté de droit · place Déliot',
    'Campus Moulins · parvis Guy Debeyre',
    'Rue Alain de Lille',
    'Novalille · les jardins',
    'Pont Léon Jouhaux',
    'Deûle · bifurcation de la Citadelle',
    'Passerelle Edmond Ory',
    'Deûle · vers l’Esplanade',
    'Passerelle de la République',
    'Place et square Augustin-Laurent',
    'Rue Charles Debierre',
    'Rue Paul Duez',
    'Boulevard Émile Dubuisson',
    'Lille Grand Palais',
    'Grand Palais · les expositions',
    'Zénith de Lille',
    'Congrexpo · vue d’ensemble',
    'Rue de Tournai',
    'Ancienne cité administrative',
    'Cité administrative · côté Zénith',
    'Paul Duez · face au Grand Palais',
    'Biotope · siège de la MEL',
    'Hôtel de Région · parvis',
    'Rue Javary · pont de Flandres',
    'Lille-Flandres · les quais',
    'Boulevard de Leeds',
    'Ancien Crowne Plaza · Hilton Lille',
    'Hilton Lille · entrée',
    'Lille-Europe · côté Leeds',
    'Rue de Cologne et boulevard de Leeds',
    'Nouveau palais de justice',
    'Palais de justice · le parvis',
    'Palais de justice · la toiture',
    'Rue des Bateliers',
    'Jardin Gandhi',
    'Boulevard Robert Schuman',
    'Boulevard Pierre de Coubertin',
    'Résidence Ramadier',
    'Porte Royale',
    'Citadelle · place d’armes',
    'Chapelle de la Citadelle',
    'Porte Royale · côté cour',
    'Collège Carnot · terrain de sport',
    'Jardin Line Renaud',
    'Hospice Comtesse · les cours',
    'Square Morisson · rue des Fossés',
    'Rue d’Amiens · Le 31',
    'Rue du Molinel · place Richebé',
    'Hôtel des Postes · place de la République',
    'Lycée Fénelon · rue du Maire André',
    'Ekla · rue de la Chaude Rivière',
    'Halles Centrales · supermarché Match',
    'Place Roger-Salengro · jardins',
    'Place Simon-Vollant',
    '13 place Simon-Vollant',
    'Rue de Denain · place Simon-Vollant',
    'Résidence du Beffroi',
    'Rue Pierre-Mauroy · rue Malpart',
    'Rue Pierre-Mauroy · avenue Kennedy',
    'Rue Pierre-Mauroy · le Molinel',
    'Rue du Réduit · hôtel de ville',
    'Maison de Gilles de la Boë · les niches',
    'Apple Store Lille · rue Faidherbe',
    'Apple Lille · les vitrines',
    'Apple Lille · la rotonde',
    'Rue de Valmy · face au musée',
    'Rue Gauthier-de-Châtillon',
    'Beaux-Arts · aile de verre',
    'Beaux-Arts · cour et reflets',
    'Rue Baptiste-Monnoyer',
    'Cour du Beau Bouquet',
    'Cour de Pologne',
    'Rue du Palais-de-Justice',
    'Lloyd Continental · place du Concert',
    'Conservatoire · rue Alphonse-Colas',
    'Ancien palais de justice · cour',
    'Ancien palais de justice · couronnement',
    'Rue de Gand · hors les murs',
    'Rue du Nord · vers Saint-Ruth',
    'Rue de la Caserne Saint-Ruth',
    'Saint-Ruth · les cours',
    'Avenue Adolphe-Max',
    'Stade Adolphe-Max',
    'Le Cerisier · rue Saint-Joseph',
    'Rue Saint-André · rue des Archives',
    'Citadelle',
    'Lille Panorama',
    'Grand’Place',
  ]) {
    await page.locator('button[title="' + label + '"]').click()
    await page.evaluate(
      () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))),
    )
    assert((await title()) === label, 'card ' + label)
    if (
      label === 'CIC Nord Ouest' ||
      label === 'Boulevard de Leeds' ||
      label === 'Rue Léon Trulin' ||
      label === 'Rue Jean Bart' ||
      label === 'Avenue de Dunkerque' ||
      label === 'Avenue de Bretagne' ||
      label === 'Port fluvial · 10ᵉ Rue' ||
      label === 'Rue Pierre Legrand' ||
      label === 'Rue du Prieuré' ||
      label === 'Place Madeleine Caulier' ||
      label === 'Rue du Long Pot' ||
      label === 'Rue de Lannoy' ||
      label === 'Passage de l’Internationale' ||
      label === 'Rue Gosselet' ||
      label === 'Rue des Meuniers' ||
      label === 'Rue d’Artois' ||
      label === 'Boulevard de Strasbourg' ||
      label === 'Rue d’Arras' ||
      label === 'Rue de Douai' ||
      label === 'Avenue du Peuple-Belge' ||
      label === 'Quai du Wault' ||
      label === 'Façade de l’Esplanade' ||
      label === 'Pont Napoléon' ||
      label === 'Place du Concert' ||
      label === 'Boulevard Victor Hugo' ||
      label === 'Place Barthélemy-Dorez'
    ) {
      await click('names')
      const near = page.locator('#nearby')
      await near.waitFor({ state: 'visible' })
      assert(
        (await near.textContent()) ===
          (label === 'CIC Nord Ouest'
            ? 'Avenue Le Corbusier'
            : label === 'Place Barthélemy-Dorez'
              ? 'Place Barthélemy Dorez'
              : label),
        'road near ' + label + ' received ' + (await near.textContent()),
      )
      await click('names')
    }
  }
  await page.keyboard.press('g')
  assert(await page.locator('#gallery').isVisible(), 'view grid')
  await page.locator('#locations').getByRole('button', { name: 'Galerie Alcide' }).click()
  await page.waitForTimeout(230)
  assert(
    (await title()) === 'Galerie Alcide' && !(await page.locator('#gallery').isVisible()),
    'grid navigation',
  )
  if (!standalone) assert(page.url() === entry + '#alcide', 'gallery URL')
  await click('in')
  await page.waitForTimeout(140)
  if (compact) await click('more')
  await click(compact ? 'resetOption' : 'reset')
  await page.waitForTimeout(160)
  await page.goto(entry + '#rihour')
  await page.reload()
  await ready()
  assert((await title()) === 'Place Rihour', 'direct square URL')
  await page.goto(entry + '#sacre')
  await page.reload()
  await ready()
  assert((await title()) === 'Église du Sacré-Cœur', 'direct church URL')
  await click('allPlaces')
  await page.locator('#locations').getByRole('button', { name: 'Mairie de Lille' }).click()
  assert((await title()) === 'Mairie de Lille', 'city hall from grid')
  await page.goto(entry + '#europe')
  await page.reload()
  await ready()
  assert((await title()) === 'Lille-Europe', 'direct station URL')
  await click('next')
  await page.waitForTimeout(180)
  assert((await title()) === 'Euralille', 'station sequence')
  if (!standalone) assert(page.url() === entry + '#euralille', 'website updates viewpoint URL')

  const gallery = page.locator('#gallery')
  const query = page.getByRole('searchbox', { name: 'Search viewpoints' })
  const results = page.locator('#locations button')
  const total = await page.locator('.card').count()
  await page.keyboard.press('/')
  assert(await query.evaluate((el) => el === document.activeElement && !el.value), 'focus search')
  await page.keyboard.type('opera')
  assert((await results.count()) === 3 && (await title()) === 'Euralille', 'filter without moving')
  await page.keyboard.press('Escape')
  assert((await results.count()) === total && !(await query.inputValue()), 'clear with Escape')
  await page.keyboard.press('Escape')
  assert(!(await gallery.isVisible()), 'close cleared gallery')
  await page.keyboard.press('Control+k')
  await query.fill('zzzz')
  await page.keyboard.press('Enter')
  assert(await page.locator('#noResults').isVisible(), 'no matches, stay in gallery')
  await click('clearQuery')
  assert((await results.count()) === total, 'clear button restores all views')
  await page.keyboard.type('sacre coeur')
  await page.keyboard.press('Enter')
  assert((await title()) === 'Église du Sacré-Cœur' && !(await gallery.isVisible()), 'first match')
  if (!standalone) await page.waitForURL(entry + '#sacre')
  await page.keyboard.press('Meta+k')
  assert(!(await query.inputValue()) && (await results.count()) === total, 'fresh search')
  await query.fill('gare')
  await page.locator('#locations').getByRole('button', { name: 'Lille-Flandres', exact: true }).click()
  assert((await title()) === 'Lille-Flandres', 'station alias opens the original viewpoint')
  await click('next')
  assert((await title()) === 'Lille-Europe', 'search preserves the tour order')
  if (!compact) {
    await page.locator('#places [title="EuraTechnologies"]').click()
    await page.evaluate(() => document.fonts.ready)
    for (const width of [721, 941, 1120, 1440]) {
      await page.setViewportSize({ width, height: 768 })
      const lines = await page.locator('h1').evaluate((node) =>
        Math.round(node.getBoundingClientRect().height / parseFloat(getComputedStyle(node).lineHeight)),
      )
      assert(lines === 1, 'EuraTechnologies fits on one line at ' + width)
    }
    await page.locator('#places [title="Boulevard de Strasbourg · depuis la Porte des Postes"]').click()
    for (const width of [721, 850, 1024, 1400, 1920]) {
      await page.setViewportSize({ width, height: 768 })
      await page.waitForFunction(() => {
        const strip = document.getElementById('places').getBoundingClientRect()
        const cards = [...document.querySelectorAll('.card')].map((card) => card.getBoundingClientRect())
          .filter((r) => r.left >= strip.left && r.right <= strip.right)
        return cards.length && Math.abs(cards[0].left - strip.left - 8) < 1 &&
          Math.abs(strip.right - cards.at(-1).right - 8) < 1
      }, null, { timeout: 5000 })
      const strip = await page.locator('#places').boundingBox()
      for (const selector of ['h1', '#next']) {
        const box = await page.locator(selector).boundingBox()
        assert(box.x + box.width + 8 <= strip.x, selector + ' clears the strip at ' + width)
      }
    }
  }
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  assert(!problems.length, problems.join('\n'))
  return (standalone ? 'Standalone' : 'Website') + ' controls and assets passed'
}
