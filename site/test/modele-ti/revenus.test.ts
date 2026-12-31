import rules from 'modele-ti'
import Engine from 'publicodes'
import { beforeEach, describe, expect, it } from 'vitest'

describe('Indépendant', () => {
	let engine: Engine
	beforeEach(() => {
		engine = new Engine(rules)
	})
	const CA = 50000
	const CHARGES = 10000
	const RÉMUNÉRATION_TOTALE = CA - CHARGES
	const RÉMUNÉRATION_NETTE = 27580

	describe('à l’IR', () => {
		const situationParDéfaut = {
			'entreprise . imposition': "'IR'",
			'entreprise . charges': `${CHARGES} €/an`,
		}
		const RÉMUNÉRATION_NETTE_APRÈS_IMPÔT = 25787

		describe('à partir du chiffre d’affaires', () => {
			it('calcule la rémunération nette', () => {
				const e = engine.setSituation({
					...situationParDéfaut,
					"entreprise . chiffre d'affaires": `${CA} €/an`,
				})

				expect(e).toEvaluate(
					'indépendant . rémunération . nette',
					RÉMUNÉRATION_NETTE
				)
			})
			it('calcule le revenu après impôt', () => {
				const e = engine.setSituation({
					...situationParDéfaut,
					"entreprise . chiffre d'affaires": `${CA} €/an`,
				})

				expect(e).toEvaluate(
					'indépendant . rémunération . nette . après impôt',
					RÉMUNÉRATION_NETTE_APRÈS_IMPÔT
				)
			})
		})

		describe('à partir de la rémunération nette', () => {
			it('calcule le chiffre d’affaires', () => {
				const e = engine.setSituation({
					...situationParDéfaut,
					'indépendant . rémunération . nette': `${RÉMUNÉRATION_NETTE} €/an`,
				})

				const CACalculé = e.evaluate("entreprise . chiffre d'affaires")
					.nodeValue as number
				expect(Math.abs(CA - CACalculé)).toBeLessThanOrEqual(1)
			})
			it('calcule le revenu après impôt', () => {
				const e = engine.setSituation({
					...situationParDéfaut,
					'indépendant . rémunération . nette': `${RÉMUNÉRATION_NETTE} €/an`,
				})

				expect(e).toEvaluate(
					'indépendant . rémunération . nette . après impôt',
					RÉMUNÉRATION_NETTE_APRÈS_IMPÔT
				)
			})
		})

		describe('à partir du revenu après impôt', () => {
			it('calcule la rémunération nette', () => {
				const e = engine.setSituation({
					...situationParDéfaut,
					'indépendant . rémunération . nette . après impôt': `${RÉMUNÉRATION_NETTE_APRÈS_IMPÔT} €/an`,
				})

				expect(e).toEvaluate(
					'indépendant . rémunération . nette',
					RÉMUNÉRATION_NETTE
				)
			})
			it('calcule le chiffre d’affaires', () => {
				const e = engine.setSituation({
					...situationParDéfaut,
					'indépendant . rémunération . nette . après impôt': `${RÉMUNÉRATION_NETTE_APRÈS_IMPÔT} €/an`,
				})

				const CACalculé = e.evaluate("entreprise . chiffre d'affaires")
					.nodeValue as number
				expect(Math.abs(CA - CACalculé)).toBeLessThanOrEqual(1)
			})
		})
	})

	describe('à l’IS', () => {
		const situationParDéfaut = {
			'entreprise . imposition': "'IS'",
		}
		const RÉMUNÉRATION_NETTE_APRÈS_IMPÔT = 26241

		describe('à partir de la rémunération brute', () => {
			it('calcule la rémunération nette', () => {
				const e = engine.setSituation({
					...situationParDéfaut,
					'indépendant . rémunération . brute': `${RÉMUNÉRATION_TOTALE} €/an`,
				})

				expect(e).toEvaluate(
					'indépendant . rémunération . nette',
					RÉMUNÉRATION_NETTE
				)
			})
			it('calcule la rémunération nette avec dividendes', () => {
				const e = engine.setSituation({
					...situationParDéfaut,
					'indépendant . rémunération . brute': `${RÉMUNÉRATION_TOTALE} €/an`,
				})

				expect(e).toEvaluate(
					'indépendant . rémunération . nette . avec dividendes',
					RÉMUNÉRATION_NETTE
				)
			})
			it('calcule le revenu après impôt', () => {
				const e = engine.setSituation({
					...situationParDéfaut,
					'indépendant . rémunération . brute': `${RÉMUNÉRATION_TOTALE} €/an`,
				})

				expect(e).toEvaluate(
					'indépendant . rémunération . nette . après impôt',
					RÉMUNÉRATION_NETTE_APRÈS_IMPÔT
				)
			})
		})

		describe('à partir de la rémunération nette', () => {
			it('calcule la rémunération brute', () => {
				const e = engine.setSituation({
					...situationParDéfaut,
					'indépendant . rémunération . nette': `${RÉMUNÉRATION_NETTE} €/an`,
				})

				const rémunérationTotaleCalculée = e.evaluate(
					'indépendant . rémunération . brute'
				).nodeValue as number
				expect(
					Math.abs(RÉMUNÉRATION_TOTALE - rémunérationTotaleCalculée)
				).toBeLessThanOrEqual(1)
			})
			it('calcule le revenu après impôt', () => {
				const e = engine.setSituation({
					...situationParDéfaut,
					'indépendant . rémunération . nette': `${RÉMUNÉRATION_NETTE} €/an`,
				})

				expect(e).toEvaluate(
					'indépendant . rémunération . nette . après impôt',
					RÉMUNÉRATION_NETTE_APRÈS_IMPÔT
				)
			})
		})

		describe('à partir de la rémunération nette avec dividendes', () => {
			it('calcule la rémunération brute', () => {
				const e = engine.setSituation({
					...situationParDéfaut,
					'indépendant . rémunération . nette . avec dividendes': `${RÉMUNÉRATION_NETTE} €/an`,
				})

				const rémunérationTotaleCalculée = e.evaluate(
					'indépendant . rémunération . brute'
				).nodeValue as number
				expect(
					Math.abs(RÉMUNÉRATION_TOTALE - rémunérationTotaleCalculée)
				).toBeLessThanOrEqual(1)
			})
			it('calcule le revenu après impôt', () => {
				const e = engine.setSituation({
					...situationParDéfaut,
					'indépendant . rémunération . nette . avec dividendes': `${RÉMUNÉRATION_NETTE} €/an`,
				})

				expect(e).toEvaluate(
					'indépendant . rémunération . nette . après impôt',
					RÉMUNÉRATION_NETTE_APRÈS_IMPÔT
				)
			})
		})

		describe('à partir du revenu après impôt', () => {
			it('calcule la rémunération nette', () => {
				const e = engine.setSituation({
					...situationParDéfaut,
					'indépendant . rémunération . nette . après impôt': `${RÉMUNÉRATION_NETTE_APRÈS_IMPÔT} €/an`,
				})

				const rémunérationNetteCalculée = e.evaluate(
					'indépendant . rémunération . nette'
				).nodeValue as number
				expect(
					Math.abs(RÉMUNÉRATION_NETTE - rémunérationNetteCalculée)
				).toBeLessThanOrEqual(1)
			})
			it('calcule la rémunération nette avec dividendes', () => {
				const e = engine.setSituation({
					...situationParDéfaut,
					'indépendant . rémunération . nette . après impôt': `${RÉMUNÉRATION_NETTE_APRÈS_IMPÔT} €/an`,
				})

				const rémunérationNetteCalculée = e.evaluate(
					'indépendant . rémunération . nette . avec dividendes'
				).nodeValue as number
				expect(
					Math.abs(RÉMUNÉRATION_NETTE - rémunérationNetteCalculée)
				).toBeLessThanOrEqual(1)
			})
			it('calcule la rémunération brute', () => {
				const e = engine.setSituation({
					...situationParDéfaut,
					'indépendant . rémunération . nette . après impôt': `${RÉMUNÉRATION_NETTE_APRÈS_IMPÔT} €/an`,
				})

				const rémunérationTotaleCalculée = e.evaluate(
					'indépendant . rémunération . brute'
				).nodeValue as number
				expect(
					Math.abs(RÉMUNÉRATION_TOTALE - rémunérationTotaleCalculée)
				).toBeLessThanOrEqual(3)
			})
		})
	})

	describe('avec d’autres revenus dans le foyer fiscal', () => {
		it.each(['IR', 'IS'])(
			'ne retire que la part d’impôt de l’activité (%s)',
			(imposition) => {
				const situation = {
					'entreprise . imposition': `'${imposition}'`,
					"entreprise . chiffre d'affaires": `${CA} €/an`,
				}
				const rémunérationNette = engine
					.setSituation(situation)
					.evaluate('indépendant . rémunération . nette').nodeValue as number

				const e = engine.setSituation({
					...situation,
					'impôt . foyer fiscal . autres revenus imposables': '1000000 €/an',
				})
				const aprèsImpôt = e.evaluate(
					'indépendant . rémunération . nette . après impôt'
				).nodeValue as number

				// Le taux marginal maximal est de 49 % (45 % + 4 % de CEHR).
				expect(aprèsImpôt).toBeGreaterThan(rémunérationNette / 2)
				expect(aprèsImpôt).toBeLessThan(rémunérationNette)
			}
		)

		it('retrouve la rémunération nette à partir du revenu après impôt', () => {
			const foyer = {
				'entreprise . imposition': "'IR'",
				'impôt . foyer fiscal . autres revenus imposables': '30000 €/an',
			}
			const e = engine.setSituation({
				...foyer,
				'indépendant . rémunération . nette': `${RÉMUNÉRATION_NETTE} €/an`,
			})
			const aprèsImpôt = e.evaluate(
				'indépendant . rémunération . nette . après impôt'
			).nodeValue as number

			const inverse = engine.setSituation({
				...foyer,
				'indépendant . rémunération . nette . après impôt': `${aprèsImpôt} €/an`,
			})
			const rémunérationNette = inverse.evaluate(
				'indépendant . rémunération . nette'
			).nodeValue as number

			expect(
				Math.abs(rémunérationNette - RÉMUNÉRATION_NETTE)
			).toBeLessThanOrEqual(2)
		})
	})
})
