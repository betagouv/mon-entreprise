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

import { annéeDesRevenus } from './annee-de-cotisation'
import {
	joursAffiliésDansAnnée,
	joursDansAnnée,
	PériodeAffiliée,
	périodeAffiliéeDansAnnée,
} from './jours-affiliation'
import { SituationFrontalierSuisseValide } from './situation'

export const TAUX_COTISATION_MALADIE = 0.08
export const TAUX_ABATTEMENT_PASS = 0.25

export const plafondSécuritéSociale = (année: number): Montant<'€/an'> =>
	eurosParAn(valeurPourAnnée(PLAFOND_ANNUEL_SECURITE_SOCIALE, année))

export const abattementSécuritéSociale = (année: number): Montant<'€/an'> =>
	fois(plafondSécuritéSociale(année), TAUX_ABATTEMENT_PASS)

export interface DécompositionCotisationMaladie {
	annuel: Montant<'€/an'>
	mensuel: Montant<'€/mois'>
	prorataAnnéePartielle: O.Option<Montant<'€'>>
	périodeAffiliée: PériodeAffiliée
	annéeCotisation: number
	annéeRevenus: number
	salaires: Montant<'€/an'>
	autresRevenus: Montant<'€/an'>
	assiette: Montant<'€/an'>
	base: Montant<'€/an'>
	joursAffiliation: number
}

export const décomposeCotisationMaladie = (
	situation: SituationFrontalierSuisseValide
): DécompositionCotisationMaladie => {
	const { annéeCotisation } = situation

	const salaires = situation.salaires.value
	const autresRevenus = O.getOrElse(situation.autresRevenus, () =>
		eurosParAn(0)
	)
	const assiette = plus(salaires, autresRevenus)

	const baseBrute = moins(assiette, abattementSécuritéSociale(annéeCotisation))
	const base = estNégatif(baseBrute) ? eurosParAn(0) : arrondirÀLEuro(baseBrute)

	const annuel = arrondirÀLEuro(fois(base, TAUX_COTISATION_MALADIE))
	const mensuel = arrondirÀLEuro(toEurosParMois(annuel))

	const début = O.getOrUndefined(situation.dateAffiliation)
	const fin = O.getOrUndefined(situation.dateFinAffiliation)
	const joursAffiliation = joursAffiliésDansAnnée(annéeCotisation, début, fin)
	const périodeAffiliée = périodeAffiliéeDansAnnée(annéeCotisation, début, fin)
	const prorataAnnéePartielle =
		périodeAffiliée._tag === 'AnnéeComplète'
			? O.none()
			: O.some(
					arrondirÀLEuro(
						euros(
							(annuel.valeur * joursAffiliation) /
								joursDansAnnée(annéeCotisation)
						)
					)
				)

	return {
		annéeCotisation,
		annéeRevenus: annéeDesRevenus(annéeCotisation),
		salaires,
		autresRevenus,
		assiette,
		base,
		joursAffiliation,
		annuel,
		mensuel,
		prorataAnnéePartielle,
		périodeAffiliée,
	}
}
