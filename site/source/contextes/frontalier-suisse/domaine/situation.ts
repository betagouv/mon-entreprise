import { pipe } from 'effect'
import * as O from 'effect/Option'

import { Montant } from '@/domaine/Montant'
import { Situation } from '@/domaine/Situation'

import {
	AnnéeDeCotisation,
	annéeDeCotisationParDéfaut,
} from './anneeDeCotisation'

export interface SituationFrontalierSuisse extends Situation {
	_type: 'frontalier-suisse'
	annéeCotisation: AnnéeDeCotisation
	dateAffiliation: O.Option<Date>
	dateFinAffiliation: O.Option<Date>
	salaires: O.Option<Montant<'€/an'>>
	autresRevenus: O.Option<Montant<'€/an'>>
}

export interface SituationFrontalierSuisseValide extends SituationFrontalierSuisse {
	salaires: O.Some<Montant<'€/an'>>
}

export const situationInitiale = (): SituationFrontalierSuisse => ({
	_tag: 'Situation',
	_type: 'frontalier-suisse',
	annéeCotisation: annéeDeCotisationParDéfaut(),
	dateAffiliation: O.none(),
	dateFinAffiliation: O.none(),
	salaires: O.none(),
	autresRevenus: O.none(),
})

export const PREMIÈRE_DATE_AFFILIATION_ADMISE = new Date(2014, 0, 1)

export const dateAffiliationAdmise = (dateAffiliation: Date): boolean =>
	dateAffiliation >= PREMIÈRE_DATE_AFFILIATION_ADMISE

export const situationEstCommencée = (
	situation: SituationFrontalierSuisse
): boolean =>
	situation.annéeCotisation !== annéeDeCotisationParDéfaut() ||
	O.isSome(situation.dateAffiliation) ||
	O.isSome(situation.dateFinAffiliation) ||
	O.isSome(situation.salaires)

export const datesAffiliationCohérentes = (
	situation: SituationFrontalierSuisse
): boolean =>
	pipe(
		O.zipWith(
			situation.dateAffiliation,
			situation.dateFinAffiliation,
			(début, fin) => début < fin
		),
		O.getOrElse(() => true)
	)

export const estSituationValide = (
	situation: SituationFrontalierSuisse
): situation is SituationFrontalierSuisseValide =>
	O.isSome(situation.salaires) &&
	pipe(
		situation.dateAffiliation,
		O.map(dateAffiliationAdmise),
		O.getOrElse(() => true)
	) &&
	datesAffiliationCohérentes(situation)
