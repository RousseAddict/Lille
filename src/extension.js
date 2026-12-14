import { quayPlots } from './quayPlots.js'
import { postesPlots } from './postesPlots.js'
import { boisLandmarks, boisPlots } from './boisPlots.js'
import { saintJosephPlots, ypresPlots, gandPlots, chatillonPlots, valmyPlots, monnoyerPlots, concertPlots, nordPlots, ruthPlots } from './surveyPlots.js'
import { beffroiResidenceIds, salengroPlots } from './salengroPlots.js'
import { infillPlots } from './infillPlots.js'
import { reportedPlots } from './reportedPlots.js'
import { stSoPlots } from './stSoPlots.js'
import { chuPlots } from './chuPlots.js'
import { congressPlots } from './congressPlots.js'

// Replaced volumes are also removed from the automatic city mesh.
export const dedicated = [
  16189685, 19713623, // Lillenium and the south façade screen
  ...quayPlots.map(([id]) => id),
  ...boisLandmarks,
  ...boisPlots.map(([id]) => id),
  34370487, // Saint-Benoît-Labre, Rue de Colmar
  ...postesPlots.map(([id]) => id),
  // Lloyd Continental and the light court inside the old Palais de Justice.
  34404908, 34404999,
  21052668, // Le Cerisier, at Rue Saint-Joseph.
  ...[...saintJosephPlots, ...ypresPlots, ...gandPlots].map(([id]) => id),
  // The mirror wing and its courtyard on rue de Valmy.
  34399367, 34399366,
  ...[...chatillonPlots, ...valmyPlots, ...monnoyerPlots].map(([id]) => id),
  ...[...concertPlots, ...nordPlots, ...ruthPlots].map(([id]) => id),
  // Maison de Gilles de la Boë, both street frontages.
  34403179, 34403343, 34403344, 34403345, 34403346, 34403347, 34403348,
  ...beffroiResidenceIds,
  ...salengroPlots.map(([id]) => id),
  // Porte de Paris, the chapel and the surviving wings of Fort Saint-Sauveur.
  34400614, 34400615, 34400616,
  34401014, 34401015, 34401016, 34400867,
  // Bell tower of Saint-Sauveur, Hermitage Gantois and its courtyard ranges.
  34400995, 34400104, 34400105, 34400106, 34400107,
  34400108, 34400109, 34400110, 34400111, 19916570,
  ...infillPlots.map(([id]) => id),
  ...reportedPlots.map(([id]) => id),
  ...stSoPlots.map(([id]) => id),
  34379617,
  21049502,
  34379529, // Workshop, Triplex, Porte de Valenciennes
  ...chuPlots.map(([id]) => id),
  34363241, 34361109, // CHU – Centre Oscar Lambret and CHU – Eurasanté
  ...congressPlots.map(([id]) => id),
  34400999,
  34400997,
  34400998, // Cité administrative and the two rotundas
  21049683, // Biotope
  21052732, // Nouveau palais de justice, rue des Bateliers
  34400894,
  21049486, // Service buildings beside the southern tracks
  // Congrexpo, Zénith and service volumes
  40268254,
  34401005,
  34400970,
  34401002,
  34401004,
  34400969,
  34401003,
  // Boulevard de Leeds, Crowne Plaza and adjoining offices
  34407237,
  34407238,
  34407239,
  34407240,
  34407241,
  34407242,
  19616633, // Rue de Pas, corner pavilion
  20261180, // Cité Marianne
  12536391, // Saint-Antoine and the adjoining courtyard buildings
  17604659,
  11295509, // Novalille, Rue Alain de Lille
  11295508,
  19708564, // La Voix du Nord, elevated link above Rue Saint-Nicolas
  // Palais Rameau et chapelle du lycée Thérèse-d’Avila
  34397017,
  34398414,
  34366046, // Carrefour Market, boulevard de la Moselle
  34401535,
  19916592, // Couvent des Minimes and its glazed courtyard
  // Caserne Souham, extension du CNRS, Swam
  34407221,
  34407225,
  21928454,
  19711018,
  // Upper floors spanning Rue des Débris-Saint-Étienne
  20197878,
  // The two elevated loading galleries over the port lanes
  34394982,
  34394981,
  34394700,
  34394701,
  40268055,
  // Notre-Dame de Fives, mairie, lycée hôtelier, passage de l’Internationale and factory hall
  34867196,
  34868263,
  17604650,
  18476616,
  34857358,
  // Vieux-Lille. The two churches, Porte de Gand, the sugar warehouse and the law courts.
  34401665,
  34405004,
  34404981,
  34404970,
  34405008,
  34404997,
  34404998,
  // Saint-Sauveur, the Couvent des Minimes, and the Porte Royale
  34376999,
  19428248,
  19428249,
  34378615,
  34378712,
  34378711,
  34378710,
  34401564,
  21928468,
  21928467,
  11222240,
  11222239,
  11222242,
  34403647,
  34403648,
  34407198,
  18476604,
  34403650,
  34404994,
  34364333,
  34364065,
  34364068,
  // Narrow stone corner at Rue de la Clef and Boulevard Carnot
  34403532,
  // Citadelle. The chapel and lodgings, paired wings, courtyard ranges and gates.
  21928469,
  21928473,
  21928486,
  19965144,
  21928481,
  21928493,
  21928483,
  21928472,
  21928489,
  21928482,
  21928478,
  21928494,
  21928487,
  21928475,
  21928492,
  21928495,
  21928471,
  21928476,
  21928466,
  21928465,
  21928336,
  21928485,
  21928474,
  21928491,
  // Wazemmes, the undulating metal hall beside the former mill
  34371520,
  // Elevated stations at Porte d’Arras and Porte de Douai
  34373521,
  34374375,
  // Porte des Postes skylights and station pavilion
  21929206,
  21929207,
  21929208,
  21929209,
  21929210,
  21929211,
  40267857,
  // Halles de Wazemmes, Église Saint-Pierre-Saint-Paul and its side chapels
  34369060,
  34369164,
  34369163,
  34369166,
]
