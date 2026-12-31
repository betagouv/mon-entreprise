import * as O from 'effect/Option'
import { describe, expect, it } from 'vitest'

import { OuiNon } from '@/domaine/OuiNon'

import { estActivitéComplétée, SituationChoixDuStatut } from './situation'

const créeSituation = (
	situation: Partial<SituationChoixDuStatut> = {}
): SituationChoixDuStatut => ({
	_tag: 'Situation',
	_type: 'choix-du-statut',
	natureActivité: O.none(),
	typeActivité: O.none(),
	activitéRéglementée: O.none(),
	...situation,
})

describe('estActivitéComplétée', () => {
	it('retourne false si la nature de l’activité n’est pas renseignée', () => {
		expect(estActivitéComplétée(créeSituation())).toBe(false)
	})

	describe('pour une activité artisanale ou commerciale', () => {
		it.each(['artisanale', 'commerciale'] as const)(
			'retourne false si le type d’activité n’est pas renseigné (%s)',
			(natureActivité) => {
				const situation = créeSituation({
					natureActivité: O.some(natureActivité),
				})

				expect(estActivitéComplétée(situation)).toBe(false)
			}
		)

		it.each(['artisanale', 'commerciale'] as const)(
			'retourne true si le type d’activité est renseigné (%s)',
			(natureActivité) => {
				const situation = créeSituation({
					natureActivité: O.some(natureActivité),
					typeActivité: O.some('vente'),
				})

				expect(estActivitéComplétée(situation)).toBe(true)
			}
		)

		it('retourne false si seul le caractère réglementé de l’activité est renseignée', () => {
			const situation = créeSituation({
				natureActivité: O.some('artisanale'),
				activitéRéglementée: O.some('oui'),
			})

			expect(estActivitéComplétée(situation)).toBe(false)
		})
	})

	describe('pour une activité libérale', () => {
		it('retourne false si le caractère réglementé de l’activité n’est pas renseigné', () => {
			const situation = créeSituation({
				natureActivité: O.some('libérale'),
			})

			expect(estActivitéComplétée(situation)).toBe(false)
		})

		it.each(['oui' as OuiNon, 'non' as OuiNon])(
			'retourne true si le caractère réglementé de l’activité est renseigné (%s)',
			(activitéRéglementée) => {
				const situation = créeSituation({
					natureActivité: O.some('libérale'),
					activitéRéglementée: O.some(activitéRéglementée),
				})

				expect(estActivitéComplétée(situation)).toBe(true)
			}
		)

		it('retourne false si seul le type d’activité est renseigné', () => {
			const situation = créeSituation({
				natureActivité: O.some('libérale'),
				typeActivité: O.some('vente'),
			})

			expect(estActivitéComplétée(situation)).toBe(false)
		})
	})
})
