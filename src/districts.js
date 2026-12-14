import { lillenium } from './lillenium.js'
import { portWarehouses, dorezBlocks, canalRoofs } from './quayBlocks.js'
import { bethanie, arcuriales } from './niquet.js'
import { courmont, arts, aiglon } from './residences.js'
import { edilys, saintJean, catel } from './stationsHomes.js'
import { carnot, comtesse, lineRenaud } from './carnotComtesse.js'
import { morisson, amiens, molinel, postes, fenelon } from './centreReports.js'
import { hallesCentrales } from './hallesCentrales.js'
import { pasteurBridge } from './pasteur.js'
import { ekla } from './ekla.js'
import { oldMonuments } from './vieuxMonuments.js'
import { peuple } from './peuple.js'
import { oldPaving, connectRoads } from './crossings.js'
import { perimeterStreets } from './perimeterStreets.js'
import { fives, cail } from './fives.js'
import { bateliers } from './bateliers.js'
import { tribunal } from './tribunal.js'
import { citeAdministrative } from './citeAdministrative.js'
import { congressQuarter, biotope } from './congressQuarter.js'
import { congrexpo } from './congrexpo.js'
import { leeds } from './leeds.js'
import { flandresBridge } from './flandresBridge.js'
import { hauteDeule } from './hauteDeule.js'
import { riverPort } from './riverPort.js'
import { lambret } from './lambret.js'
import { hospital, wards } from './hospital.js'
import { chuMetro } from './chuMetro.js'
import { viaduct } from './viaduct.js'
import { neighbourhood } from './southernStreets.js'
import { parkQuarter } from './parkQuarter.js'
import { theatre } from './theatre.js'
import { citadelleBuildings } from './citadelleBuildings.js'
import { citadelle } from './citadelle.js'
import { wault, esplanade, champ } from './deule.js'
import { saintSauveur } from './saintSauveur.js'
import { quartier, montebello, porte, victor } from './south.js'
import { halles, saints, folie } from './wazemmes.js'
import { bonte } from './bonte.js'
import { canonniers, nationaleWest, esquermes, portAccess } from './streetsWest.js'
import { rameau, avila } from './rameau.js'
import { squares } from './squares.js'
import { gilles } from './gilles.js'
import { residenceBeffroi } from './residenceBeffroi.js'
import { cerisier } from './cerisier.js'
import {
  saintJosephPlots,
  ypresPlots,
  gandPlots,
  chatillonPlots,
  valmyPlots,
  monnoyerPlots,
} from './surveyPlots.js'
import { surveyedBuilding } from './salengroBuildings.js'
import { postesBlocks, labre, solidarite, postesParvis } from './rueDesPostes.js'
import { dunkerque } from './dunkerque.js'
import { onDeck } from './dunkerqueMap.js'
import { boisStreets } from './boisBlancsMap.js'
import { boisBlocks } from './boisBlocks.js'
import { leBlan, lafont, jardin } from './euraTechnologies.js'
import { saintCharles } from './saintCharles.js'
import { avenue, canteleuCanal, mairieBois, piscine } from './boisBlancs.js'
import { adolphe, gandCourt, smallCourts, pontNeufCourts } from './oldCourts.js'
import { concert, rueDuNord, saintRuth } from './northQuarter.js'
import { salengroBuildings } from './salengroBuildings.js'
import { civicStreetscape } from './salengro.js'
import { replacedStreet } from './salengroMap.js'
import { passerelle } from './centralLanes.js'
import { deliot, novalille } from './moulins.js'
import { marianne, saintAntoine } from './strasbourg.js'
import { market } from './moselle.js'
import { souham } from './souham.js'
import { cic } from './canonniers.js'
import { liberte, vauban } from './boulevards.js'
import { university } from './university.js'
import { barriere, dondaines, easternBlocks } from './dondaines.js'
import { maurice } from './maurice.js'
import { Batch } from './geometry.js'
import { lebas, oldTown, boulevard, republicEdges } from './promenades.js'
import { sebastopol, siecle, saintMichel } from './auditoriums.js'
import { elevations } from './elevations.js'

const districtBlocks = [
  saintJosephPlots,
  ypresPlots,
  gandPlots,
  chatillonPlots,
  valmyPlots,
  monnoyerPlots,
].map((plots) => (b) => {
  for (const plot of plots) surveyedBuilding(b, plot)
})

export function* districts(roads = []) {
  yield* elevations()
  yield* wards()
  yield gilles()
  for (const model of [
    bethanie,
    arcuriales,
    courmont,
    arts,
    aiglon,
    edilys,
    saintJean,
    catel,
    carnot,
    lineRenaud,
    comtesse,
    morisson,
    amiens,
    molinel,
    postes,
    fenelon,
    ekla,
    pasteurBridge,
    hallesCentrales,
    sebastopol,
    siecle,
    saintMichel,
    lebas,
    parkQuarter,
    viaduct,
    lambret,
    hospital,
    chuMetro,
    riverPort,
    dunkerque,
    portWarehouses,
    dorezBlocks,
    lillenium,
    canalRoofs,
    hauteDeule,
    leeds,
    congrexpo,
    citeAdministrative,
    congressQuarter,
    biotope,
    tribunal,
    bateliers,
    flandresBridge,
    fives,
    cail,
    (b) =>
      oldPaving(
        b,
        perimeterStreets.filter((s) => !replacedStreet(s) && !onDeck(s)),
        true,
      ),
    civicStreetscape,
    residenceBeffroi,
    salengroBuildings,
    concert,
    rueDuNord,
    saintRuth,
    adolphe,
    gandCourt,
    smallCourts,
    pontNeufCourts,
    cerisier,
    ...districtBlocks,
    ...postesBlocks,
    ...boisBlocks,
    leBlan,
    lafont,
    jardin,
    saintCharles,
    avenue,
    canteleuCanal,
    mairieBois,
    piscine,
    labre,
    solidarite,
    postesParvis,
    saintSauveur,
    wault,
    esplanade,
    champ,
    citadelle,
    citadelleBuildings,
    theatre,
    boulevard,
    republicEdges,
    oldTown,
    oldPaving,
    (b) => oldPaving(b, neighbourhood),
    (b) =>
      oldPaving(
        b,
        boisStreets.filter((s) => !onDeck(s)),
      ),
    peuple,
    oldMonuments,
    maurice,
    cic,
    souham,
    market,
    deliot,
    novalille,
    marianne,
    saintAntoine,
    squares,
    passerelle,
    rameau,
    avila,
    canonniers,
    nationaleWest,
    esquermes,
    portAccess,
    bonte,
    quartier,
    halles,
    folie,
    saints,
    montebello,
    porte,
    victor,
    liberte,
    vauban,
    university,
    barriere,
    dondaines,
    easternBlocks,
  ]) {
    const b = new Batch()
    b.roads = roads
    model(b)
    const mesh = b.finish()
    if (
      districtBlocks.includes(model) ||
      postesBlocks.includes(model) ||
      boisBlocks.includes(model) ||
      [
        dunkerque,
        portWarehouses,
        dorezBlocks,
        lillenium,
        canalRoofs,
        leBlan,
        lafont,
        jardin,
        saintCharles,
        avenue,
        canteleuCanal,
        mairieBois,
        piscine,
      ].includes(model) ||
      model === labre ||
      model === solidarite ||
      [salengroBuildings, residenceBeffroi, concert, rueDuNord, saintRuth].includes(model)
    )
      mesh.fineDetails = true
    yield mesh
  }
  const joins = new Batch()
  connectRoads(joins, roads)
  yield joins.finish()
}
