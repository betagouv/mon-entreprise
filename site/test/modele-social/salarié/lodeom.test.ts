import rules, { RègleModèleSocial } from 'modele-social'
import Engine from 'publicodes'
import { beforeEach, describe, expect, it } from 'vitest'

import { configLodeom } from '@/pages/simulateurs/lodeom/simulationConfig'

const situationParDéfaut = {
	...configLodeom.situation,
	'salarié . rémunération . brut': '3500 €/mois',
}
const situationZone1 = {
	...situationParDéfaut,
	'salarié . cotisations . exonérations . zones lodeom': "'zone un'",
}
const situationMayotte = {
	...situationParDéfaut,
	'salarié . cotisations . exonérations . zones lodeom': "'mayotte'",
	'salarié . rémunération . brut': '3000 €/mois',
}
const situationZone2 = {
	...situationParDéfaut,
	'salarié . cotisations . exonérations . zones lodeom': "'zone deux'",
}

describe('Lodeom', () => {
	let engine: Engine<RègleModèleSocial>
	let smic: number
	beforeEach(() => {
		engine = new Engine(rules, { warn: false })
	})

	describe('Applicabilité', () => {
		it('la Lodeom n’est pas applicable à Mayotte avant le 1er juillet 2026', () => {
			const e = engine.setSituation({
				date: '30/06/2026',
				'salarié . cotisations . exonérations . zones lodeom': "'mayotte'",
				'établissement . commune . département': "'Mayotte'",
			})

			expect(e).toEvaluate(
				'salarié . cotisations . exonérations . lodeom applicable à mayotte',
				false
			)
			expect(e).not.toBeApplicable(
				'salarié . cotisations . exonérations . zones lodeom . mayotte'
			)
			expect(e).not.toEvaluate(
				'salarié . cotisations . exonérations . lodeom . zone un',
				true
			)
			expect(e).toEvaluate(
				'salarié . cotisations . exonérations . lodeom . mayotte',
				false
			)
		})

		it('la Lodeom est applicable à Mayotte à partir du 1er juillet 2026', () => {
			const e = engine.setSituation({
				date: '01/07/2026',
				'salarié . cotisations . exonérations . zones lodeom': "'mayotte'",
				'établissement . commune . département': "'Mayotte'",
			})

			expect(e).toEvaluate(
				'salarié . cotisations . exonérations . lodeom applicable à mayotte',
				true
			)
			expect(e).toBeApplicable(
				'salarié . cotisations . exonérations . zones lodeom . mayotte'
			)
			expect(e).toEvaluate(
				'salarié . cotisations . exonérations . lodeom . zone un',
				true
			)
			expect(e).toEvaluate(
				'salarié . cotisations . exonérations . lodeom . mayotte',
				true
			)
		})

		it('la zone un s’active en sélectionnant la zone "mayotte"', () => {
			const e = engine.setSituation({
				date: '01/07/2026',
				'salarié . cotisations . exonérations . zones lodeom': "'mayotte'",
			})

			expect(e).toEvaluate(
				'salarié . cotisations . exonérations . lodeom . zone un',
				true
			)
			expect(e).toEvaluate(
				'salarié . cotisations . exonérations . lodeom . mayotte',
				true
			)
		})

		it('la zone un s’active en sélectionnant le département "Mayotte"', () => {
			const e = engine.setSituation({
				date: '01/07/2026',
				'établissement . commune . département': "'Mayotte'",
			})

			expect(e).toEvaluate(
				'salarié . cotisations . exonérations . lodeom . zone un',
				true
			)
			expect(e).toEvaluate(
				'salarié . cotisations . exonérations . lodeom . mayotte',
				true
			)
		})

		it('le barème de compétitivité se décide sans réponse sur le barème envisagé', () => {
			const e = engine.setSituation({
				'établissement . commune . département': "'Guadeloupe'",
				'entreprise . salariés . effectif': '20',
				'salarié . contrat . salaire brut': '1600 €/mois',
			})

			expect(e).toEvaluate(
				'salarié . cotisations . exonérations . lodeom . zone un . barèmes',
				undefined
			)
			expect(e).toEvaluate(
				'salarié . cotisations . exonérations . lodeom . zone un . barème compétitivité',
				false
			)
			expect(e).not.toEvaluate(
				'salarié . cotisations . exonérations . employeur',
				undefined
			)
		})
	})

	describe('Calcul de la réduction et de sa répartition', () => {
		describe('Zone un', () => {
			// T = 0,3201
			// Smic (1er janvier) = 1823,07
			// Réduction = 3500 x cœefficient
			it.each([
				// Cœfficient = (1,3 x 0,3201 / 0,9) x [(2,2 * 1823,07 / 3500) - 1] = 0,0675
				['compétitivité', 236.25, 44.36, 191.89, 29.52],
				// Cœfficient = T = 0,3201
				['compétitivité renforcée', 1120.35, 210.35, 910, 140.0],
				// Cœfficient = 1,7 * 0,3201 * 1823,07 / 3500 = 0,2834
				['innovation et croissance', 991.9, 186.23, 805.67, 123.95],
			])(
				'Barème %s',
				(barème, montantLodeom, montantIRC, montantUrssaf, montantChômage) => {
					const e = engine.setSituation({
						...situationZone1,
						'salarié . cotisations . exonérations . lodeom . zone un . barèmes': `"${barème}"`,
					})

					expect(e).toEvaluate(
						{
							valeur: 'salarié . cotisations . exonérations . lodeom . montant',
							arrondi: '2 décimales',
						},
						montantLodeom
					)
					expect(e).toEvaluate(
						{
							valeur:
								'salarié . cotisations . exonérations . lodeom . montant . imputation retraite complémentaire',
							arrondi: '2 décimales',
						},
						montantIRC
					)
					expect(e).toEvaluate(
						{
							valeur:
								'salarié . cotisations . exonérations . lodeom . montant . imputation sécurité sociale',
							arrondi: '2 décimales',
						},
						montantUrssaf
					)
					expect(e).toEvaluate(
						{
							valeur:
								'salarié . cotisations . exonérations . lodeom . montant . imputation chômage',
							arrondi: '2 décimales',
						},
						montantChômage
					)
				}
			)
		})

		describe('Mayotte', () => {
			// T = 0,1996
			// Smic (1er décembre) = 1472,68
			// Réduction = 3000 x cœefficient
			it.each([
				// Cœfficient = (1,3 x 0,1996 / 0,9) x [(2,2 * 1472,68 / 3000) - 1] = 0,0231
				['compétitivité', 69.3, 9.72],
				// Cœfficient = (2 x 0,1996 / 0,7) x [(2,7 * 1472,68 / 3000) - 1] = 0,1856
				['compétitivité renforcée', 556.8, 78.11],
				// Cœfficient = 1,7 * 0,1996 * 1472,68 / 3000 = 0,1666
				['innovation et croissance', 499.8, 70.11],
			])('Barème %s', (barème, montantLodeom, montantChômage) => {
				const e = engine.setSituation({
					...situationMayotte,
					'salarié . cotisations . exonérations . lodeom . zone un . barèmes': `"${barème}"`,
				})

				expect(e).toEvaluate(
					{
						valeur: 'salarié . cotisations . exonérations . lodeom . montant',
						arrondi: '2 décimales',
					},
					montantLodeom
				)
				expect(e).not.toBeApplicable(
					'salarié . cotisations . exonérations . lodeom . montant . imputation retraite complémentaire'
				)
				expect(e).toEvaluate(
					{
						valeur:
							'salarié . cotisations . exonérations . lodeom . montant . imputation sécurité sociale',
						arrondi: '2 décimales',
					},
					montantLodeom
				)
				expect(e).toEvaluate(
					{
						valeur:
							'salarié . cotisations . exonérations . lodeom . montant . imputation chômage',
						arrondi: '2 décimales',
					},
					montantChômage
				)
			})
		})

		describe('Zone deux', () => {
			// T = 0,2111
			// Smic (1er janvier) = 1823,07
			// Réduction = 3500 x cœefficient
			it.each([
				// Cœfficient = 1,4 * 0,2111 * 1823,07 / 3500 = 0,1539
				['moins de 11 salariés', 538.65],
				// Cœfficient = (1,4 x 0,2111 / 1,6) x [(3 * 1823,07 / 3500) - 1] = 0,1039
				['sectoriel', 363.65],
				// Cœfficient = 1,7 * 0,2111 * 1823,07 / 3500 = 0,1869
				['renforcé', 654.15],
			])('Barème %s', (barème, montantLodeom) => {
				const e = engine.setSituation({
					...situationZone2,
					'salarié . cotisations . exonérations . lodeom . zone deux . barèmes': `"${barème}"`,
				})

				expect(e).toEvaluate(
					{
						valeur: 'salarié . cotisations . exonérations . lodeom . montant',
						arrondi: '2 décimales',
					},
					montantLodeom
				)
			})
		})
	})

	describe('Salaire trop élevé', () => {
		describe('Zone un', () => {
			beforeEach(() => {
				smic = engine.evaluate('SMIC').nodeValue as number
			})

			it.each([
				['compétitivité', 2.2],
				['compétitivité renforcée', 2.7],
				['innovation et croissance', 3.5],
			])('Barème %s', (barème, seuil) => {
				const e = engine.setSituation({
					...situationZone1,
					'salarié . cotisations . exonérations . lodeom . zone un . barèmes': `"${barème}"`,
					'salarié . rémunération . brut': `${Math.ceil(seuil * smic)} €/mois`,
				})

				expect(e).toEvaluate(
					'salarié . cotisations . exonérations . lodeom . montant',
					0
				)
			})
		})

		describe('Mayotte', () => {
			beforeEach(() => {
				smic = engine.evaluate({
					valeur: 'SMIC',
					contexte: {
						'établissement . commune . département': "'Mayotte'",
					},
				}).nodeValue as number
			})

			it.each([
				['compétitivité', 2.2],
				['compétitivité renforcée', 2.7],
				['innovation et croissance', 3.5],
			])('Barème %s', (barème, seuil) => {
				const e = engine.setSituation({
					...situationMayotte,
					'salarié . cotisations . exonérations . lodeom . zone un . barèmes': `"${barème}"`,
					'salarié . rémunération . brut': `${Math.ceil(seuil * smic)} €/mois`,
				})

				expect(e).toEvaluate(
					'salarié . cotisations . exonérations . lodeom . montant',
					0
				)
			})
		})

		describe('Zone deux', () => {
			beforeEach(() => {
				smic = engine.evaluate('SMIC').nodeValue as number
			})

			it.each([
				['moins de 11 salariés', 3],
				['sectoriel', 3],
				['renforcé', 4.5],
			])('Barème %s', (barème, seuil) => {
				const e = engine.setSituation({
					...situationZone2,
					'salarié . cotisations . exonérations . lodeom . zone deux . barèmes': `"${barème}"`,
					'salarié . rémunération . brut': `${Math.ceil(seuil * smic)} €/mois`,
				})

				expect(e).toEvaluate(
					'salarié . cotisations . exonérations . lodeom . montant',
					0
				)
			})
		})
	})

	describe('Plus de 50 salariés', () => {
		describe('Zone un', () => {
			// T = 0,3241
			// Smic (1er janvier) = 1823,07
			// Réduction = 3500 x cœefficient
			it.each([
				// Cœfficient = (1,3 x 0,3241 / 0,9) x [(2,2 * 1823,07 / 3500) - 1] = 0,0683
				['compétitivité', 239.05],
				// Cœfficient = T = 0,3241
				['compétitivité renforcée', 1134.35],
				// Cœfficient = 1,7 * 0,3241 * 1823,07 / 3500 = 0,2870
				['innovation et croissance', 1004.5],
			])('Barème %s', (barème, montantLodeom) => {
				const e = engine.setSituation({
					...situationZone1,
					'entreprise . salariés . effectif': '50',
					'salarié . cotisations . exonérations . lodeom . zone un . barèmes': `"${barème}"`,
				})

				expect(e).toEvaluate(
					{
						valeur: 'salarié . cotisations . exonérations . lodeom . montant',
						arrondi: '2 décimales',
					},
					montantLodeom
				)
			})
		})

		describe('À Mayotte', () => {
			// T = 0,2036
			// Smic (1er décembre) = 1472,68
			// Réduction = 3000 x cœefficient
			it.each([
				// Cœfficient = (1,3 x 0,2036 / 0,9) x [(2,2 * 1472,68 / 3000) - 1] = 0,0235
				['compétitivité', 70.5],
				// Cœfficient = (2 x 0,2036 / 0,7) x [(2,7 * 1472,68 / 3000) - 1] = 0,1893
				['compétitivité renforcée', 567.9],
				// Cœfficient = 1,7 * 0,2036 * 1472,68 / 3000 = 0,1699
				['innovation et croissance', 509.7],
			])('Barème %s', (barème, montantLodeom) => {
				const e = engine.setSituation({
					...situationMayotte,
					'entreprise . salariés . effectif': '50',
					'salarié . cotisations . exonérations . lodeom . zone un . barèmes': `"${barème}"`,
				})

				expect(e).toEvaluate(
					{
						valeur: 'salarié . cotisations . exonérations . lodeom . montant',
						arrondi: '2 décimales',
					},
					montantLodeom
				)
			})
		})
	})
})
