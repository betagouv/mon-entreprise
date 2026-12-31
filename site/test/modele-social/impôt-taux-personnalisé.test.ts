import rules from 'modele-social'
import Engine from 'publicodes'
import { beforeEach, describe, expect, it } from 'vitest'

import { détermineLesProchainesQuestions } from '@/domaine/engine/détermineLesProchainesQuestions'
import { configAutoEntrepreneur } from '@/pages/simulateurs/auto-entrepreneur/simulationConfig'
import { configSalarié } from '@/simulateurs/salarié/simulationConfig'

describe('Le taux personnalisé d’impôt sur le revenu', () => {
	let engine: Engine
	beforeEach(() => {
		engine = new Engine(rules)
	})

	const situationAutoEntrepreneur = {
		...configAutoEntrepreneur.situation,
		"dirigeant . auto-entrepreneur . chiffre d'affaires": '50000 €/an',
	}

	it('est demandé quand cette méthode de calcul est choisie, même sans réponse sur le versement libératoire', () => {
		engine.setSituation({
			...situationAutoEntrepreneur,
			'impôt . méthode de calcul': "'taux personnalisé'",
		})

		expect(
			détermineLesProchainesQuestions([engine], configAutoEntrepreneur)
		).toContain('impôt . taux personnalisé')
	})

	it('n’est pas demandé avec le barème standard', () => {
		engine.setSituation({
			...situationAutoEntrepreneur,
			'impôt . méthode de calcul': "'barème standard'",
		})

		expect(
			détermineLesProchainesQuestions([engine], configAutoEntrepreneur)
		).not.toContain('impôt . taux personnalisé')
	})

	it('n’est pas demandé avec le versement libératoire', () => {
		engine.setSituation({
			...situationAutoEntrepreneur,
			'impôt . méthode de calcul': "'taux personnalisé'",
			'dirigeant . auto-entrepreneur . impôt . versement libératoire': 'oui',
		})

		expect(
			détermineLesProchainesQuestions([engine], configAutoEntrepreneur)
		).not.toContain('impôt . taux personnalisé')
	})

	it.each([
		{
			statut: 'auto-entrepreneur',
			méthodeDeCalcul: 'barème standard',
			situation: situationAutoEntrepreneur,
		},
		{
			statut: 'salarié',
			méthodeDeCalcul: 'barème standard',
			situation: configSalarié.situation,
		},
		{
			statut: 'salarié',
			méthodeDeCalcul: 'taux neutre',
			situation: configSalarié.situation,
		},
	])(
		'n’est plus applicable quand un $statut passe à la méthode « $méthodeDeCalcul »',
		({ méthodeDeCalcul, situation }) => {
			engine.setSituation({
				...situation,
				'impôt . méthode de calcul': `'${méthodeDeCalcul}'`,
				'impôt . taux personnalisé': '10%',
			})

			expect(
				engine.evaluate({ 'est applicable': 'impôt . taux personnalisé' })
					.nodeValue
			).toBe(false)
		}
	)
})
