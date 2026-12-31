import * as O from 'effect/Option'

import { PLAFOND_ANNUEL_SECURITE_SOCIALE } from '@/domaine/ConstantesSociales'
import { arrondirÀLEuro, estNégatif, fois, Montant } from '@/domaine/Montant'
import { euros } from '@/domaine/MontantPonctuel'
import {
	eurosParAn,
	moins,
	plus,
	toEurosParMois,
} from '@/domaine/MontantRecurrent'
import { valeurPourAnnée } from '@/domaine/ValeurAnnuelle'

import {
	AnnéeDeCotisation,
	AnnéeDeRevenus,
	annéeDesRevenus,
} from './anneeDeCotisation'
import {
	joursAffiliésDansAnnée,
	joursDansAnnée,
	PériodeAffiliée,
	périodeAffiliéeDansAnnée,
} from './joursAffiliation'
import { SituationFrontalierSuisseValide } from './situation'

export const TAUX_COTISATION_MALADIE = 0.08
export const TAUX_ABATTEMENT_PASS = 0.25

export const plafondSécuritéSociale = (
	année: AnnéeDeCotisation
): Montant<'€/an'> =>
	eurosParAn(valeurPourAnnée(PLAFOND_ANNUEL_SECURITE_SOCIALE, année))

export const abattementSécuritéSociale = (
	année: AnnéeDeCotisation
): Montant<'€/an'> => fois(plafondSécuritéSociale(année), TAUX_ABATTEMENT_PASS)

export interface DécompositionCotisationMaladie {
	parAn: Montant<'€/an'>
	parMois: Montant<'€/mois'>
	prorataAnnéePartielle: O.Option<Montant<'€'>>
	périodeAffiliée: PériodeAffiliée
	annéeCotisation: AnnéeDeCotisation
	annéeRevenus: AnnéeDeRevenus
	salaires: Montant<'€/an'>
	autresRevenus: Montant<'€/an'>
	assiette: Montant<'€/an'>
	base: Montant<'€/an'>
	joursAffiliation: number
}

const baseDeCalcul = (
	assiette: Montant<'€/an'>,
	annéeCotisation: AnnéeDeCotisation
): Montant<'€/an'> => {
	const baseBrute = moins(assiette, abattementSécuritéSociale(annéeCotisation))

	return estNégatif(baseBrute) ? eurosParAn(0) : arrondirÀLEuro(baseBrute)
}

const prorataDeLAnnée = (
	cotisationParAn: Montant<'€/an'>,
	joursAffiliation: number,
	annéeCotisation: AnnéeDeCotisation
): Montant<'€'> =>
	arrondirÀLEuro(
		euros(
			(cotisationParAn.valeur * joursAffiliation) /
				joursDansAnnée(annéeCotisation)
		)
	)

export const décomposeCotisationMaladie = (
	situation: SituationFrontalierSuisseValide
): DécompositionCotisationMaladie => {
	const { annéeCotisation } = situation
	const début = O.getOrUndefined(situation.dateAffiliation)
	const fin = O.getOrUndefined(situation.dateFinAffiliation)

	const salaires = situation.salaires.value
	const autresRevenus = O.getOrElse(situation.autresRevenus, () =>
		eurosParAn(0)
	)
	const assiette = plus(salaires, autresRevenus)
	const base = baseDeCalcul(assiette, annéeCotisation)
	const cotisationParAn = arrondirÀLEuro(fois(base, TAUX_COTISATION_MALADIE))
	const joursAffiliation = joursAffiliésDansAnnée(annéeCotisation, début, fin)
	const périodeAffiliée = périodeAffiliéeDansAnnée(annéeCotisation, début, fin)

	return {
		annéeCotisation,
		annéeRevenus: annéeDesRevenus(annéeCotisation),
		salaires,
		autresRevenus,
		assiette,
		base,
		joursAffiliation,
		parAn: cotisationParAn,
		parMois: arrondirÀLEuro(toEurosParMois(cotisationParAn)),
		prorataAnnéePartielle:
			périodeAffiliée._tag === 'AnnéeComplète'
				? O.none()
				: O.some(
						prorataDeLAnnée(cotisationParAn, joursAffiliation, annéeCotisation)
					),
		périodeAffiliée,
	}
}
