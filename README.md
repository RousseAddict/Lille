# Lille in 3D

Explore Lille in 3D with WebGL 2, or use the 2D map and image tour on older devices. The build produces a static website in `dist/` and a standalone `Lille.html` file. Open the standalone file directly to explore offline.

## GitHub Pages

1. In [Settings → Pages](https://github.com/RousseAddict/Lille/settings/pages), choose **GitHub Actions** as the source under **Build and deployment**.
2. Push `main` to GitHub with `git push -u origin main`. If you pushed before enabling Pages, open [Deploy Lille to GitHub Pages](https://github.com/RousseAddict/Lille/actions/workflows/pages.yml) and select **Run workflow** on `main`.
3. After the deployment succeeds, open [Lille in 3D](https://rousseaddict.github.io/Lille/) or link directly to a view such as [Place Rihour](https://rousseaddict.github.io/Lille/#rihour).

The [workflow](.github/workflows/pages.yml) rebuilds and publishes only `dist/` on each push to `main`. Keep the generated site, standalone HTML and ZIP archive out of Git.

## Website

Serve the contents of `dist/` together, either at the root of a static web server or in a subdirectory. Keep `assets/lille.bin` as a binary file. It contains a gzip stream that the worker decompresses. The website requires no map key, runtime CDN or application server.

To build from source, install Node.js 22 and run the following in the project directory.

```sh
npm ci
npm run build
npm run dev
```

On machines with a system installation of libvips, use `SHARP_IGNORE_GLOBAL_LIBVIPS=1 npm ci` to install Sharp’s prebuilt binaries.

The development server uses `http://127.0.0.1:5173`. Use `PORT` to change the port. Re-run the build after editing HTML or static assets. The build produces both the static website and the single file. Run `npx playwright install chromium` once and then `npm test` to check both outputs using Playwright.

## Display modes and older devices

Open **…** on a phone or use the display selector in the desktop toolbar. Automatic checks browser capabilities before fetching the 3D code. Manual selections persist locally. A mode change reloads the page to release graphics memory and retains the selected viewpoint or address. Add a mode to the URL to override the saved preference for one visit.

- [Ultra light 3D](https://rousseaddict.github.io/Lille/?mode=ultra) keeps orbit, tilt and free movement. It limits animation to about 20 fps, omits dynamic shadows and reduces distant detail.
- [2D map](https://rousseaddict.github.io/Lille/?mode=map) uses a north-up image of the model with baked lighting. Pan, pinch or scroll to zoom, tap the map pin for street names, search an address or play the tour. The **2D** button inside the 3D viewer still changes the camera angle.
- [Image tour](https://rousseaddict.github.io/Lille/?mode=photos) loads JPEG views on demand. Swipe left or right, browse the gallery or start the slideshow. An address opens the nearest available view, which may show a different building. Use the 2D map to locate the exact pin.

The [launcher](src/boot.js) and compatible viewer use ES2017 JavaScript. The map requires Canvas 2D. Without it, the image tour uses ordinary image elements. Address lookup and the map's street names load separately. The [gzip reader](src/inflate.js) uses fflate when native stream decompression is unavailable. Lighting and issue reporting require 3D.

When 3D cannot start, or the graphics context fails to recover within eight seconds or is lost twice, the site switches to the map. An unavailable map overview leads to the image tour. Automatic can also step down one profile after sustained slow motion at reduced resolution. Select Automatic again to retry after a saved fallback.

The standalone file embeds the overview, street names and lower-resolution previews for use without a network. It has no streaming profiles or high-resolution map tiles. For limited-memory devices, prefer the hosted versions so the browser can skip the full model.

### Updating the rendered views

The JPEG sources are generated locally with the desktop renderer. After changing the city, refresh the affected views with Playwright Chromium and rebuild. Run the first command without names for all viewpoints. The map command refreshes the 54 north-up source images under `map-source/`. The standard build splits them into zoom levels and prepares smaller thumbnails for the gallery. GitHub Pages builds from the checked-in JPEGs without a graphics driver.

```sh
node scripts/photos.mjs grand europe
node scripts/photos.mjs --map
npm run build
```

## Phones and tablets

Tap the gold button beside the viewpoint name to play or pause the tour. Tap the name or swipe up on it to show thumbnails and the Previous and Next buttons. Tap the name again or swipe down to collapse the panel. Play and search stay available in either state.

Drag the angle between the two arrows with one finger to tilt the camera without rotating or zooming. Drag up toward the horizon or down toward a bird’s-eye view. Tap an arrow to change the angle by 10°.

Drag one finger to move the map in 2D or 3D. Pinch or spread two fingers around a detail to zoom, twist to rotate, or slide both fingers up or down together to tilt. The side controls fade out while you drag the map and return 1.5 seconds after you lift your fingers. Tap the map to bring them back immediately.

Double-tap a façade to centre it and move closer. Drag the compass horizontally to orbit that point or vertically to tilt. Tap the compass once to face north or twice for a north-facing 3D view at the same location and zoom. A quick swipe coasts briefly unless reduced motion is enabled.

Tap **…** for display quality, lighting, reset, touch instructions and fullscreen where available. The menu and gesture guide use French when the browser language is French and English otherwise. The flag opens the report tool directly.

The hosted site streams nearby geometry from `mobile/` on touch devices. Keep this directory with the rest of the build. The first buildings appear before the skyline finishes loading. Moving to another neighbourhood can briefly show the aerial map while new buildings arrive. Desktop Standard and standalone 3D use the full city model.

The [mobile build](scripts/mobile.mjs) packs the aerial imagery and architectural textures into WebP atlases. The [automatic profile](src/profiles.js) starts in Standard by default. It uses Ultra for devices reporting at most 2 GiB of memory or at most two logical processors. Otherwise, it uses Light when data saving is enabled or the browser reports at most 4 GiB of memory. A phone reporting four logical processors and no memory estimate starts in Standard and can step down if rendering stays slow.

| Profile | Resident tile geometry | Simultaneous tile downloads | Maximum rendered pixels | Shadow map |
| --- | ---: | ---: | ---: | ---: |
| Standard | 22 MiB | 3 | 650,000 | 896 × 896 |
| Light | 16 MiB | 2 | 380,000 | 640 × 640 |
| Ultra light | 10 MiB | 1 | 230,000 | Off |

The geometry budget covers the decompressed tiles around the camera. Textures, GPU copies, temporary downloads and the browser itself use additional memory. The loader cancels downloads as tiles leave the selection. During a slow tour or camera flight, the renderer can reduce each dimension by 20% and recover after sustained smooth motion. The interface keeps its original resolution. Mobile rendering omits multisampling, screen-space ambient occlusion, depth blur and additional reflection passes.

## Exploring

- Press **L** or select the map pin above **2D** to show street names. [View the overlay](Lille-Street-Names.jpg). The name beside the coordinates is the named street or square nearest the camera target. It can differ from the saved viewpoint title, especially at a junction or in a park. On phones it replaces the coordinates. The gold label marks the most central visible candidate. Use **M** for a wider view from above. The browser remembers the setting when storage is available.
- Drag to move the map or use the arrow keys. Right-drag, Shift-drag or drag the compass to orbit and tilt. Q and E rotate the view.
- Scroll or pinch to zoom at the pointer. Use + and − to zoom at the centre. Double-click a surface to focus on it and orbit around it.
- Choose a thumbnail or use the arrows to fly to a preset. Scroll the strip to reveal more destinations. Press G or select the magnifying glass beside Play tour to browse all 390 views.
- **Play tour** starts at your selected viewpoint and loops through the gallery in order. The camera keeps moving between views and takes more time for long crossings and turns. Pause and resume anywhere, including mid-flight. Drag the map, zoom or press Escape to stop. With reduced motion enabled, the tour switches between still views.
- Search with the magnifying glass, **/**, **Ctrl K** or **⌘ K**. On touch screens, tap the search field to open the keyboard. Use **↑** and **↓** to move through results. **Enter** opens the first match from the field. **Escape** clears the query, then closes the gallery.
- Click the compass or press N to face north. Double-click the compass for a north-facing perspective. The 2D control switches to an overhead camera. R resets the current view and Home goes to Grand’Place.
- Use V to hide the interface for an unobstructed view. Escape restores it. H opens the controls. F toggles fullscreen where the browser supports it.

## Find a street or address

Try [Rue Nationale](https://rousseaddict.github.io/Lille/#address=Rue+Nationale&at=-709,442), [37 Rue des Stations](https://rousseaddict.github.io/Lille/#address=37+Rue+des+Stations&at=-825,715) or `121bis rue pierre mauroy`. Add the town or postcode to narrow the results. You can omit accents and use common abbreviations such as `bd` or `av`. Thumbnails open the saved viewpoints, which also match aliases and neighbourhoods such as `sacre coeur`, `gare` and `vieux lille`.

A street opens above a central section. For a house number, the camera looks toward the address from the road when possible and uses a higher view for uncertain approaches. The gold pin marks the published location to the nearest metre. The reconstructed doorway may differ. Use **Reset** to return to the selected destination or **Copy link** to share the hosted view, even from the standalone file. Close the destination with **×** or **Escape**.

The [address importer](scripts/addresses.mjs) filters the [Base Adresse Nationale, Nord CSV](https://adresse.data.gouv.fr/outils/telechargements/format-csv) to the building survey and camera limits. The 14 December 2026 extract (Licence Ouverte 2.0) contains 50,182 address records including parts of neighbouring towns. IGN supplies 487 additional names without numbered addresses. Searches run locally. The site loads `addresses.bin` (about 379 kB) on first opening the gallery or a destination link. The standalone file embeds the same index.

To refresh the extract, download [adresses-59.csv.gz](https://adresse.data.gouv.fr/data/ban/adresses/latest/csv/adresses-59.csv.gz), run `node scripts/addresses.mjs /path/to/adresses-59.csv.gz`, and run `npm test`. Check the extract date in the credits and review shared links if points move. The normal build uses the committed extract.

## Grand’Place and Place du Théâtre

[Preview the four close-ups](Lille-GrandPlace.jpg). The website updates the address when you select a viewpoint. You can link to a specific location by appending its fragment to the website URL.

| View | Fragment | Model details |
| --- | --- | --- |
| Hôtel Carlton | `#carlton` | Curved corner, projecting balconies, round windows, ribbed dome and the view down rue Faidherbe |
| La Voix du Nord | `#voix` | Stepped gable, carved panels, projecting sign, summit figures and the clock and staircases of the Théâtre du Nord |
| Le Furet du Nord | `#furet` | Two connected shopfronts, red projecting signs, the Hôtel Bellevue and its ironwork |
| Vieille Bourse | `#bourse` | Four entrance portals, central courtyard, red dormer windows and octagonal lantern |

Start at Grand’Place for an overview of the Colonne de la Déesse, then orbit to see the surrounding streets. Select Morning to illuminate the bookstore façades. The [downtown models](src/downtown.js) use local coordinates aligned to IGN plots. [Data preparation](scripts/prepare.mjs) trims deep building plots so their rear wings remain behind the custom street façades. The [other landmarks](src/landmarks.js) include the exchange, chamber of commerce and opera house.

[Preview Place du Théâtre and Boulevard Carnot](Lille-Theatre.jpg). From `#parvis`, look up at the [Opéra](src/opera.js), with recessed galleries, a carved pediment, stone figures, banners and the steps across the front. Follow the side bays down `#trulin` towards the Carlton. The `#dome` view shows the hotel’s arched entrance, iron balconies and ribbed cupola. At `#clef`, the [café on the corner](src/theatre.js) has a curved front and slate mansard. The cycle track follows Boulevard Carnot towards `#carnotarts` and `#carnot`. The sculptures and stonework are interpretations of the photographs.

## From the Déesse to Rihour and Vieux-Lille

[Compare the full monument and the bronze](Lille-Deesse.jpg). Open [La Déesse](https://rousseaddict.github.io/Lille/#deesse) for the fountain and column, then [the bronze](https://rousseaddict.github.io/Lille/#bronze) to orbit the figure at eye level. Continue towards [Rihour and Vieux-Lille](Lille-Rihour.jpg) through the arch of **Galerie Alcide**.

The [model](src/deesse.js) follows the [published dimensions and history](https://www.lieux-insolites.fr/nord/deesse/deesse.htm) of the monument, with a 12.51 m column and a bronze approximately 3 m tall. The [front](https://commons.wikimedia.org/wiki/File:Lille,_Colonne_de_la_d%C3%A9esse_J1.jpg), [side](https://commons.wikimedia.org/wiki/File:Lille_colonne_deesse.jpg) and [base](https://commons.wikimedia.org/wiki/File:Lille_gd_place_colonne.jpg) informed the reconstruction. Facial features, folds, patina, inscription layout and water jets are interpretations. Mobile builds keep the fountain, column and statue together in the central base tile. The mobile test compares all positions and triangle indices to the desktop model.

| View | Fragment | Model details |
| --- | --- | --- |
| La Déesse | `#deesse` | Fountain, bronze figure, stone courses and paving grid |
| La Déesse · le bronze | `#bronze` | Mural crown, pointing hand, draped mantle and cast bronze surface |
| Galerie Alcide | `#alcide` | Open arch, columns, vaulted passage, suspended sign and shop windows |
| Rue Esquermoise | `#esquermoise` | Curved corner at the junction with rue Basse, brick and stone façades, bollards and setts |
| Maison Méert | `#meert` | Dark shopfront, gilded detailing, balcony and street sign |
| Rue Royale | `#royale` | Street entrance, narrow townhouses, brick paving and raised sidewalks |
| Rue Nationale | `#nationale` | Opening block, corner buildings, wide roadway, crossing and drains |
| Place Rihour | `#rihour` | Restaurant terraces, awnings, glass métro pyramid, kiosk and patterned paving |
| Palais Rihour | `#palais` | Gothic windows, buttresses, spire and simplified reliefs on the memorial |

The [street models](src/quarters.js) follow [430 frontage segments](src/plots.js) along IGN plots. These include multiple faces of corner buildings. The [ground renderer](src/paving.js) follows the road alignments and adds raised curbs, drainage grates, planting beds, exposed soil and paving bands. Stone and brick patterns use dimensions in metres, with variations in surface wear, joints, colour and reflected light. Zoom in near Méert for the transition from small stone setts to larger sidewalk slabs.

## Rue Nationale, Rue de Béthune and the civic landmarks

[See the twelve views](Lille-Centre.jpg). Follow Rue Nationale southwest from the square to the Sacré-Cœur, or jump directly to the pedestrian street and Place de la République. Press **V** to see the ground at the foot of each building. Choose **Morning** for the courtyard of the Préfecture and **Golden hour** for the museum façade.

| View | Fragment | Model details |
| --- | --- | --- |
| Printemps Lille | `#printemps` | Metal cladding, raised lettering, blade signs, canopy, fashion windows and rooftop parking |
| Place de Strasbourg | `#strasbourg` | Six approaches, planted islands, crossing stripes and corner façades |
| Rue Nationale · Solférino | `#solferino` | Approach to the intersection with the church on the right |
| Église du Sacré-Cœur | `#sacre` | Nave, transept, chevet, flying buttresses, octagonal lantern and openwork spire |
| Portails du Sacré-Cœur | `#portails` | Three pointed archways, stone mouldings, rose window and flanking turrets |
| Rue de Béthune | `#bethune` | Pedestrian street with pale arcs in the paving, hanging flowers and glass storefronts |
| Cinéma UGC | `#ugc` | Cinema front, blue signs and banners, illustrated poster panels and shop windows |
| Place de la République | `#republique` | View across the museum, fountain, amphitheatre and Préfecture |
| Palais des Beaux-Arts | `#musee` | Seven-door arcade, sculpted upper façade, corner domes and glazed roof |
| Préfecture du Nord | `#prefecture` | Twin wings, central clock pavilion, flag and wrought-iron gates |
| Mairie de Lille | `#mairie` | Brick-and-stone municipal complex, belfry, courtyards and roof gables |
| Place Roger-Salengro | `#salengro` | Arched entrance, cylindrical stair tower, flags and gardens |

The [civic models](src/civic.js) share a local coordinate frame across Place de la République. The rue Nationale extension, the façades around Place de Strasbourg, Rue Solférino and Rue de Béthune add 211 street-facing segments. Some adjacent plots share a single façade. Commercial displays, movie posters, planting and the sculpture in the fountain are illustrative. The stepped métro plaza is modelled above the level terrain and has no underground access. The model does not track current retail tenants or temporary works.

## Porte de Paris and the town hall

[Compare nine views of the neighbourhood](Lille-Vollant.jpg). Start at `#porteparis` on the [boulevard side](https://commons.wikimedia.org/wiki/File:Lille_porte_paris_face_vue_exterieure.JPG), then switch to `#vollant` for the [city side](https://commons.wikimedia.org/wiki/File:Lille_porte_paris_vue_int_ter.JPG). The two bridges lead through the same open vault. Look down into the garden at `#jardinsvollant` or up at the figures above the arch at `#victoire`.

The [town hall and belfry](https://www.lille.fr/Nos-equipements/L-hotel-de-ville-et-son-beffroi) have separate views of the entrance on Place Roger-Salengro (`#salengro`), the lantern (`#beffroi`) and the [reliefs of Lydéric and Phinaert](https://pop.culture.gouv.fr/notice/palissy/IM59001922) on the corner pier (`#geants`).

The nearby views cover the [chapel](https://commons.wikimedia.org/wiki/Category:Chapelle_du_R%C3%A9duit_de_Lille) and [square du Réduit](https://www.lille.fr/lille-centre/Decouvrir-le-quartier/Nature/Square-du-Reduit) at `#reduit`, the [former hospice Gantois](https://inventaire.hautsdefrance.fr/dossier/IA59000346) at `#gantois` and [Église Saint-Sauveur](https://fr.wikipedia.org/wiki/%C3%89glise_Saint-Sauveur_de_Lille) at `#eglisesauveur`. The sculptures, mouldings, courtyard layouts and planting are interpretations based on photographs and IGN mapping.

### From the Molinel to Place Roger-Salengro

[Preview the streets and façades](Lille-Salengro.jpg). Follow Rue Pierre-Mauroy from the Molinel (`#mauroy121`) through Kennedy (`#kennedy`) and Malpart (`#mauroy`). The [Métropole’s description of the street works](https://lillemetropole.fr/communique-de-presse/loperation-de-transformation-de-la-rue-pierre-mauroy-lille-entre-dans-une) and the [city’s view from the belfry](https://www.lille.fr/lille-centre/Actualites/Porte-de-Paris-des-alentours-renoves-a-admirer-depuis-le-beffroi) informed the [street layout](src/salengroMap.js). The red cycle track and the carriageway curve west of the gate towards Boulevard Denis-Papin. On the town hall side, paths cross the planted forecourt (`#parvissalengro`). The junction with Rue Molière is visible from `#ruereduit`.

The [surveyed building model](src/salengroPlots.js) replaces 207 automatic volumes. It uses 179 individual footprints and groups 28 records into the long gallery wings of the [Résidence du Beffroi](https://www.pss-archi.eu/immeubles/FR-59350-786.html) (`#residencebeffroi`). Compare the [stone and brick façades](https://commons.wikimedia.org/wiki/Category:Place_Simon-Vollant_%28Lille%29) at `#simonvollant` and `#denain` with the projecting bay and balconies at [number 13](https://commons.wikimedia.org/wiki/File:Lille_immeuble_13_place_simon_vollant.jpg) (`#vollant13`). Kerb radii, planting, materials and window spacing are estimates from mapping and photographs.

### Two corner buildings

The [Maison de Gilles de la Boë](src/gilles.js) spans seven building records at the junction of Place Louise-de-Bettignies and Avenue du Peuple-Belge. Compare the full elevation (`#gilles`) with the arched niches, scrolls, garlands and dark window frames (`#boe`). The colours and reliefs draw on [restoration photographs](https://spii-polygone.com/realisations/renovations/joker-bar) and [street views](https://commons.wikimedia.org/wiki/Category:Maison_de_Gilles_de_la_Bo%C3%AB).

At [1 Rue Faidherbe](https://www.apple.com/fr/retail/lille/), view the [rounded façade](src/apple.js) from Place du Théâtre (`#apple`), then inspect the double-height glazing (`#vitrineapple`) and the ribbed dome (`#rotondeapple`). [Façade photographs](https://www.mac4ever.com/divers/95547-apple-store-de-lille-et-voila-la-facade-photos) informed the stonework and the shopfront. Both buildings use modelled ornament. The glazing, shop displays and roof details are interpretive.

## Central shopping streets and République

[From Rue Neuve to the Tanneurs](Lille-Molinel.jpg), try `#neuve`, `#nicolas`, `#sec`, `#tanneurs` and `#molinel`. At `#nicolas` the [newspaper buildings](https://panckoucke.org/wp-content/uploads/2025/07/Abeille-n%C2%B0-08.pdf#page=4) are linked by a narrow elevated passage. Its glazing and clearance are estimates. The [centre lines](src/centralLanes.js) carry the pedestrian paving across the shopping streets. The [street elevations](src/elevations.js) add multi-storey shopfronts, brick piers, balconies and roof details.

[Walk from République towards Rihour](Lille-Morisson.jpg) via `#maertens`, `#dupont`, `#morisson`, `#militaire` and `#sanspeur`. The central group adds 696 street-facing wall sections on 548 buildings. The survey determines their positions and eaves. The windows, materials, shops and railings are interpretations.

## From Swam to the western districts

- [Le Corbusier and Canonniers](Lille-Canonniers.jpg) includes the [Souham buildings](src/souham.js) at `#souham`, the gable of the hotel at `#mama` and the stepped restaurant terrace at `#swam`.
- [Rue Masséna](Lille-Massena.jpg) runs from Place de Strasbourg to Rue Léon Gambetta. Try `#massena`, `#puebla` and `#ratisbonne`. The Ratisbonne junction connects its two southern sections.
- [Palais Rameau and its garden](Lille-Vauban-Rameau.jpg) appear at `#rameau` and `#rotonde`. The former horticultural hall has a double tower entrance and a circular glasshouse. `#avila` shows a reconstruction of the school chapel. The Sacré-Cœur is at `#sacre`.
- [Quai du Wault and the adjoining blocks](Lille-Wault.jpg) show the glazed courtyard of the Couvent des Minimes at `#minimes` and the residential slab at `#wault`. Try `#arrierequai` for a view from Rue de la Barre. The [gardens](src/gardens.js) include `#foch`, `#dutilleul`, `#daubenton` and `#birdwood`. Paths, play areas, planting and monuments are approximate.
- [Rue de la Bassée and the streets towards the port](Lille-Moselle.jpg) cover the full axis from Cormontaigne, the [oriels](src/maisons.js) and stepped gables, Rue Alfred de Musset and Rue Casimir Delavigne. Try `#basseerue`, `#oriels`, `#musset`, `#delavigne` and `#bdmoselle`. The [Carrefour Market](src/moselle.js) at `#market` uses the footprint on the Alfred de Vigny side. Its storefront and parking spaces are reconstructed.

## Stations and Euralille

[Preview the station district views](Lille-stations.jpg).

| View | Fragment | Model details |
| --- | --- | --- |
| Lille-Flandres | `#flandres` | Nine-arch stone entrance, clock, pediments, arcades, steel trusses, paired banks of skylights, platforms and trains |
| Lille-Europe | `#europe` | Ribbed station roof, glass concourse, Tour de Lille and Tour Lilleurope spanning the rails |
| Euralille | `#euralille` | Triangular shopping centre, five roof towers, glazed hotel, Pont Le Corbusier and plaza |

The tour pulls back over the roof of Lille-Flandres. Select Vieux-Lille to see the cathedral’s marble screen and detached campanile. The Hôtel de Ville belfry is southeast of the centre. Choose Blue hour to see the station halls and towers light up.

## Vieux-Lille

[Preview the old town](Lille-Vieux-Lille.jpg). Start at `#vieux` for the roofscape. Press **G** to choose a street. **V** hides the controls so you can see the paving and ground-floor shops.

| View | Fragment | Details |
| --- | --- | --- |
| Notre-Dame de la Treille | `#treille` | Marble screen, rose window, campanile and forecourt |
| Les jardins de la Treille | `#jardins` | Cathedral lancets, garden walls and colored houses behind Rue de la Monnaie |
| Place aux Oignons | `#oignons` | Small window bays, tiled roofs, timber doors, planters and café tables |
| Rue de la Monnaie | `#monnaie` | Setts, lamps, narrow plots and stone lintels |
| Hospice Comtesse | `#comtesse` | Dark arched portal with paneled doors and a fanlight |
| Rue d’Angleterre | `#angleterre` | Street linking Rue Royale and Rue de la Monnaie |
| Rue de Gand | `#gand` | Restaurant façades, awnings and terraces |
| Place Louise de Bettignies | `#bettignies` | Paving, parasols and corner buildings |
| Rue Grande-Chaussée | `#chaussee` | Shopfronts, dormers and projecting balconies |

## From Le Nouveau Siècle to Parc Jean-Baptiste Lebas

[Preview the districts](Lille-Quartiers.jpg). Compare `#republique` for the full square with `#beauxarts` looking toward the museum over the métro entrance.

| View | Fragment | Details |
| --- | --- | --- |
| Le Nouveau Siècle | `#siecle` | Curved perimeter, office windows, auditorium roof and entrance canopy |
| République · Beaux-Arts | `#beauxarts` | Perimeter blocks, garden paths, curved corner, fountain and stepped seating |
| Rue Solférino | `#solfe` | Tree-lined carriageway, separated cycle lanes and shopfronts |
| Théâtre Sébastopol | `#sebasto` | Brick side bays, stonework, arched windows and steps |
| Place Sébastopol | `#marche` | Aerial view across the market square toward the theatre and Rue Solférino |
| Place Philippe-Lebon | `#lebon` | Saint-Michel bell tower and crossing dome |
| Parc Jean-Baptiste Lebas | `#lebas` | Tree avenues, lawns and Saint-Sauveur forecourt |
| Portes du parc Lebas | `#grilles` | Red ironwork and north entrance |
| Allée Jean-Baptiste Lebas | `#allee` | Central footpath, seating, red lamps and intersecting paths |

[The additional plots](src/blocks.js) contain 1,512 oriented segments across 883 IGN building IDs, including multiple sides of the same building. [The façade models](src/elevations.js) use frontage width and height to lay out bays, floors and roof details. [Street and landscape models](src/promenades.js) follow [local routes](src/routes.js). The [theatre, concert hall and Saint-Michel](src/auditoriums.js) use dedicated geometry. Individual windows, shops, landscaping, small structures and temporary installations at Saint-Sauveur are artistic reconstructions. Coverage varies on side streets and in inner courtyards.

### Streets around Parc Jean-Baptiste Lebas

[Preview the park and university streets](Lille-Lebas.jpg). Start on the west carriageway (`#lebasouest`) and follow `#jeanbart`, `#malus` and `#gosselet` across the university quarter. The museum entrance (`#mhn`) has a carved stone pediment, paired doors and glazed bays. Use `#lebasest` for the Saint-Sauveur side and `#maubeuge` to look towards Rue de Cambrai. The [street model](src/parkQuarter.js) connects the two sides of the park with Boulevard de la Liberté, Boulevard Victor Hugo, Rue Solférino and the streets south of the park. The park group includes 359 frontage sections across 255 footprints.

## Rue Faidherbe and the two stations

[Preview the station approaches](Lille-stations.jpg). From the Opéra, follow Rue Faidherbe to the clock on Lille-Flandres. With the station in front of you, turn left past the métro and bus shelters. The brick end wall and vertical red sign mark the Tripostal. The shopping centre has separate façades on Avenue Willy Brandt and the Lille-Europe side.

| View | Fragment | Model details |
| --- | --- | --- |
| Rue Faidherbe | `#faidherbe` and `#approche` | Views in both directions along the paved carriageway, past stone balconies, projecting bays, cafés and shopfronts |
| Place de la Gare | `#brasseries` | Hôtel Chagnot and Les 3 Brasseurs |
| Église Saint-Maurice | `#maurice` | Five parallel roofs, polygonal apses, buttresses and openwork spire |
| Place des Buisses | `#buisses` | Station arcade, buses, métro exits and glass shelters |
| Le Tripostal | `#tripostal` and `#brandt` | End wall, ribbon windows, tube lettering, red frames and exterior stairs |
| Euralille | `#westfield` | Recessed Flandres entrance, glazed corner, lettering, soffit and shops |

## Liberté, Vauban and the university

[Preview the boulevards and university](Lille-Boulevards.jpg). Choose `#liberte` and `#libertest` for the two approaches to Boulevard de la Liberté. Follow `#vauban` past Rue Solférino to the [university model](src/university.js). Use `#catho` for the view through the gates, `#honneur` for the triple portals, clock gable and turrets, `#joseph` for the chapel and `#campus` to see both wings around the lawn. Morning light reaches the east-facing stonework.

The [street data](src/avenues.js) add 874 exterior wall segments across 468 distinct mapped buildings. The model uses the dimensions of each plot and the available height data. The arrangement of windows, individual shop interiors seen through glass, street furniture and planting are interpretations. The [two boulevards](src/boulevards.js) use [mapped centre lines](src/routes.js) and include cycle tracks, pedestrian crossings, granite kerbs and tree pits.

## Beyond Lille-Europe

[Preview the eastern district](Lille-Euralille.jpg). Choose `#barriere` for the hotel entrance or `#pontflandres` for the glazed point of the casino. Switch to **Blue hour** to see the blue lighting on the hotel. Use `#dondaines` for the paths beside the park, `#turin` to look back at the station towers, and `#eurensemble` for the district from above. The [eastern models](src/dondaines.js) include the theatre roof, terraces and [24 neighbouring office and residential footprints](src/east.js). The geometry and visible streets represent selected blocks on this side of the station. The model simplifies underpasses and the changes in grade around the railway.

## Boulevard de Leeds, Lille Grand Palais and the approach from the city centre

- [Boulevard de Leeds](Lille-Leeds.jpg) runs behind Lille-Europe. The [hotel and adjoining offices](src/leeds.js) share a glazed base. Look for the narrow recessed windows and copper cladding of the [Crowne Plaza](https://www.caue-observatoire.fr/ouvrage/crowne-plaza-lille-59/) at [335 boulevard de Leeds](https://hapi.mmcreation.com/hapidam/c0bd078c-305d-4bd5-89c5-ec11d955ea4a/Plan_CrownePlaza.pdf). The [hotel changed its name](https://www.wiziu.com/en/news-en/welcome-to-the-hilton-lille/). The entrance now carries the [Hilton Lille](https://www.hilton.com/fr/hotels/lillehi-hilton-lille/) signage. Use `#hilton` for the canopy, `#crowne` for the tower, or `#leeds`, `#leedsnord` and `#cologne` for the streets.
- [Lille Grand Palais and the Zénith](Lille-Grand-Palais.jpg) share an oval envelope. The [model](src/congrexpo.js) follows the [Congrexpo design](https://www.kyk.oma.eu/projects/congrexpo) and the [venue photographs and floor plans](https://www.lillegrandpalais.com/en/media-library/). See the three openings in the canopy at `#grandpalais`, the exhibition entrance at `#expositions`, the concert hall and escape stairs at `#zenith`, and the roof at `#congrexpo`.
- [From the Hôtel de Ville](Lille-Dubuisson.jpg), follow `#laurent`, `#debierre`, `#paulduez` and `#dubuisson` to the forecourt. The [new street alignments](src/palaisStreets.js) use the same IGN data as the street-name overlay. The [frontage models](src/palaisFront.js) and smaller centre façades cover 481 exposed edges of 154 buildings in the two station areas and the blocks towards the city hall.
- [The Zénith side of the former Cité administrative](Lille-Cite-Administrative.jpg) is visible at `#citezenith`. The [two wings and their rotundas](src/citeAdministrative.js) follow the IGN plan, the [upper brick panels and concrete screens](https://structurae.net/fr/ouvrages/cite-administrative-1958-lille) and the [window reveals](https://commons.wikimedia.org/wiki/File:Lille_-_Vue_a%C3%A9rienne_06.JPG). The projecting crown reaches about 75 metres.
- At `#facepalais`, look across Dubuisson towards the Paul Duez blocks. [53 neighbouring buildings](src/congressPlots.js) have individual outlines and heights with shared façade designs for offices, galleries, flats and service buildings. At `#biotope` and `#hautsdefrance`, the [MEL headquarters](https://lillemetropole.fr/biotope-le-siege-de-la-metropole) faces the Hôtel de Région across the pedestrian square. The planting, window patterns, plant rooms and signs are reconstructions.
- [Behind Lille-Flandres](Lille-Javary.jpg), try `#tournai`, `#citeadmin`, `#javary` and `#quaisflandres`. The [Pont de Flandres deck](src/flandresBridge.js) crosses above the platform approaches and Rue Javary. The [former Cité administrative](https://www.lille.fr/Actualites/Ancienne-Cite-administrative-la-tour-renait) is shown before conversion. The deck profile, track connections, façade patterns, equipment and planting are interpretations of the available records.

## From the CIC to Rue des Canonniers

[Preview the bank, road and bridge](Lille-Canonniers.jpg). Use `#cic` to face the glazed entrance of CIC Nord Ouest. The view at `#avenue` shows the two carriageways and the intersection with Rue des Canonniers. Look back toward the bank from the bridge at `#retour`. Follow `#canonniers` and `#carnot` to see the street north of Place Saint-Hubert.

## From Vauban to Esquermes

[Preview the western route](Lille-Esquermes.jpg). The last stretch of Rue Nationale (`#nationaleouest`) and Boulevard Vauban meet at Place du Maréchal-Leclerc (`#jonction`, `#leclerc`). Take Boulevard Bigo-Danel (`#bigo`) through `#cormontaigne` to Rue d’Isly (`#isly`, `#islynord`). The view at `#tacq` shows the split at Place Antoine-Tacq.

[Preview Rue Bonte-Pollet](Lille-Bonte-Pollet.jpg). Reach the street via Rue Camille Desmoulins (`#desmoulins`). At `#bonte`, look through the Rue de la Bassée crossing. Select **Morning** to light the brickwork of [the corner house and its neighbours](src/bonte.js) at `#bonte29` and `#maisons`. The other end of the street appears at `#bonteouest` and `#moselle`.

The [street frontage data](src/westBlocks.js) includes 1,370 exterior edges from 588 building footprints across these areas. The [street models](src/streetsWest.js) use simplified IGN road alignments. The [CIC model](src/canonniers.js) and the Bonte-Pollet corner use individual geometry. Most of the other façades combine measured plot widths and estimated heights with repeated architectural elements. Doors, window spacing, landscaping, lane markings and parked vehicles are artistic reconstructions.

## Wazemmes and the southern boulevards

[Visit the market](Lille-Wazemmes.jpg) from Rue Léon Gambetta (`#gambetta`). Visit the covered market (`#halles`), see the outdoor stalls on Place de la Nouvelle Aventure (`#wazmarche`) and look across the square at Saint-Pierre-Saint-Paul (`#wazeglise`). The stalls depict a market day. The side streets include Rue des Sarrazins (`#sarrazins`), Rue Jules Guesde (`#guesde`), Rue des Postes (`#postes`) and Rue de Wazemmes (`#wazrue`).

[Follow the southern boulevards](Lille-Montebello.jpg) from Place Cormontaigne down Boulevard Montebello (`#montebello`), past the métro entrance (`#mmonte`) and the lycée (`#lycee`). The roundabout at Porte des Postes has two views, `#dorez` from above and `#portedp` at the skylights. Boulevard Victor Hugo (`#victor`, `#versparc`) leads to the south gate at Parc Jean-Baptiste Lebas (`#lebassud`).

The [new frontage data](src/southBlocks.js) covers 2,054 exterior edges of 1,115 buildings. [Wazemmes](src/wazemmes.js) and the [southern boulevards](src/south.js) add landmark geometry. Street widths, façades, market stalls, métro entrances, road markings, foliage and vehicle positions are approximations. At Avenue Le Corbusier the model now preserves the pedestrian space between the junction and the Willy Brandt turnaround. The trees stand along the CIC side of the road.

[Explore more of Wazemmes](Lille-Wazemmes-Quartier.jpg). Use `#quartierwaz` to see the blocks from above. At `#folie`, orbit around the undulating metal screen, chimney and brick mill. Choose `#meuniers` or `#artois` for the residential streets and shopfronts. The [working boundary](src/southernStreets.js) approximates Wazemmes. The network includes 580 mapped sections under 170 names in or touching this area, including existing routes. The additional Wazemmes group has 3,488 exposed façade sections across 2,769 building footprints.

[Explore the southern approaches](Lille-Portes.jpg). Follow the lanes around the landscaped island at `#dorez` east onto Boulevard de Strasbourg (`#bdstrasbourg`). Follow the [métro viaduct](src/viaduct.js) through `#febvrier` and `#portearras` to Place Fernig (`#portedouai`). Rue d’Arras (`#arras`) continues from the park to the bridge and Rue du Faubourg d’Arras. Rue de Douai (`#douai`, `#moulins`) reaches the junction with Boulevard d’Alsace and Boulevard de Belfort. The two elevated stations replace their automatically generated footprints. The train positions, platform details, colours and modelled junctions are approximate.

The [southern façades](src/southernFronts.js) include a further 3,027 sections around Moulins and Masséna and 370 along the main southern approaches. The renderer retains the walls, roof surfaces and window patterns at a distance. It adds the finer ledges, awnings, balcony details, dormers and chimneys when the camera comes within 335 metres of a block’s bounding sphere. The detailed fronts use measured footprint geometry and procedural decoration. The working boundaries are approximate and some yards, rear elevations and local streets still have simpler geometry.

### Porte des Postes, Place Dorez and the viaduct

[Compare ten views of Dorez and the Dunkerque bridges](Lille-Dorez-Dunkerque.jpg). Look down at the [roundabout](https://rousseaddict.github.io/Lille/#dorez) or approach from [the viaduct](https://rousseaddict.github.io/Lille/#viaducpostes). The ten road approaches meet one ring around the six métro skylights. The bus bays and pedestrian crossings follow [IGN orthophotos](https://geoservices.ign.fr/bdortho) and the [Ilévia interchange map](https://media.ilevia.fr/prod-cms/map/document/file/POLE-PortePostes.pdf). The two roads from the square converge before crossing the A25, its entrance ramp and the railway.

South of the railway, [Lillenium](https://rousseaddict.github.io/Lille/#lillenium) follows the footprints of the mall and its outer screen. The roof garden, branching translucent canopy, white bands and diagonal screen interpret the aerial view and [Archibuild’s account of the envelope](https://archibuild.fr/projets/centre-commercial-lillenium-lille/). Window spacing, structural details and bridge grades are estimates.

### Rue des Postes from Porte des Postes to Sébastopol

[Preview the fifteen views](Lille-Rue-des-Postes.jpg). Start at the métro on Place Barthélemy-Dorez (`#postesdorez`) or see the full junction (`#facadesdorez`). Follow the street north past Cour Mignot (`#mignot`), [Saint-Benoît-Labre](https://commons.wikimedia.org/wiki/Category:%C3%89glise_Saint-Beno%C3%AEt-Labre_(Lille)) (`#labre`, `#colmar`) and the stepped gable of number 191 (`#postes191`). Explore Cité des Postes and Villa Camille (`#citepostes`, `#camille`), then the planted roundabout and its twisted steel sculpture (`#solidarite`, `#serpent`). Continue past Rue Stappaert, number 114, Soleil-Levant and Rue Henri-Kolb (`#stappaert`, `#postes114`, `#soleillevant`, `#posteskolb`) towards Sébastopol (`#postesseb`).

The two stretches of Rue des Postes follow all 25 mapped sections, with separate entrances to Place de la Solidarité. The [building footprints](src/postesPlots.js) cover 737 lots in addition to the [church](src/labre.js). Nineteen buildings span covered lanes. The [pedestrian test](tests/postes.js) checks their openings against the mapped routes at 1.7 metres above the street. The street survey includes the first blocks of adjoining streets, with wider coverage around the two roundabouts.

[Street photographs](https://fr.wikipedia.org/wiki/Rue_des_Postes_(Lille)), [views of the sculpture](https://www.goodmorninglille.org/blog/rond-point-serpent-lille) and the [city magazine](https://irp.cdn-website.com/5ddc5736/files/uploaded/mise-en-page-LILLE-MAG-164.pdf#page=17) informed the individual landmarks. The model reconstructs roofs, arch widths, shopfronts and residential bays where the mapping and photographs leave gaps.

## Faubourg de Béthune and the CHU

[Follow Rue du Faubourg de Béthune](Lille-Faubourg-Bethune.jpg) at `#faubourgbethune` towards `#pontbethune`. The [Oscar Lambret footbridge](src/lambret.js) at `#passerellea25` has its own deck alongside the road bridge. The A25, ramps, railway and métro use [IGN BD TOPO centre lines](src/chuAxes.js) with modelled longitudinal profiles. The crossing heights and supports are estimates. [The crossing checks](tests/chu.js) sample the model at half-metre intervals.

From `#viaducchu` above the Lille-CHR railway, follow [Line 1](src/chuMetro.js) towards the glazed gables at `#oscarlambret` and the scalloped canopy at `#eurasante`. The [CHU access information](https://www.chu-lille.fr/administration-generale/) and [Centre Oscar Lambret directions](https://www.centreoscarlambret.fr/acces-et-transports) identify the campus approaches.

[Explore the hospital campus](Lille-CHU.jpg) from `#chu`, `#huriez`, `#rogersalengro`, `#jeanneflandre` and `#calmette`. The [162 building records](src/chuPlots.js) cover the campus and adjacent streets. They retain footprint rings and internal courts. The [ward model](src/hospital.js) separates the upper floors of the southern blocks from the shared bases. The façades, roof plant, signs, parking and gardens are interpretations.

[See the surrounding streets](Lille-CHU-Quartier.jpg) at `#entreehuriez`, `#coeurpoumon`, `#parvisjeanne`, `#vincisud`, `#cavaignac` and `#courier`. The [façade grid](src/frontage.js) aligns the relief with the window glass on both exterior and courtyard walls. The neighbouring streets use the same system on 15,483 additional wall segments. These include side and party walls. Window spacing, materials and entrance positions are estimates. Mobile tiles carry the close-up details separately from the main walls.

## Saint-Sauveur, the old port and the Citadelle

[See the former freight yard and park](Lille-Saint-So-Parc.jpg) from `#frichestso`. The [city park plan](https://www.lille.fr/Nos-equipements/Parc-Saint-Sauveur) informed the three entrances, planting, play area and cycle circuit at `#parcstso` and `#jeuxstso`. The rail remnants, planting, paths, terrain and furnishings are interpretations. The western sidings remain open.

From `#guerin`, turn towards the four curved roof sections of the [Triplex sports hall](https://www.lille.fr/Actualites/Triplex-complexe-sportif-a-Saint-Sauveur) at `#triplex`. The [buildings](src/stSoArchitecture.js) include the neighbouring workshop, the vaulted end of Bazaar St-So (`#bazaar`) and the courtyard block at `#blanqui`. The [line 2 viaduct](src/stSoMetro.js) follows the IGN rail alignment from the ramp by Rue Auguste Blanqui, over `#cambrai` and through `#valenciennes` to the earlier Porte de Douai model. Its elevations and pier locations are estimates. The adjacent streets use 2,105 additional wall segments around Saint-Sauveur and Porte de Valenciennes.

[Preview the station and Quai du Wault](Lille-Saint-Sauveur.jpg). Open `#stso` for the three arched windows overlooking Boulevard Jean-Baptiste Lebas. Continue to the café terrace under the canopy (`#bistrot`) and the roof lights over the exhibition halls (`#cours`). The yard includes a representative arrangement of outdoor furniture, planting beds and marquees.

Use `#wault` to look along the basin, `#bassin` for the waterfront from above and `#minimes` for the Couvent des Minimes. Move the camera to see the buildings reflected in the water. Nearby water uses a half-resolution mirror camera. The renderer reuses a texture unit from the station district for this pass and switches back when the camera leaves the area.

[Preview the Esplanade and Citadelle](Lille-Citadelle.jpg). Follow `#facade` and `#deule` along the tree-lined canal and the moored barges. Visit the covered Pont Napoléon (`#napoleon`) or look across the Champ de Mars (`#champ`). Continue to the Porte Royale (`#porteroyale`), the central square (`#parade`) and the star-shaped perimeter (`#citadelle`). The model emphasizes the historic exterior. The walls, landscaping, gate relief and interior courtyards are artistic reconstructions. The [waterfront and courtyard data](src/waterBlocks.js) adds 408 façade sections on 186 footprints.

[See the four Citadelle views](Lille-Place-d-Armes.jpg). Cross the Porte Royale and look back through the courtyard arcade at `#arcades`. The [courtyard models](src/citadelleBuildings.js) replace 24 more automatic building volumes with oriented wings, dormers, arcades and the chapel at `#chapelle`. The reconstructions show the exteriors only.

## Street survey, Rue du Palais-de-Justice and the museum

[Browse the 132 named routes and courtyards](Lille-Vieux-Lille-132.jpg) or [compare the landmark views](Lille-Palais-Justice.jpg). The index uses the road dataset’s names, including separately named sections of the same passage.

| Area | Views | Details |
| --- | --- | --- |
| Palais de Justice | [Street](https://rousseaddict.github.io/Lille/#ruepalais) · [Court](https://rousseaddict.github.io/Lille/#courjustice) · [Roof](https://rousseaddict.github.io/Lille/#toitpalais) | Slab tower, walls of the lower court, stair tower and roof lantern |
| Place du Concert | [Lloyd Continental](https://rousseaddict.github.io/Lille/#lloyd) · [Conservatoire](https://rousseaddict.github.io/Lille/#conservatoire) | Brick offices with a curved glass entrance, hall roof and vaulted teaching wing |
| Northern streets | [Rue du Nord](https://rousseaddict.github.io/Lille/#ruedunord) · [Saint-Ruth](https://rousseaddict.github.io/Lille/#casernerue) · [Courts](https://rousseaddict.github.io/Lille/#saintruth) · [Rue de Gand](https://rousseaddict.github.io/Lille/#gandnord) | Street returns, garage doors, wings around the planted courts and marked parking bays |
| Porte d’Ypres | [Avenue Adolphe-Max](https://rousseaddict.github.io/Lille/#adolphemax) · [Stadium](https://rousseaddict.github.io/Lille/#stademax) | Restored road connection, pavements, apartment courts and the football pitch |
| Old town | [Le Cerisier](https://rousseaddict.github.io/Lille/#cerisier) · [Rue des Archives](https://rousseaddict.github.io/Lille/#archives) · [Beau Bouquet](https://rousseaddict.github.io/Lille/#beaubouquet) · [Cour de Pologne](https://rousseaddict.github.io/Lille/#pologne) | Setback terraces, a paved square, recreation ground and inner yards |
| Beaux-Arts | [Rue de Valmy](https://rousseaddict.github.io/Lille/#valmy) · [Gauthier-de-Châtillon](https://rousseaddict.github.io/Lille/#chatillon) · [Baptiste-Monnoyer](https://rousseaddict.github.io/Lille/#monnoyer) · [Mirror wing](https://rousseaddict.github.io/Lille/#lame) · [Courtyard](https://rousseaddict.github.io/Lille/#reflets) | Brick and stone bays, mansards, exhibition skylight and the narrow glass building facing the rear gallery |

[IGN footprints](https://geoservices.ign.fr/bdtopo) give the outlines of 369 individually fitted plots. A further 3,973 building records carry two bits per edge to distinguish existing elevations, party walls, courtyard returns and street fronts. Close views add projecting trim, sills, door frames and railings. The central 3,072-pixel aerial image shares a 4,096-pixel texture with northern, western and museum insets.

Run `npm run audit:facades` to check both sides of 406 old-town sections, 57 museum-area sections, 145 sections around Rue des Postes, 50 sections around the port bridge and 408 sections in Bois-Blancs and Canteleu at 2.2, 6.4 and 10.3 metres. Samples are at most 2.5 metres apart. Each checks three directions for the nearest surface within 42 metres. Set `LILLE_FACADE_CSV` to a filename for coordinates of any remaining fallback walls. The test checks material use and coverage. A passing result does not certify the historical accuracy of every opening or the arrangement of a private courtyard.

References include the [regional inventory of the court](https://inventaire.hautsdefrance.fr/dossier/IA59005537), [Pierre-Louis Carlier’s photographs of Lloyd Continental](https://www.pierrelouiscarlier.fr/commercial/lloyd-continental/p-276.html), [Coldefy’s plans and elevations](https://coldefy.fr/fr/projet/peuple-belge/), the [city’s stadium record](https://www.lille.fr/Nos-equipements/Stade-Adolphe-Max), the [study of the museum extension](https://hicsa.pantheonsorbonne.fr/sites/default/files/2023-09/livre_marantz_2020_01.pdf#page=154) and the [reflection across the courtyard](https://commons.wikimedia.org/wiki/File:Reflet_du_Palais_des_Beaux-Arts_de_Lille_dans_le_batiment-lame.jpg). The mirror effect uses an approximate projection of the opposite elevations.

## Exploring the wider Vieux-Lille district

[Along Avenue du Peuple-Belge](Lille-Peuple-Belge.jpg), try `#peuple`, `#justice`, `#sucres` and `#pontneuf`. See the corner of the Maison de Gilles de la Boë (`#gilles`) and Place du Concert (`#concert`).

[The northern streets and churches](Lille-Vieux-Lille-Nord.jpg) include Saint-André (`#standre`), Sainte-Catherine (`#catherine`), the birthplace of Charles de Gaulle on Rue Princesse (`#princesse`), Rue Saint-André (`#ruesaintandre`), Rue Voltaire (`#voltaire`) and Porte de Gand (`#portegand`).

[Browse the side streets](Lille-Vieux-Lille-Rues.jpg) from `#basse`, `#rousseau`, `#doudin`, `#royalenord` and `#tours`. Press **M** for a plan view, then **L** for street names.

The [district generator](scripts/oldTown.mjs) finds exposed edges in the IGN footprints and checks nearby buildings to avoid putting windows inside shared walls. It now produces 13,181 façade sections on 9,311 distinct building footprints across the historic centre, parks, station district and southern districts. Of these, 2,599 sections on 1,847 footprints belong to the historic centre and theatre group. Some buildings have frontages in more than one group. [See four crossings from above](Lille-Crossings.jpg). The [road model](src/crossings.js) uses the same centre lines as the street overlay. Its [working area](src/oldStreets.js) contains 406 mapped sections and 193 junctions with three or more approaches. This boundary is an approximation. Individual shopfronts, window patterns, roof details, road widths, crossings and plantings are reconstructed. Some rear façades, inner yards and peripheral streets retain the simpler city model.

### Rue des Bateliers and the new courthouse

[View the Bateliers district](Lille-Bateliers.jpg). Open [the new courthouse](https://rousseaddict.github.io/Lille/#tribunal) for the view from Boulevard Robert Schuman. Use `#parvisjustice` for the entrance and `#toitjustice` for the three light wells. The original `#justice` view still shows the older courthouse on Avenue du Peuple-Belge.

The [courthouse model](src/tribunal.js) uses IGN footprint 21052732. The raised office floors, six glass façades and triangular core follow the [APIJ project photographs](https://apij.justice.fr/nos-projets/les-operations-judiciaires/palais-de-justice-de-lille) and [WSP structural description](https://www.wsp.com/fr-fr/projets/nouveau-palais-de-justice-lille). The heights, glazing colours, roof equipment and entrance details are estimates.

Follow `#bateliers` past the [Jardin Gandhi](https://www.lille.fr/Actualites/Gandhi-apres-la-rue-le-jardin) (`#gandhi`) or look west towards `#ramadier`. The paths, planting and play area are interpretations of the landscaping. Compare `#schuman` and `#coubertin` to see both carriageways and the junction with Rue du Général de Gaulle. The importer retains 20 unnamed IGN road sections under their connecting street names. The lane widths, road markings and signals are approximate.

## Port de Lille and the Deûle

[Explore the river terminal](Lille-Port.jpg) from `#port`. Descend to the crane and barge at `#portique`, or follow the basin from `#darse`. The views at `#quaiport` and `#portfluvial` look towards the loading gallery across the water and from 10ᵉ Rue. Use `#dunkerque` for the bridge on Avenue de Dunkerque.

[The port model](src/riverPort.js) follows five clipped water polygons and 24 rail alignments. The quays, gantries, elevated industrial galleries, piles of containers, trucks and moored barges interpret aerial imagery and port photographs. The raised structures preserve access beneath their decks. The near-water view uses a reduced-resolution reflection.

Look along [10ᵉ Rue under the bridge](https://rousseaddict.github.io/Lille/#quaidunkerque) or follow [the Bois-Blancs ramp](https://rousseaddict.github.io/Lille/#rampebois) onto Avenue de Dunkerque. The [bridge model](src/dunkerque.js) uses a graded deck on each water crossing, including [Canteleu](https://rousseaddict.github.io/Lille/#pontcanteleu). The port warehouses, quay offices and buildings near Dorez use [27 additional IGN footprints](src/quayPlots.js). Roof lights, loading bays, balconies and entrances are interpreted details. The [geometry checks](tests/dunkerque.js) sample the decks across their width, the roundabout and the stacked roads at the interchange.

## Bois-Blancs, Canteleu and EuraTechnologies

[Preview the twenty views](Lille-Bois-Blancs.jpg) or [start above Bois-Blancs](https://rousseaddict.github.io/Lille/#boisblancs). From the port bridge, follow Avenue de Dunkerque (`#dunkerquebois`) past [Bois Blancs métro](https://fr.wikipedia.org/wiki/Bois_Blancs_%28m%C3%A9tro_de_Lille%29) (`#metrobois`), over Pont de Canteleu (`#pontcanteleu`) to the second station (`#canteleu`) and towards Lomme (`#dunkerquelomme`). Take Avenue de Bretagne (`#bretagne`) to [EuraTechnologies](https://rousseaddict.github.io/Lille/#euratech).

The [mill model](src/euraTechnologies.js) draws on [the regional heritage record](https://vpah-hauts-de-france.fr/ressources/euratechnologies/), [Soreli’s redevelopment photographs](https://www.soreli.fr/operation/euratechnologies) and [the city’s plans for the Haute-Deûle](https://www.lille.fr/Vivre-a-Lille/Les-travaux-a-Lille/Les-projets-urbains/Rives-de-la-haute-Deule). View the garden façade (`#leblan`), the paired towers (`#tourleblan`), the entrance square (`#saintignon`), the glazed atrium roof (`#lafont`) and the water garden (`#jardindeau`).

Cross Pont à Fourchon (`#fourchon`) for the [district town hall](https://www.pss-archi.eu/immeubles/FR-59350-60602.html) (`#mairiebois`) and Quai de l’Ouest (`#quaiouest`). Visit Rue des Bois-Blancs (`#ruebois`), [Saint-Charles](https://commons.wikimedia.org/wiki/Category:%C3%89glise_Saint-Charles_(Lille)) (`#saintcharles`), the marina (`#garedeau`) and [the former Marx-Dormoy pool](https://www.lille.fr/Nos-equipements/Piscine-olympique-Marx-Dormoy-fermee) (`#marxdormoy`).

The [district streets](src/boisBlancsMap.js) follow 24.48 km of IGN centrelines, including 31 connected sections of Avenue de Dunkerque. The [1,430 plots](src/boisPlots.js) supplement eleven footprints replaced by landmark models. Eleven buildings have through passages tested at pedestrian height. Heights, shopfronts, materials, planting and street furniture are partly inferred. The marina shows an illustrative arrangement of moored boats.

## Fives

[Explore Fives](Lille-Fives.jpg) from `#fives`. Follow the line of Rue du Prieuré (`#prieure`) to Notre-Dame de Fives (`#notredamefives`). Compare the views of the district town hall (`#mairiefives`) and Place Pierre Degeyter (`#placefives`). Visit Place Madeleine Caulier (`#caulier`), Rue Pierre Legrand (`#legrand`), Rue de Lannoy (`#lannoy`) and Rue du Long Pot (`#longpot`).

[The former factory](Lille-Fives-Cail.jpg) has four views. Start at `#fivescail` for the lycée hôtelier and the roofs, then use `#passagecail`, `#verriere` and `#chaud` to see the open ironwork, glazed roof and storefronts. The [district models](src/fives.js) include a reconstructed section of the Passage de l’Internationale. Its alignment follows the visible hall. Construction phases, market stalls and street furniture represent an illustrative scene.

## Around the Nouveau Siècle and beyond the southern gates

- [Rue de Pas and the Nouveau Siècle](Lille-Nouveau-Siecle.jpg) follow the shopping streets from Rue Nationale to Rue des Poissonceaux. Use `#pas`, `#mendes`, `#ruesiecle` or `#comptes`.
- [Rue des Stations and the port entrance](Lille-Stations-Vaillant.jpg) include the [Arbonnoise residence](https://www.pss-archi.eu/immeubles/FR-59350-856.html) and [Art Deco corner](https://www.pss-archi.eu/immeubles/FR-59350-75570.html). Try `#ruestations`, `#vaillant`, `#deco` and `#accesport`.
- [Porte des Postes to the Moselle](Lille-Metz.jpg) follows the divided boulevard, its planted squares and the residential blocks behind them. Use `#postesmetz`, `#metz`, `#concorde` and `#accesport`. The IGN survey records one phase of [Concorde redevelopment](https://www.lille.fr/faubourg-de-bethune/Actualites/Les-chantiers-poussent-a-Concorde). Follow-up work includes checking demolished blocks and new public gardens against later imagery.
- [From Porte des Postes along Boulevard de Strasbourg](Lille-Strasbourg.jpg), look for the [Cité Marianne](https://www.gualini.eu/fr/progetti/nouvelle-cite-administrative-de-letat-de-lille) office wings, sunshades, linking galleries and gardens opposite [Saint-Antoine](https://www.ca-rra.fr/fr/project/ehpad-iter-vitae-ilot-saint-antoine). Try `#straspostes`, `#marianne`, `#padoue` and `#strasvue`.
- [Behind Porte de Douai](Lille-Deliot.jpg) explore [the former Le Blan mill campus](https://iaelille.fr/decouvrir-notre-ecole/nos-campus/campus-moulins/) with `#droit` or `#deliot`. See [Zigzag’s Novalille scheme](https://www.zigzag-architecture.com/works/novalille-bureaux-commerces-et-252-logements/) from `#alain` and `#novalille`. The campus gallery, balcony spacing and courtyard planting are reconstructions.
- [From the port to the Citadelle](Lille-Haute-Deule.jpg) use `#jouhaux`, `#bras`, `#ory`, `#soubise` and `#hautedeule`. The new water polygons share the port outline at the cut and follow the two branches past the park to the Esplanade and the République footbridge. Deck profiles, boats and towpath details are illustrative.

## Nine places to explore

[Compare the nine views](Lille-sites.jpg) or open the interactive scene at each location. The rows below follow the same order as the preview. The original reports retain the camera position and pin.

| Report | Open in Lille 3D | What to look for |
| --- | --- | --- |
| [#1](https://github.com/RousseAddict/Lille/issues/1) | [Collège Carnot](https://rousseaddict.github.io/Lille/#collegecarnot) | The sports court and running lanes face the boulevard. Across the school, paths cross [Jardin Line Renaud](https://rousseaddict.github.io/Lille/#linerenaud). |
| [#2](https://github.com/RousseAddict/Lille/issues/2) | [Hospice Comtesse](https://rousseaddict.github.io/Lille/#courscomtesse) | The bell tower and slate roofs frame two courtyards. |
| [#3](https://github.com/RousseAddict/Lille/issues/3) | [Square Morisson](https://rousseaddict.github.io/Lille/#fosses) | The frontage turns from Rue des Fossés towards Rue Pierre Dupont. |
| [#4](https://github.com/RousseAddict/Lille/issues/4) | [Rue d’Amiens](https://rousseaddict.github.io/Lille/#amiens) | The street runs alongside Le 31 from Rue de Béthune to Rue du Molinel. |
| [#5](https://github.com/RousseAddict/Lille/issues/5) | [Place Richebé](https://rousseaddict.github.io/Lille/#richebe) | Brick, balconies and a shopfront wrap the corner on Rue du Molinel. |
| [#6](https://github.com/RousseAddict/Lille/issues/6) | [Hôtel des Postes](https://rousseaddict.github.io/Lille/#hotelpostes) | A copper dome crowns the rotunda at the corner of Rue Inkermann. |
| [#7](https://github.com/RousseAddict/Lille/issues/7) | [Lycée Fénelon](https://rousseaddict.github.io/Lille/#fenelon) | Dormers and red brick piers surround the school courtyard. |
| [#8](https://github.com/RousseAddict/Lille/issues/8) | [Ekla](https://rousseaddict.github.io/Lille/#ekla) | The office block and housing face the elevated road over Rue de la Chaude Rivière and the tracks. |
| [#9](https://github.com/RousseAddict/Lille/issues/9) | [Halles Centrales](https://rousseaddict.github.io/Lille/#hallescentrales) | The car park faces the supermarket beneath four lantern roofs and a raised central nave. |

## From Rue Louis Niquet to Rue des Stations

[Compare the nine views](Lille-residences.jpg) or open each one in the scene. The two views of Maison Saint-Jean show opposite sides of the same residence.

| Report | Open in Lille 3D | What to look for |
| --- | --- | --- |
| [#10](https://github.com/RousseAddict/Lille/issues/10) | [Béthanie](https://rousseaddict.github.io/Lille/#bethanie) | Stone arches and a brick corner bay turn onto Rue Louis Niquet. |
| [#11](https://github.com/RousseAddict/Lille/issues/11) | [Les Arcuriales](https://rousseaddict.github.io/Lille/#arcuriales) | The curved glass façade overlooks the tracks and the footbridge. The forecourt stairs face the other way. |
| [#12](https://github.com/RousseAddict/Lille/issues/12) | [Rue de Thumesnil](https://rousseaddict.github.io/Lille/#courmont) | Dormers and projecting bays follow the corner of Rue Courmont. |
| [#13](https://github.com/RousseAddict/Lille/issues/13) | [Rue Ernest Deconynck](https://rousseaddict.github.io/Lille/#deconynck) | A zinc roof with recessed balconies spans the front of Au Cœur des Arts. |
| [#14](https://github.com/RousseAddict/Lille/issues/14) | [L’Aiglon](https://rousseaddict.github.io/Lille/#aiglon) | The balconies follow a recessed corner on Rue du Faubourg Notre-Dame. |
| [#15](https://github.com/RousseAddict/Lille/issues/15) | [Édilys](https://rousseaddict.github.io/Lille/#edilys) | Two wings flank a planted courtyard between Rue Meurein and Rue des Stations. |
| [#16](https://github.com/RousseAddict/Lille/issues/16) | [Jardin Saint-Jean](https://rousseaddict.github.io/Lille/#stjean) | Turquoise panels and blue frames run along the garden elevation at 73 Rue des Stations. |
| [#17](https://github.com/RousseAddict/Lille/issues/17) | [Rue Catel Béghin](https://rousseaddict.github.io/Lille/#catel) | Stair towers divide the balconies into groups along the setback from the street. |
| [#18](https://github.com/RousseAddict/Lille/issues/18) | [Cour Saint-Jean](https://rousseaddict.github.io/Lille/#courjean) | White ribs span the glass canopy over the entrance to the same building as #16. |

The building outlines use IGN footprints. Photographs of [Béthanie](https://www.pss-archi.eu/immeubles/FR-59350-74398.html), [Les Arcuriales](https://www.suddepartementnord.org/wp-content/uploads/2019/12/Pour-acc%C3%A9der-au-local-syndical-de-SUD.pdf), [Au Cœur des Arts](https://www.pss-archi.eu/immeubles/FR-59350-4277.html), [Édilys](https://www.afeji.org/wp-content/uploads/2020/12/PLAQUETTE-RESIDENCE-EDILYS.pdf) and [Maison Saint-Jean](https://www.jesuites.com/lille-stations-communaute-notre-dame-maison-saint-jean/) informed the façade designs. Window spacing, roof details, balcony finishes and courtyard planting are estimates.

## Street and building checks

[Compare four junctions](Lille-Carrefours.jpg) at Nationale and Liberté, Solférino and Vauban, Carnot and Rue des Arts, and Montebello. The [road joins](src/junctions.js) extend the road surface through adjacent kerbs and check the crossings before placing stripes. The pedestrian lane at `#ruedebris` passes beneath a vaulted upper storey.

Run `node tests/meshes.js` for the geometry, road, streaming and thumbnail checks. To export a semicolon-separated table of the tested segments, use `LILLE_AUDIT_CSV=voirie.csv node tests/meshes.js`. Coordinates are in decimal degrees. Each segment is checked along five parallel lines at intervals of up to one metre. The export includes a separate centre-line check for generated roofs and trees. A roof above a road can indicate a covered passage, a narrow courtyard entrance or a misplaced building. It warrants visual inspection. The checks cannot rule out every conflict with façades, signs, furniture, bridges or tunnels.

Run `node scripts/size.mjs` after building to count the triangles in the terrain, architecture and streamed city tiles, and report file sizes. The base triangle count includes geometry outside the current view. It excludes the local relief generated as the camera moves.

## Model and limitations

The scene uses metres east, up and south of 50.63715° N, 3.0635° E. The building survey covers 129 squares of 512 m per side, about 33.82 km². Its widest section runs 8.704 km from the western port to the eastern edge of Fives and into Hellemmes. The grid includes areas outside the inner city and does not follow the municipal boundary. The 12.288 km aerial backdrop extends the horizon. The city uses a level base with local height differences for the streets, curbs and squares. The detailed model covers the centre of Lille and nearby districts. The outer areas of the municipality appear as aerial imagery. Detail varies between individually modelled landmarks, reconstructed frontages and procedural buildings. The more distant areas are best viewed from rooftop height or above.

The data preparation step deduplicates 76,553 IGN records. It simplifies and triangulates footprint rings, preserves courtyards, and encodes heights and roof estimates. It excludes tiny or degenerate polygons and replaces selected sites with custom geometry, leaving 70,025 automatically generated buildings. A worker turns the compact data into batches of meshes for Three.js. Roof pitch and materials are estimates based on building dimensions, elevation fields and aerial colours. Tree placements are sampled from the imagery. The landmark models, façade textures, people and architectural details are interpretive. The stations are exterior reconstructions. Roof profiles, façade modules, signs, trains, track layouts and the heights of the roads and plazas are approximations. The scene has no navigable interiors or live train data. Lighting presets are artistic treatments. The aerial photographs contain some fixed shadows.

The [additional streets](src/perimeterStreets.js) use 3,286 polylines under 981 names. The wider street-name layer includes 2,380 labels. The [streamed city](src/worker.js) uses tile-relative decimetres. [Local street detail](src/streetRelief.js) adds sills, cornices, dormers, storefronts and industrial doors in 80 m cells near the camera. The [roadside sampler](scripts/roadside.mjs) checks building footprints and road widths before adding kerbside objects. It also screens the sampled tree positions against the generated road network.

The renderer uses multisampling, directional shadow maps, screen-space ambient occlusion, atmospheric haze and a depth-dependent focus pass. The stations have an additional aerial texture covering 1,024 metres at three pixels per metre. The renderer captures a top-down depth map of the district once at startup. The window shader traces reflected rays against this field and approximates the colours of the skyline and nearby buildings. The camera renders on demand while idle, and mobile displays use smaller shadow maps and aerial textures.

## Sources

- The [City of Lille](https://www.lille.fr/Actualites/Un-parc-d-un-hectare-dans-le-Vieux-Lille) describes the new garden behind Collège Carnot. The courtyard roofs follow the [aerial view of Hospice Comtesse](https://www.zupimages.net/up/17/45/2msf.png).
- The [Hôtel des Postes photograph](https://www.batiactu.com/images/auto/1200-900-m/20130606_154237_hoteldespostesdelille.jpg) informed the shape of the dome and rotunda. The [city photograph of the Halles car park](https://www.lille.fr/var/www/storage/images/mediatheque/mairie-de-lille/n1/vivre-a-lille/me-deplacer/en-voiture2/parking-halle-solferino/89929-1-fre-FR/Parking-Halle-Solferino.jpg) shows the iron arches and lantern roofs above [Match](https://www.supermarchesmatch.fr/fr/details-magasin/0523/lille-halles-solferino).
- [Icade](https://www.icade.fr/projets/operations-mixtes/ekla) and [Cicanord](https://www.cicanord.fr/wp-content/uploads/2024/04/N070-EKLA.pdf) describe Ekla’s offices, winter gardens and residential wings. Street names and local features were cross-checked against [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The bridge profile, planting, parking spaces and façade details are estimates.

- [De Alzua’s Swam project](https://www.dealzua.com/projet/swam-146-2.html) and [Nelissen’s façade photographs](https://www.nelissen.be/fr-fr/inspiration/projets/swam) informed the brick screens, hotel and offices.
- The City of Lille describes the [Palais Rameau](https://www.lille.fr/Lille-Centre/Decouvrir-le-quartier/Culture-loisirs-et-patrimoine/Palais-Rameau), [Foch and Dutilleul gardens](https://www.lille.fr/Lille-Centre/Decouvrir-le-quartier/Nature/Squares-Foch-et-Dutilleul) and [neighbourhood parks](https://www.lille.fr/Nos-equipements/%28offset%29/430). [Lille Tourism](https://www.lilletourism.com/organiser/hebergements/alliance-couvent-des-minimes-lille-fr-4431804/) and the [Couvent des Minimes](https://alliance-couventdesminimes.fr/fr/page/restaurant-vieux-lille.13640.html) document the hotel.
- [Rue de la Bassée photographs](https://art-nouveau-lille.blogspot.com/2011/05/lille-centre-rue-de-la-bassee.html), the [metropolitan heritage inventory](https://www.lillemetropole.fr/sites/plu/files/2018-10/IPAP.pdf#page=162), [Carrefour Lille Moselle](https://www.carrefour.fr/magasin/market-lille-moselle) and the national address database inform the western and central streets. Reference photographs are not distributed with the site.
- [Ports de Lille](https://portsdelille.com/activites-economiques-responsables/default-8/) and [the Connected River visit](https://www.hamburg-logistik.net/blog/urbane-logistik-transport-mobilitaet/connected-river-design-thinking-in-lille/) informed the port scenes. Run `node scripts/port.mjs` to refresh water and railway lines from IGN.
- Municipal references for Fives include [Notre-Dame de Fives](https://www.lille.fr/Nos-equipements/Eglise-Notre-Dame-de-Fives), [the local town hall](https://www.lille.fr/Fives/Mairie-de-quartier-de-Fives), [the Fives Cail site](https://www.lille.fr/Nos-equipements/Fives-Cail) and [aerial views of the works](https://www.lille.fr/Actualites/Fives-Cail-les-travaux). Additional visual references include [the glazed passage](https://www.lagazettefrance.fr/index.php/article/tast-in-fives-la-cuisine-comme-source-de-renovation-urbaine) and [the industrial hall structure](https://www.vozer.fr/2024/07/01/tout-ce-qu-il-y-a-a-savoir-sur-l-avenir-de-l-ecoquartier-fives-cail/).

- The [Ville de Lille heritage guide, page 3](https://vpah-hauts-de-france.fr/wp-content/uploads/2019/04/plaquette-vah-citadelle.pdf#page=3) and [Fondation du Patrimoine restoration project](https://www.fondation-patrimoine.org/les-projets/restauration-de-la-citadelle-de-lille/88141) informed the Citadelle buildings.
- Architectural references include [the Opéra façade](https://www.mavielilloise.fr/actualites/i/96539834/opera-de-lille-programmation-visite-billetterie), [Hôtel Carlton](https://www.goodmorninglille.org/blog/hotel-carlton-lille-creation), [the corner of Boulevard Carnot and Rue de la Clef](https://art-nouveau-lille.blogspot.com/2011/04/lille-centre-place-du-theatre-et.html) and [the city's boulevard improvements](https://www.lille.fr/Actualites/Requalification-du-boulevard-Carnot).
- Southern references include [historic architecture along Boulevard Jean-Baptiste Lebas](https://art-nouveau-lille.blogspot.com/2011/06/lille-centre-boulevard-jean-baptiste.html), [Musée d’histoire naturelle](https://mhn.lille.fr/2020-le-musee-sagrandit), [Maison Folie Wazemmes](https://bonjourlille.com/item/maison-folie-wazemmes/) and [Porte de Douai](https://www.metropolys.com/news/lille-la-station-de-metro-porte-de-douai-rouvre-mi-aout-10340).

- [Lille3000 site plan and photographs](https://lille3000.com/wp-content/uploads/2024/02/lille3000-appel-a-projets-week-ends-college-saint-sauveur-20240201.pdf#page=5), [Bistrot de St So](https://garesaintsauveur.lille3000.com/le-bistrot-de-st-so), [Quai du Wault waterfront](https://p.monumentum.fr/galerie/maxi/00839/839854-.jpg) and [Couvent des Minimes](https://alliance-couventdesminimes.fr/fr/page/acces-contact-hotel-charme-lille-centre.13633.html).
- [Pont Napoléon](https://nord-decouverte.fr/le-pont-napoleon-la-citadelle-lille/), [Ville de Lille historic circuit](https://parcdelacitadelle.lille.fr/parcours/fortifications-vauban) and [Porte Royale façade](https://p.monumentum.fr/galerie/maxi/00088/88049-francais-porte-royale-de-la-citadelle-de-lillenord-departement-francais.jpg).
- [Hauts-de-France heritage inventory on the Palais de Justice](https://inventaire.hautsdefrance.fr/dossier/IA59005537), [Halle aux Sucres](https://www.pss-archi.eu/immeubles/FR-59350-5226.html), [square on Avenue du Peuple-Belge](https://www.lille.fr/Nos-equipements/Square-de-l-avenue-du-Peuple-Belge) and [Maison de Gilles de la Boë](https://monumentum.fr/monument-historique/pa00107671/lille-maison-de-gilles-de-la-boe-dite-aussi-du-bon-bouillon).
- Visual references for [Sainte-Catherine](https://www.seevisit.fr/france/hauts-de-france/lille/eglise-sainte-catherine), [Saint-André](https://openchurches.eu/fr-eu/edifices/lille-andre-eof), [Porte de Gand](https://www.waymarking.com/waymarks/wm153Q9_Porte_de_Gand_Lille_France) and [Rue Princesse](https://www.goodmorninglille.org/blog/maison-charles-de-gaulle).
- [City of Lille on the Halles de Wazemmes](https://www.lille.fr/Vivre-a-Lille/Les-marches2/Halles-de-Wazemmes) and [the outdoor market](https://www.lille.fr/Wazemmes/Decouvrir-le-quartier/Marche-de-Wazemmes) informed the market-day reconstruction. Visual references include [Saint-Pierre-Saint-Paul](https://uploads.lebonbon.fr/source/2021/december/2026506/lille-eglise-saint-pierre-saint-paul-gospel_1_2000.jpg), [Lycée Montebello](https://www.pasch-net.de/resources/files/jpg1096/04_lille_lycee_international_montebello-formatkey-jpg-w1760r.jpg) and [the skylights at Porte des Postes](https://media-cdn.sygictraveldata.com/media/800x600/612664395a40232133447d33247d383334303533353439).
- The [street-name layer](src/streetNames.js) uses [compiled IGN road segments](src/streetAxes.js). Run `node scripts/streets.mjs` with network access to regenerate them. The source names include abbreviations and inconsistent accents. Some nearby lanes are unnamed. Labels are filtered by available space and an approximate line-of-sight check.

- The [CIC Nord Ouest profile](https://www.cic.fr/fr/groupe-cic/qui-sommes-nous/banques-regionales/cic-nord-ouest.html), [bank building record](https://www.pss-archi.eu/immeubles/FR-59350-2071.html) and [entrance photograph](https://cloudfront-eu-central-1.images.arcpublishing.com/infopro/RPK2S6ANVVNRVNFHN47KG2T5ZY.jpg) informed the station approach.
- Western references include the [29 Rue Bonte-Pollet building record](https://www.pss-archi.eu/immeubles/FR-59350-76352.html), [photograph of the chamfered corner](https://3.bp.blogspot.com/-lQZ2qeZJlVY/TdEnd12A1tI/AAAAAAAAArE/HUBp4sml3hA/s1600/rue%2Bbonte%2Bpollet%2B1%2Bgillon.jpg) and [Rue d’Isly façades](https://storage.canalblog.com/65/88/419783/58512278.jpg).
- The station approach draws on [Rue Faidherbe](https://bocir-medias-prod.s3.fr-par.scw.cloud/medias/fXRZGVmtA7/image/Rue_Faidherbe__Lille__20181744261070481.jpg), [Place de la Gare](https://www.storee-retail.com/wp-content/uploads/STOREE-RETAIL-PLACE-DE-LA-GARE-LILLE.jpg), [Saint-Maurice from above](https://custom-images.strikinglycdn.com/res/hrscywv4p/image/upload/c_limit%2Cfl_lossy%2Ch_9000%2Cw_1200%2Cf_auto%2Cq_auto/1242356/741900_844712.jpeg), [the Tripostal](https://auboutdemesreves-lille3000.com/wp-content/uploads/2023/09/tripostal.jpeg), [Euralille’s corner entrance](https://images.trvl-media.com/lodging/2000000/1120000/1114000/1113912/26c0e9ad.jpg?impolicy=resizecrop&ra=fill&rh=575&rw=575) and [the Euraflandres project](https://www.lillemetropole.fr/euraflandres).
- The western models use [Boulevard de la Liberté](https://www.bnppre.fr/sites/default/files/styles/max_1300x1300/public/offers/a4/a44c44f90d862eb960bfcadb91997307cba68e38.jpg.webp?itok=vYIuMkeY), [the university courtyard](https://www.jds.fr/medias/image/cour-d-honneur-de-l-universite-catholique-de-lille-750319-1200-0.webp) and [the chapel](https://www.nordbat.com/media/g24fohx4/2021-11-05-chapelle-icl2.jpg) as visual references.
- Eastern district references include [Viguier’s architectural project](https://viguier.com/fr/projet/hotel-casino-lucien-barriere-lille/), [the Barrière resort press kit](https://a.storyblok.com/f/287000/x/53eb2e1ed7/dp-lille-resort-barriere.pdf#page=5) and [the CAUE account of the Chaude Rivière district](https://www.caue-observatoire.fr/ouvrage/ensemble-de-bureaux-perspective-lille-59/).
- © IGN, [BD TOPO®](https://cartes.gouv.fr/rechercher-une-donnee/dataset/IGNF_BD-TOPO) building and road data and [BD ORTHO®](https://cartes.gouv.fr/rechercher-une-donnee/dataset/IGNF_BD-ORTHO) aerial imagery, GéoPlateforme extracts updated 12 December 2026, [Open Licence 2.0](https://github.com/etalab/licence-ouverte/blob/master/open-licence.md).
- [Texture prompts and files](scripts/textures.md) document the thirteen generated textures. The poster and navigation thumbnails are screenshots of the running renderer.
- Municipal references include [Parc Jean-Baptiste Lebas](https://www.lille.fr/Nos-equipements/Parc-Jean-Baptiste-Lebas), [the Solférino works](https://www.lille.fr/Vauban-Esquermes/Actualites/Rue-de-Solferino-fin-des-travaux), [Place Philippe-Lebon](https://www.lillemetropole.fr/actualites/solferino-et-philippe-lebon-le-coeur-de-lille-reinvente) and [Théâtre Sébastopol](https://www.lille.fr/var/www/storage/images/mediatheque/mairie-de-lille/annuaire-equipements/visuels-annuaire/theatre-sebastopol/57492-2-fre-FR/Theatre-Sebastopol.jpg).
- Street and building references include [Place aux Oignons](https://dynamic-media-cdn.tripadvisor.com/media/photo-o/0c/a2/56/07/place-aux-oignons.jpg?h=1200&s=1&w=1200), [Hospice Comtesse](https://cdn.generationvoyage.fr/2022/12/Musee-de-lHospice-Comtesse-lille.jpg), [the cathedral gardens](https://custom-images.strikinglycdn.com/res/hrscywv4p/image/upload/c_limit%2Cfl_lossy%2Ch_9000%2Cw_1200%2Cf_auto%2Cq_auto/1242356/556500_313556.jpg), [Rue de Gand](https://uploads.lebonbon.fr/source/2021/june/47968/restaurant-rue-de-gand_2_1600.jpg), [Le Nouveau Siècle](https://api.cloudly.space/resize/crop/1200/627/60/aHR0cHM6Ly9oYXV0c2RlZnJhbmNlLm1lZGlhLnRvdXJpbnNvZnQuZXUvdXBsb2FkL0xpbGxlLS0tTm91dmVhdS1TaWVjbGUtLUxhdXJlbnQtSmF2b3ktMy5qcGc%3D/image.jpg), [Saint-Michel](https://structurae.net/fr/ouvrages/eglise-saint-michel-1875-lille), [Rue Solférino](https://www.lille.fr/var/www/storage/images/mediatheque/mairie-de-lille/actualites/images/2024/janvier-2024/solferino_mai-2024/3410167-3-fre-FR/Solferino_mai-2024.jpg) and [the park paths](https://images.mnstatic.com/dc/88/dc882136972a174f6441582e848ce1d6.jpg?aspect_ratio=980%3A880&fit=crop&format=pjpg&height=880&quality=75&width=980).
- Sources for this route include [Printemps Lille](https://www.printemps.com/fr/fr/printemps-lille), [UGC](https://www.ugc.fr/cinema.html?code=LILLE), [the parish directory](https://paroissesdelille.fr/vie-spirituelle/reprise-des-messes-dans-le-doyenne/), [the Sacré-Cœur spire](https://www.goodmorninglille.org/blog/eglise-du-sacre-coeur-lille), [the city’s guide to Square Foch](https://www.lille.fr/Nos-equipements/Squares-Foch-et-Dutilleul) and [the Hôtel de Ville heritage inventory](https://pop.culture.gouv.fr/notice/merimee/PA59000078).
- Visual checks used photographs of [Printemps](https://www.petitfute.com/medias/membre/avis/originale/e4/7c/5c254408c48dd_0.jpg), [the display windows](https://vozer.s3.eu-west-3.amazonaws.com/production/1690046585/yr3tsoj2s6e5kp28lbzoxftmrabo/printemps-3-e1647601673280.jpg), [Rue de Béthune](https://photo620x400.mnstatic.com/81d01c2b0f1663e39cc44dfa0f37ce6a/rue-de-bethune.jpg), [the cinema](https://media.travelm.de/travelm-bucket/AJnk2cwnRjGmjcsBVb-naSKp8-T2t1S-T_Ie2cwtBzq-vtk7VOo4fFBXHqvy7hCpIXjmZBW9ilMzZAenGQmtEy48PZsJEJIo0mQw7sLEujKkYA54e2Xe214KHmhwpKrNmr-xpJELHuMy4MpPYOZDRA%3Ds1600-w1600.jpg), [the glazed shopfront](https://media.fashionnetwork.com/m/e124/c55b/ee1d/9c3e/6262/0ba0/b558/855f/8e1a/2428/2428.jpg), [Sacré-Cœur](https://custom-images.strikinglycdn.com/res/hrscywv4p/image/upload/c_limit%2Cfl_lossy%2Ch_9000%2Cw_1200%2Cf_auto%2Cq_auto/2591021/162577_802816.jpeg), [Place de la République](https://mhc.lille.fr/sites/default/files/styles/full/public/open-agenda/oa_f1273afe81538e2af1ede6d5669130a4.png?h=41f55a5b&itok=aTZ2oxEE), [Palais des Beaux-Arts](https://www.petitfute.com/medias/mag/40426/originale/AdobeStock_646264907-1024x768.jpeg), [the Préfecture](https://www.permis-apoints.com/images/prefecture-du-nord.jpg) and [Hôtel de Ville](https://www.lille.fr/var/www/storage/images/mediatheque/mairie-de-lille/actualites/images/2025/septembre-2025/beffroi-et-mairie/3849260-1-fre-FR/Beffroi-et-mairie.jpg).
- Visual references for the square include [Hôtel Carlton](https://media.koobit.com/the-carlton-hotel-seen-from-place-du-theatre-lil-86771.jpg), [La Voix du Nord](https://montres-eho.fr/img/cms/article%20de%20blog/Lille_grand_place.webp), [Le Furet du Nord and Hôtel Bellevue](https://images.trvl-media.com/place/6063947/98ae5e61-721a-4988-a1f5-a98aa1192ad8.jpg), [Théâtre du Nord](https://cdn.artishoc.coop/4a71b250-4b38-48ca-a9b2-33d668759290/v1/medias/eyJfcmFpbHMiOnsibWVzc2FnZSI6Ik16ZzRNakV6IiwiZXhwIjpudWxsLCJwdXIiOiJtZWRpYS9tZWRpYV9pZCJ9fQ%3D%3D--d6f85dfb5cf5b4f5afd6702359c9c100ab0d9b5e0ee2b9b9944b60f38de14541/f78c4d672ed5/facade-renovee-tdn-2.jpg), [Vieille Bourse](https://p.monumentum.fr/galerie/maxi/00088/88009-francais-la-vieille-bourse-de-lille-nord-facade-cote-place-du-general-de-gaulle.jpg), [Rang du Beauregard](https://files.structurae.net/files/photos/64/lille/p1030271.jpg), [the Déesse](https://media.routard.com/image/89/6/pt153396.1361896.w430.jpg) and [an aerial view of the rooflines](https://uploads.lebonbon.fr/source/2025/Lille/octobre/ville-lille-batiments.jpg). The façades and ornaments are artist interpretations. The reference photographs are not bundled.
- The [Galerie Alcide building record](https://www.pss-archi.eu/immeubles/FR-59350-88557.html) helped identify the passage. Street-level references include [Galerie Alcide](https://vozer.s3.eu-west-3.amazonaws.com/production/1690051273/nbzcoiuhni7j2imzs81j5c6qvtv1/alcide-4-1-scaled.jpg), [Palais Rihour](https://www.reisroutes.be/userfiles/fotos/palais-rihour_11641_xl.jpg), [the restaurant row](https://d1k4bi32qf3nf2.cloudfront.net/place/2020/03/visuels_1652_lille-place-rihour_1.jpg), [the métro skylight](https://static-cms.routard.com/web-routard/uploads/medium_pt153824_1362324_13b2c34b8e.jpg), [Méert](https://p.monumentum.fr/galerie/maxi/00088/88542-francais-maison-meert-rue-esquermoise-lille.jpg), [rue Esquermoise](https://www.merian.de/uploads/media/jalag-4x3/04/12514-lille-Rue-Esquermoise-02%C2%A9Mathieu-Lassalle.jpg?v=1-0) and [the bank](https://www.lagazettefrance.fr/thumbs/1200%C3%9710000/articles/2022/11/Cote-Rihour-IM-light.jpg).
- [Aerial reference](https://www.lebonbon.fr/lille/societe/lille-top-national-tres-convoite/) and [belfry reference](https://www.galerie-photos.org/photos/photo-538-beffroi-de-la-chambre-de-commerce-de-lille-66.html) were used for visual checks.
- Architectural references include [OMA’s Euralille master plan](https://www.oma.com/projects/euralille), the [Lille-Flandres elevation](https://www.newofficeeurope.com/images/offices/office-place-de-la-gare-lille-0-hero.jpg), a [station and tower photograph](https://www.liberallandscape.org/wp-content/uploads/2023/03/Lille-Euralille-Tour-de-Lille-over-Lille-Gare-Lille-Europe-scaled.jpg), [Tour de Lille](https://www.pss-archi.eu/immeubles/FR-59350-14.html), [Tour Lilleurope](https://societetoureiffel.com/buildings/lille-europe/) and the [Westfield entrance](https://images.eu.ctfassets.net/1e76kztii87u/4Co570st5G7uZqmgk4DYgV/057c272069be62d88e3af6f70eff804a/Westfield-Euralille-Header.jpg).
- Ville de Lille photographs of [Notre-Dame de la Treille](https://www.lille.fr/var/www/storage/images/mediatheque/mairie-de-lille/annuaire-equipements/visuels-annuaire/cathedrale-de-la-treille/67804-2-fre-FR/Cathedrale-de-la-Treille.jpg) and the [City Hall belfry](https://www.lille.fr/var/www/storage/images/mediatheque/mairie-de-lille/actualites/images/2026/janvier-2026/qfal-beffroi-porte-paris/3925556-1-fre-FR/QFAL-beffroi-Porte-Paris_news_image_top.jpg) guided the landmark geometry.
- The build writes third-party notices for Three.js, Lucide, DM Sans and Source Serif 4 to `dist/NOTICES.txt` and embeds them in `Lille.html`.

The processed assets are included. Optional regeneration with `node scripts/streets.mjs`, `node scripts/port.mjs` and then `node scripts/prepare.mjs` needs ImageMagick and access to the IGN WFS and WMS endpoints. It caches downloads under `.cache/`. Current data can change and the landmark exclusions reference the original building IDs. Review new source data before replacing a release.
