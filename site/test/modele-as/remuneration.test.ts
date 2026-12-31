import rules from 'modele-as'
import Engine from 'publicodes'
import { beforeEach, describe, expect, it } from 'vitest'

describe('Assimilé salarié', () => {
	let engine: Engine
	beforeEach(() => {
		engine = new Engine(rules)
	})

	describe('avec une rémunération totale de 0 €', () => {
		const situation = {
			'assimilé salarié . rémunération . totale': '0 €/an',
		}

		it.each([
			'assimilé salarié . rémunération . salaire brut',
			'assimilé salarié . rémunération . brute',
			'assimilé salarié . rémunération . nette . à payer avant impôt',
			'assimilé salarié . rémunération . nette . après impôt',
			'assimilé salarié . cotisations',
		])('calcule une valeur nulle pour « %s »', (dottedName) => {
			const e = engine.setSituation(situation)

			expect(e).toEvaluate(dottedName, 0)
		})

		it('ne compte que les dividendes nets dans le revenu net avec dividendes', () => {
			const e = engine.setSituation({
				...situation,
				'assimilé salarié . dividendes': '10000 €/an',
			})

			expect(e).toEvaluate('assimilé salarié . rémunération . salaire brut', 0)
			expect(e).toEvaluate('assimilé salarié . cotisations', 0)
			expect(e).toEvaluate(
				{
					valeur: 'assimilé salarié . rémunération . nette . avec dividendes',
					unité: '€/an',
					arrondi: 'oui',
				},
				e.evaluate({
					valeur: 'assimilé salarié . dividendes . nets',
					unité: '€/an',
					arrondi: 'oui',
				}).nodeValue
			)
		})
	})

	it('ne calcule pas de salaire négatif quand les dividendes dépassent le revenu visé', () => {
		const e = engine.setSituation({
			'assimilé salarié . rémunération . nette . après impôt . avec dividendes':
				'0 €/an',
			'assimilé salarié . dividendes': '10000 €/an',
		})

		const salaireBrut = e.evaluate(
			'assimilé salarié . rémunération . salaire brut'
		).nodeValue as number | undefined

		expect(salaireBrut ?? 0).toBeGreaterThanOrEqual(0)
	})

	it('ne retire que la part d’impôt de l’activité quand le foyer a d’autres revenus', () => {
		const situation = {
			'assimilé salarié . rémunération . totale': '50000 €/an',
		}
		const enEurosParAn = (dottedName: string) => ({
			valeur: dottedName,
			unité: '€/an',
		})
		const avantImpôt = engine
			.setSituation(situation)
			.evaluate(
				enEurosParAn(
					'assimilé salarié . rémunération . nette . à payer avant impôt'
				)
			).nodeValue as number

		const aprèsImpôt = engine
			.setSituation({
				...situation,
				'impôt . foyer fiscal . autres revenus imposables': '1000000 €/an',
			})
			.evaluate(
				enEurosParAn('assimilé salarié . rémunération . nette . après impôt')
			).nodeValue as number

		// Le taux marginal maximal est de 49 % (45 % + 4 % de CEHR).
		expect(aprèsImpôt).toBeGreaterThan(avantImpôt / 2)
		expect(aprèsImpôt).toBeLessThan(avantImpôt)
	})
})
