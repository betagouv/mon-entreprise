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

import { annéeDeCotisation, annéeDesRevenus } from './annee-de-simulation'
import { joursAffiliésDansAnnée, joursDansAnnée } from './jours-affiliation'
import { SituationFrontalierSuisseValide } from './situation'

export const TAUX_COTISATION_MALADIE = 0.08
export const TAUX_ABATTEMENT_PASS = 0.25

export const plafondSécuritéSociale = (année: number): Montant<'€/an'> =>
	eurosParAn(valeurPourAnnée(PLAFOND_ANNUEL_SECURITE_SOCIALE, année))

export const abattementSécuritéSociale = (année: number): Montant<'€/an'> =>
	fois(plafondSécuritéSociale(année), TAUX_ABATTEMENT_PASS)

export interface CotisationMaladie {
	annuel: Montant<'€/an'>
	mensuel: Montant<'€/mois'>
	prorataAnnéePartielle: O.Option<Montant<'€'>>
}

export interface DécompositionCotisationMaladie extends CotisationMaladie {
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
	const dateAffiliation = situation.dateAffiliation.value
	const dateFinAffiliation = O.getOrUndefined(situation.dateFinAffiliation)
	const annéeCotisation = annéeDeCotisation(dateAffiliation, dateFinAffiliation)

	const salaires = situation.salaires.value
	const autresRevenus = O.getOrElse(situation.autresRevenus, () =>
		eurosParAn(0)
	)
	const assiette = plus(salaires, autresRevenus)

	const baseBrute = moins(assiette, abattementSécuritéSociale(annéeCotisation))
	const base = estNégatif(baseBrute) ? eurosParAn(0) : arrondirÀLEuro(baseBrute)

	const annuel = arrondirÀLEuro(fois(base, TAUX_COTISATION_MALADIE))
	const mensuel = arrondirÀLEuro(toEurosParMois(annuel))

	const joursAffiliation = joursAffiliésDansAnnée(
		dateAffiliation,
		dateFinAffiliation
	)
	const joursAnnée = joursDansAnnée(annéeCotisation)
	const prorataAnnéePartielle =
		joursAffiliation < joursAnnée
			? O.some(
					arrondirÀLEuro(euros((annuel.valeur * joursAffiliation) / joursAnnée))
				)
			: O.none()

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
	}
}

export const calculeCotisationMaladie = (
	situation: SituationFrontalierSuisseValide
): CotisationMaladie => {
	const { annuel, mensuel, prorataAnnéePartielle } =
		décomposeCotisationMaladie(situation)

	return { annuel, mensuel, prorataAnnéePartielle }
}
