import rules, { RègleModèleAssimiléSalarié } from 'modele-as'
import Engine from 'publicodes'
import { beforeEach, describe, expect, it } from 'vitest'

const situationDeBase = {
	'assimilé salarié . rémunération . salaire brut': '3000 €/mois',
}

const situationAvecProfession = (profession: string) => ({
	...situationDeBase,
	'assimilé salarié . régimes spécifiques . taux réduits': 'oui',
	'assimilé salarié . régimes spécifiques . taux réduits . profession': `'${profession}'`,
})

describe('Les taux réduits de certaines professions', () => {
	let engine: Engine<RègleModèleAssimiléSalarié>
	beforeEach(() => {
		engine = new Engine(rules, { warn: false })
	})

	const tauxATMP = () =>
		engine.evaluate('assimilé salarié . cotisations . ATMP . taux').nodeValue

	it.each([
		['journaliste', 1.66],
		['mannequin', 1.46],
		['artiste du spectacle', 1.46],
		['VRP multicarte', 0.96],
		['profession médicale', 2.08],
	])('calcule le taux AT/MP pour la profession %s', (profession, taux) => {
		engine.setSituation(situationAvecProfession(profession))

		expect(tauxATMP()).toEqual(taux)
		expect(engine).toEvaluate(
			{
				valeur: 'assimilé salarié . cotisations . ATMP',
				unité: '€/mois',
			},
			(3_000 * taux) / 100
		)
	})

	it.each([
		'journaliste',
		'mannequin',
		'artiste du spectacle',
		'VRP multicarte',
		'profession médicale',
	])(
		'calcule un total de cotisations employeur inférieur au cas général pour la profession %s',
		(profession) => {
			const cotisationsEmployeur = () =>
				engine.evaluate({
					valeur: 'assimilé salarié . cotisations . employeur',
					unité: '€/mois',
				}).nodeValue

			engine.setSituation(situationDeBase)
			const cotisationsCasGénéral = cotisationsEmployeur() as number

			engine.setSituation(situationAvecProfession(profession))

			expect(cotisationsEmployeur()).toBeLessThan(cotisationsCasGénéral)
		}
	)

	it('applique la réduction au taux renseigné pour l’établissement', () => {
		engine.setSituation({
			...situationAvecProfession('journaliste'),
			'établissement . taux ATMP': '3%',
		})

		expect(tauxATMP()).toEqual(2.4)
	})

	it('applique la réduction au taux fonctions support', () => {
		engine.setSituation({
			...situationAvecProfession('journaliste'),
			'assimilé salarié . cotisations . ATMP . taux fonctions support': 'oui',
		})

		expect(tauxATMP()).toEqual(0.51)
	})

	it('n’applique qu’une fois la réduction au taux minimum', () => {
		engine.setSituation({
			...situationAvecProfession('journaliste'),
			'établissement . taux ATMP': '0.1%',
		})

		expect(tauxATMP()).toEqual(0.39)
	})

	it('ne réduit pas le taux minimum de l’établissement', () => {
		engine.setSituation({
			...situationAvecProfession('journaliste'),
			'établissement . taux ATMP': '0.1%',
		})

		expect(engine).toEvaluate('établissement . taux ATMP', 0.49)
	})
})
