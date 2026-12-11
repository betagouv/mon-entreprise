import { Option } from 'effect'
import { useMemo } from 'react'

import { Montant } from '@/domaine/Montant'

import { annéeDesRevenus } from '../domaine/annee-de-cotisation'
import {
	SituationFrontalierSuisse,
	situationInitiale,
} from '../domaine/situation'
import { useSituationContext } from './FrontalierSuisseContext'

export const useFrontalierSuisse = () => {
	const { situation, updateSituation } = useSituationContext()

	const annéeRevenus = annéeDesRevenus(situation.annéeCotisation)

	const set = useMemo(
		() => ({
			annéeCotisation: (annéeCotisation: number) => {
				updateSituation((prev) => ({ ...prev, annéeCotisation }))
			},

			dateAffiliation: (dateAffiliation: Option.Option<Date>) => {
				updateSituation((prev) => ({ ...prev, dateAffiliation }))
			},

			dateFinAffiliation: (dateFinAffiliation: Option.Option<Date>) => {
				updateSituation((prev) => ({ ...prev, dateFinAffiliation }))
			},

			salaires: (salaires: Option.Option<Montant<'€/an'>>) => {
				updateSituation((prev) => ({ ...prev, salaires }))
			},

			autresRevenus: (autresRevenus: Option.Option<Montant<'€/an'>>) => {
				updateSituation((prev) => ({ ...prev, autresRevenus }))
			},

			situation: (situation: SituationFrontalierSuisse) => {
				updateSituation(() => situation)
			},

			reset: () => {
				updateSituation(situationInitiale)
			},
		}),
		[updateSituation]
	)

	return {
		situation,
		set,
		annéeRevenus,
	}
}
