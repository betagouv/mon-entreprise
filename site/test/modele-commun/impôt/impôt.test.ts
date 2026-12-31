import rules from 'modele-ti'
import Engine from 'publicodes'
import { beforeEach, describe, expect, it } from 'vitest'

const salaires = 100_000
const bénéfices = 50_000
const dividendes = 10_000
const autresRevenus = 5_000

describe('L’impôt', () => {
	let engine: Engine
	beforeEach(() => {
		engine = new Engine(rules)
	})

	describe('avec un taux personnalisé', () => {
		const taux = 18
		describe('en cas de dividendes au PFU', () => {
			it('est calculé sur le revenu imposable', () => {
				// Le revenu imposable est la somme :
				// - des salaires imposables (sans abattement de 10%),
				// - des bénéfices imposables.
				// Les dividendes au PFU ne sont pas inclus dans le revenu imposable.
				// Les autres revenus du foyer ne sont pas inclus car ils ne servent que
				// pour le calcul au barème standard.

				const e = engine.setSituation({
					'impôt . méthode de calcul': "'taux personnalisé'",
					'impôt . taux personnalisé': `${taux}%`,
					"paramètres . impôt . revenu d'activité": `${salaires} €/an`,
					'paramètres . impôt . bénéfices imposables': `${bénéfices} €/an`,
					'impôt . foyer fiscal . autres revenus imposables': `${autresRevenus} €/an`,
					'paramètres . dividendes . bruts': `${dividendes} €/an`,
				})

				expect(e).toEvaluate('impôt . revenu . imposable', salaires + bénéfices)
				expect(e).toEvaluate(
					'impôt . montant',
					((salaires + bénéfices) * taux) / 100
				)
			})
		})

		describe('en cas de dividendes au barème progressif', () => {
			it('est calculé sur le revenu imposable', () => {
				// Le revenu imposable est la somme :
				// - des salaires imposables (sans abattement de 10%),
				// - des bénéfices imposables,
				// - des dividendes imposables (après abattement de 40%).
				// Les autres revenus du foyer ne sont pas inclus car ils ne servent que
				// pour le calcul au barème standard.

				const e = engine.setSituation({
					'impôt . méthode de calcul': "'taux personnalisé'",
					'impôt . taux personnalisé': `${taux}%`,
					"paramètres . impôt . revenu d'activité": `${salaires} €/an`,
					'paramètres . impôt . bénéfices imposables': `${bénéfices} €/an`,
					'impôt . foyer fiscal . autres revenus imposables': `${autresRevenus} €/an`,
					'paramètres . dividendes . bruts': `${dividendes} €/an`,
					'paramètres . dividendes . imposition au barème progressif': 'oui',
				})

				expect(e).toEvaluate(
					'impôt . revenu . imposable',
					salaires + bénéfices + dividendes * 0.6
				)
				expect(e).toEvaluate(
					'impôt . montant',
					((salaires + bénéfices + dividendes * 0.6) * taux) / 100
				)
			})
		})
	})

	describe('avec le barème standard', () => {
		const situation = {
			'paramètres . impôt . bénéfices imposables': `${bénéfices} €/an`,
		}

		it('est l’impôt du foyer en l’absence d’autres revenus', () => {
			const e = engine.setSituation(situation)

			const impôtDuFoyer = e.evaluate('impôt . barème standard . impôt net')
				.nodeValue as number

			expect(impôtDuFoyer).toBeGreaterThan(0)
			expect(e).toEvaluate('impôt . montant', impôtDuFoyer)
		})

		it('n’est que la part de l’activité en présence d’autres revenus', () => {
			// Les autres revenus sont égaux aux bénéfices : l’activité supporte la
			// moitié de l’impôt du foyer.
			const e = engine.setSituation({
				...situation,
				'impôt . foyer fiscal . autres revenus imposables': `${bénéfices} €/an`,
			})

			const impôtDuFoyer = e.evaluate('impôt . barème standard . impôt net')
				.nodeValue as number

			expect(e).toEvaluate('impôt . montant', impôtDuFoyer / 2)
		})

		it('inclut les dividendes au barème progressif dans la part de l’activité', () => {
			const situationAvecDividendes = {
				...situation,
				'paramètres . dividendes . bruts': `${dividendes} €/an`,
				'paramètres . dividendes . imposition au barème progressif': 'oui',
			}
			// Revenu net imposable de l’activité : bénéfices et dividendes après
			// abattement, moins la CSG déductible.
			const revenusActivité = engine
				.setSituation(situationAvecDividendes)
				.evaluate('impôt . revenu . net imposable').nodeValue as number

			expect(revenusActivité).toBeGreaterThan(bénéfices)

			const e = engine.setSituation({
				...situationAvecDividendes,
				'impôt . foyer fiscal . autres revenus imposables': `${revenusActivité} €/an`,
			})

			const impôtDuFoyer = e.evaluate('impôt . barème standard . impôt net')
				.nodeValue as number

			expect(e).toEvaluate('impôt . montant', impôtDuFoyer / 2)
		})

		it('est nul sans revenu d’activité, malgré d’autres revenus', () => {
			const e = engine.setSituation({
				'impôt . foyer fiscal . autres revenus imposables': '100000 €/an',
			})

			expect(e).toEvaluate('impôt . montant', 0)
		})

		describe('avec des dividendes au PFU soumis à la CEHR', () => {
			// Les dividendes au PFU ne sont pas dans le revenu net imposable, mais ils
			// comptent dans le revenu fiscal de référence, l’assiette de la CEHR.
			const situationAvecPFU = {
				'paramètres . dividendes . bruts': '1000000 €/an',
			}

			it('inclut toute la CEHR en l’absence d’autres revenus', () => {
				// 3 % de 250 000 € à 500 000 €, puis 4 % au-delà.
				const CEHR = 250_000 * 0.03 + 500_000 * 0.04
				const e = engine.setSituation(situationAvecPFU)

				expect(e).toEvaluate('impôt . montant', CEHR)
			})

			it('n’inclut que la part de CEHR de l’activité en présence d’autres revenus', () => {
				// Les autres revenus sont égaux aux dividendes : l’activité supporte la
				// moitié de la CEHR du foyer, et aucun impôt au barème.
				const CEHRDuFoyer = 250_000 * 0.03 + 1_500_000 * 0.04
				const e = engine.setSituation({
					...situationAvecPFU,
					'impôt . foyer fiscal . autres revenus imposables': '1000000 €/an',
				})

				expect(e).toEvaluate('impôt . montant', CEHRDuFoyer / 2)
			})
		})

		it('n’est pas négatif en cas de déficit de l’activité', () => {
			const e = engine.setSituation({
				'paramètres . impôt . bénéfices imposables': '-20000 €/an',
				'impôt . foyer fiscal . autres revenus imposables': '100000 €/an',
			})

			expect(e).toEvaluate('impôt . montant', 0)
		})

		it('est nul sans aucun revenu', () => {
			const e = engine.setSituation({
				'paramètres . impôt . bénéfices imposables': '0 €/an',
			})

			expect(e).toEvaluate('impôt . montant', 0)
		})
	})
})
