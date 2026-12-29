import rules, { RègleModèleSocial } from 'modele-social'
import Engine from 'publicodes'
import { beforeEach, describe, expect, it } from 'vitest'

const situationDeBase = {
	'salarié . contrat . salaire brut': '3000 €/mois',
}

const situationAvecProfession = (profession: string) => ({
	...situationDeBase,
	'salarié . régimes spécifiques . taux réduits': 'oui',
	'salarié . régimes spécifiques . taux réduits . profession': `'${profession}'`,
})

describe('Les taux réduits de certaines professions', () => {
	let engine: Engine<RègleModèleSocial>
	beforeEach(() => {
		engine = new Engine(rules, { warn: false })
	})

	it.each([
		['journaliste', 4.2, 13],
		['mannequin', 3.675, 9.1],
		['artiste du spectacle', 3.675, 9.1],
		['VRP multicarte', 5.25, 13],
		['profession médicale', 5.25, 13],
	])(
		'calcule les taux d’allocations familiales et de maladie pour la profession %s',
		(profession, tauxAllocationsFamiliales, tauxMaladie) => {
			engine.setSituation(situationAvecProfession(profession))

			expect(engine).toEvaluate(
				'salarié . cotisations . allocations familiales . taux',
				tauxAllocationsFamiliales
			)
			expect(engine).toEvaluate(
				'salarié . cotisations . maladie . employeur . taux',
				tauxMaladie
			)
		}
	)

	it.each([
		'journaliste',
		'mannequin',
		'artiste du spectacle',
		'VRP multicarte',
		'profession médicale',
	])(
		'calcule un coût total employeur inférieur au cas général pour la profession %s',
		(profession) => {
			const coûtTotalEmployeur = () =>
				engine.evaluate({
					valeur: 'salarié . coût total employeur',
					unité: '€/mois',
				}).nodeValue

			engine.setSituation(situationDeBase)
			const coûtCasGénéral = coûtTotalEmployeur() as number

			engine.setSituation(situationAvecProfession(profession))

			expect(coûtTotalEmployeur()).toBeLessThan(coûtCasGénéral)
		}
	)

	it('applique la réduction aux taux dont bénéficie l’employeur avec le Lodeom', () => {
		engine.setSituation({
			...situationAvecProfession('mannequin'),
			'salarié . contrat . salaire brut': '2000 €/mois',
			'établissement . commune . département': "'Guadeloupe'",
			'entreprise . salariés . effectif . seuil': "'moins de 5'",
		})

		expect(engine).toEvaluate("salarié . dispositif d'exonération", 'Lodeom')
		expect(engine).toEvaluate(
			'salarié . cotisations . allocations familiales . taux',
			2.415
		)
		expect(engine).toEvaluate(
			'salarié . cotisations . maladie . employeur . taux',
			4.9
		)
	})

	it('n’applique qu’une fois la réduction au taux minimum AT/MP', () => {
		engine.setSituation({
			...situationAvecProfession('journaliste'),
			'établissement . taux ATMP': '0.1%',
		})

		expect(engine).toEvaluate('salarié . cotisations . ATMP . taux', 0.39)
	})
})

describe('Les taux réduits des artistes intermittents du spectacle', () => {
	const situationIntermittent = (statut: string) => ({
		...situationDeBase,
		'salarié . contrat': "'CDD'",
		'salarié . contrat . CDD . motif': "'classique . usage'",
		'salarié . convention collective': "'SVP'",
		'salarié . régimes spécifiques . intermittents du spectacle': `'${statut}'`,
	})

	let engine: Engine<RègleModèleSocial>
	beforeEach(() => {
		engine = new Engine(rules, { warn: false })
	})

	it('réduit les taux d’allocations familiales et de maladie', () => {
		engine.setSituation(situationIntermittent('artiste'))

		expect(engine).toEvaluate(
			'salarié . cotisations . allocations familiales . taux',
			3.675
		)
		expect(engine).toEvaluate(
			'salarié . cotisations . maladie . employeur . taux',
			9.1
		)
	})

	it('ne réduit pas les taux pour une activité accessoire', () => {
		engine.setSituation({
			...situationIntermittent('artiste'),
			'salarié . régimes spécifiques . intermittents du spectacle . artiste . activité accessoire':
				'oui',
		})

		expect(engine).toEvaluate(
			'salarié . cotisations . allocations familiales . taux',
			5.25
		)
		expect(engine).toEvaluate(
			'salarié . cotisations . maladie . employeur . taux',
			13
		)
	})

	it('calcule un coût total employeur inférieur à celui d’une activité accessoire, au-delà du plafond de la RGDU', () => {
		const coûtTotalEmployeur = () =>
			engine.evaluate({
				valeur: 'salarié . coût total employeur',
				unité: '€/mois',
			}).nodeValue
		const situation = {
			...situationIntermittent('artiste'),
			'salarié . contrat . salaire brut': '8000 €/mois',
		}

		engine.setSituation({
			...situation,
			'salarié . régimes spécifiques . intermittents du spectacle . artiste . activité accessoire':
				'oui',
		})
		const coûtActivitéAccessoire = coûtTotalEmployeur() as number

		engine.setSituation(situation)

		expect(coûtTotalEmployeur()).toBeLessThan(coûtActivitéAccessoire)
	})
})
