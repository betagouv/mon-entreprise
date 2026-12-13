import { describe, expect, it } from 'vitest'

import { generatePath, matchPath } from '@/lib/navigation'

import {
	lienVersLAutreLangue,
	lienVersLAutreLangueEnIframe,
} from './lienVersLAutreLangue'

const lien = (urlDeLAutreLangue: string, langue: 'fr' | 'en', chemin: string) =>
	lienVersLAutreLangue({
		urlDeLAutreLangue,
		langue,
		chemin,
		matchPath,
		generatePath,
	})

describe('lienVersLAutreLangue', () => {
	it('traduit un chemin français vers son équivalent du site anglais', () => {
		expect(
			lien(
				'https://mycompanyinfrance.urssaf.fr',
				'fr',
				'/simulateurs/salaire-brut-net'
			)
		).toBe('https://mycompanyinfrance.urssaf.fr/calculators/salary')
	})

	it('traduit un chemin anglais vers son équivalent du site français', () => {
		expect(
			lien('https://mon-entreprise.urssaf.fr', 'en', '/calculators/salary')
		).toBe('https://mon-entreprise.urssaf.fr/simulateurs/salaire-brut-net')
	})

	it('traduit un chemin paramétré en reportant ses paramètres', () => {
		expect(
			lien('https://mycompanyinfrance.urssaf.fr', 'fr', '/nouveautés/2024-03')
		).toBe('https://mycompanyinfrance.urssaf.fr/news/2024-03')
	})

	it('retombe sur la racine quand le chemin n’a pas d’équivalent', () => {
		expect(
			lien('https://mycompanyinfrance.urssaf.fr', 'fr', '/page-inconnue')
		).toBe('https://mycompanyinfrance.urssaf.fr/')
	})

	it('ne produit aucun lien quand le site de l’autre langue n’est pas configuré', () => {
		expect(lien('', 'fr', '/simulateurs/salaire-brut-net')).toBe('')
	})
})

const simulateurs = [
	['/simulateurs/salaire-brut-net', '/calculators/salary'],
	['/simulateurs/chômage-partiel', '/calculators/partial-unemployement'],
	['/simulateurs/artiste-auteur', '/calculators/artist-author'],
	['/simulateurs/auto-entrepreneur', '/calculators/auto-entrepreneur'],
	['/simulateurs/cessation-activité', '/calculators/cessation-of-activity'],
	[
		'/simulateurs/cout-creation-entreprise',
		'/calculators/coût-création-entreprise',
	],
	['/simulateurs/dividendes', '/calculators/dividends'],
	['/simulateurs/impot-societe', '/calculators/corporate-tax'],
	[
		'/simulateurs/location-de-logement-meuble',
		'/calculators/furnished-accommodation',
	],
	['/simulateurs/lodeom', '/calculators/lodeom'],
	['/simulateurs/sasu', '/calculators/sasu'],
	['/simulateurs/indépendant', '/calculators/independant'],
	['/simulateurs/artisan', '/calculators/artisan'],
	['/simulateurs/commercant', '/calculators/tradesperson'],
	['/simulateurs/entreprise-individuelle', '/calculators/sole-proprietorship'],
	['/simulateurs/eirl', '/calculators/eirl'],
	['/simulateurs/eurl', '/calculators/eurl'],
	['/simulateurs/profession-liberale', '/calculators/liberal-profession'],
	[
		'/simulateurs/profession-liberale/medecin',
		'/calculators/liberal-profession/doctor',
	],
	[
		'/simulateurs/profession-liberale/pharmacien',
		'/calculators/liberal-profession/pharmacist',
	],
	[
		'/simulateurs/profession-liberale/auxiliaire-medical',
		'/calculators/liberal-profession/medical-auxiliary',
	],
	[
		'/simulateurs/profession-liberale/chirurgien-dentiste',
		'/calculators/liberal-profession/dental-surgeon',
	],
	[
		'/simulateurs/profession-liberale/sage-femme',
		'/calculators/liberal-profession/midwife',
	],
	[
		'/simulateurs/profession-liberale/avocat',
		'/calculators/liberal-profession/lawyer',
	],
	[
		'/simulateurs/profession-liberale/expert-comptable',
		'/calculators/liberal-profession/accountant',
	],
	[
		'/simulateurs/profession-liberale/cipav',
		'/calculators/liberal-profession/cipav',
	],
	[
		'/simulateurs/comparaison-régimes-sociaux',
		'/calculators/social-scheme-comparaison',
	],
	[
		'/simulateurs/cotisation-maladie-frontalier-suisse',
		'/calculators/health-insurance-contribution-swiss-cross-border-worker',
	],
]

describe('lienVersLAutreLangue sur les simulateurs', () => {
	it.each(simulateurs)('relie %s et %s dans les deux sens', (fr, en) => {
		const siteFr = 'https://mon-entreprise.urssaf.fr'
		const siteEn = 'https://mycompanyinfrance.urssaf.fr'

		expect(lien(siteEn, 'fr', fr)).toBe(siteEn + en)
		expect(lien(siteFr, 'en', en)).toBe(siteFr + fr)
	})
})

const lienEnIframe = (
	recherche: string,
	urlDeLAutreLangue = 'https://mycompanyinfrance.urssaf.fr'
) =>
	lienVersLAutreLangueEnIframe({
		urlDeLAutreLangue,
		autreLangue: 'en',
		chemin: '/iframes/simulateur-embauche',
		paramètres: new URLSearchParams(recherche),
	})

const INTÉGRATEUR = 'integratorUrl=https%253A%252F%252Fexemple.fr%252Fpage'
const COULEUR = 'couleur=%255B220%252C100%252C50%255D'

describe('lienVersLAutreLangueEnIframe', () => {
	it('mène à la même iframe dans l’autre langue, avec les réglages de l’intégrateur', () => {
		expect(lienEnIframe(`${INTÉGRATEUR}&lang=fr&${COULEUR}`)).toBe(
			`https://mycompanyinfrance.urssaf.fr/iframes/simulateur-embauche?${INTÉGRATEUR}&lang=en&${COULEUR}`
		)
	})

	it('n’ajoute pas de couleur quand l’intégrateur n’en a pas choisi', () => {
		expect(lienEnIframe(`${INTÉGRATEUR}&lang=fr`)).toBe(
			`https://mycompanyinfrance.urssaf.fr/iframes/simulateur-embauche?${INTÉGRATEUR}&lang=en`
		)
	})

	it('ne produit aucun lien quand le site de l’autre langue n’est pas configuré', () => {
		expect(lienEnIframe(`${INTÉGRATEUR}&lang=fr`, '')).toBe('')
	})
})
