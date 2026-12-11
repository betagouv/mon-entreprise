import { isValid } from 'date-fns'
import { pipe } from 'effect'
import * as O from 'effect/Option'

import { dateToIsoDate, isIsoDate, parseIsoDateString } from '@/domaine/Date'
import { Montant } from '@/domaine/Montant'
import { eurosParAn } from '@/domaine/MontantRecurrent'
import {
	encodeSituationSérialisée,
	parseSituationSérialisée,
} from '@/utils/URLs'

import { annéesDeCotisationProposées } from './annee-de-cotisation'
import { SituationFrontalierSuisse, situationInitiale } from './situation'

type SituationSérialisée = {
	annéeCotisation?: number
	dateAffiliation?: string
	dateFinAffiliation?: string
	salaires?: number
	autresRevenus?: number
}

export const encodeSituation = (
	situation: SituationFrontalierSuisse
): string => {
	const sérialisée: SituationSérialisée = {
		annéeCotisation: situation.annéeCotisation,
		dateAffiliation: pipe(
			situation.dateAffiliation,
			O.map(dateToIsoDate),
			O.getOrUndefined
		),
		dateFinAffiliation: pipe(
			situation.dateFinAffiliation,
			O.map(dateToIsoDate),
			O.getOrUndefined
		),
		salaires: pipe(
			situation.salaires,
			O.map((montant) => montant.valeur),
			O.getOrUndefined
		),
		autresRevenus: pipe(
			situation.autresRevenus,
			O.map((montant) => montant.valeur),
			O.getOrUndefined
		),
	}

	return encodeSituationSérialisée(sérialisée)
}

export const decodeSituation = (chaîne: string): SituationFrontalierSuisse => {
	const sérialisée = parseSituationSérialisée<SituationSérialisée>(chaîne)

	const initiale = situationInitiale()

	return {
		...initiale,
		annéeCotisation: pipe(
			parseAnnéeCotisation(sérialisée.annéeCotisation),
			O.getOrElse(() => initiale.annéeCotisation)
		),
		dateAffiliation: parseDate(sérialisée.dateAffiliation),
		dateFinAffiliation: parseDate(sérialisée.dateFinAffiliation),
		salaires: parseMontant(sérialisée.salaires),
		autresRevenus: parseMontant(sérialisée.autresRevenus),
	}
}

const parseDate = (valeur: unknown): O.Option<Date> =>
	pipe(
		valeur,
		O.liftPredicate(isIsoDate),
		O.map(parseIsoDateString),
		O.filter(isValid)
	)

const parseAnnéeCotisation = (valeur: unknown): O.Option<number> =>
	typeof valeur === 'number' && annéesDeCotisationProposées().includes(valeur)
		? O.some(valeur)
		: O.none()

const parseMontant = (valeur: unknown): O.Option<Montant<'€/an'>> =>
	typeof valeur === 'number' && Number.isFinite(valeur) && valeur >= 0
		? O.some(eurosParAn(valeur))
		: O.none()
