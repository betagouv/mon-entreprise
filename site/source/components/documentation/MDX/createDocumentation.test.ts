import { describe, expect, it } from 'vitest'

import { createDocumentationFromGlob } from './createDocumentation'

const Page = () => null

const métadonnéesAccueil = {
	title: 'Titre',
	metaTitle: 'Titre méta',
	description: 'Description',
}

const accueil = (metadata: object) => ({
	'./index.fr.mdx': { default: Page, metadata },
	'./index.en.mdx': { default: Page, metadata },
})

describe('createDocumentationFromGlob', () => {
	it("fournit les métadonnées de la page d'accueil dans la langue demandée", () => {
		const { accueil: résultat } = createDocumentationFromGlob(
			accueil(métadonnéesAccueil),
			'fr'
		)

		expect(résultat.métadonnées).toEqual(métadonnéesAccueil)
	})

	it("refuse une documentation sans page d'accueil", () => {
		expect(() =>
			createDocumentationFromGlob(
				{
					'./page.fr.mdx': { default: Page },
					'./page.en.mdx': { default: Page },
				},
				'fr'
			)
		).toThrow(/page d’accueil/)
	})

	it.each([['title'], ['metaTitle'], ['description']])(
		"refuse une page d'accueil sans %s",
		(champ) => {
			const incomplètes = Object.fromEntries(
				Object.entries(métadonnéesAccueil).filter(([clé]) => clé !== champ)
			)

			expect(() =>
				createDocumentationFromGlob(accueil(incomplètes), 'fr')
			).toThrow(new RegExp(champ))
		}
	)
})
