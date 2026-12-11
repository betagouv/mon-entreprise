import * as O from 'effect/Option'

import { Brand } from '@/domaine/Brand'
import { PLAFOND_ANNUEL_SECURITE_SOCIALE } from '@/domaine/ConstantesSociales'

export type AnnéeDeCotisation = Brand<number, 'AnnéeDeCotisation'>
export type AnnéeDeRevenus = Brand<number, 'AnnéeDeRevenus'>

const ÉCART_ENTRE_REVENUS_ET_COTISATION = 2

export const annéeDeCotisationEnCours = (): AnnéeDeCotisation =>
	new Date().getFullYear() as AnnéeDeCotisation

const plafondConnu = (année: number): boolean =>
	Object.hasOwn(PLAFOND_ANNUEL_SECURITE_SOCIALE, année)

export const annéesDeCotisationProposées = (): AnnéeDeCotisation[] => {
	const annéeEnCours = annéeDeCotisationEnCours()
	const annéeSuivante = (annéeEnCours + 1) as AnnéeDeCotisation
	const annéesEnCoursEtPrécédente = [
		annéeEnCours,
		(annéeEnCours - 1) as AnnéeDeCotisation,
	]

	return plafondConnu(annéeSuivante)
		? [annéeSuivante, ...annéesEnCoursEtPrécédente]
		: annéesEnCoursEtPrécédente
}

export const annéeDeCotisationProposée = (
	valeur: unknown
): O.Option<AnnéeDeCotisation> =>
	O.fromNullable(
		annéesDeCotisationProposées().find((année) => année === valeur)
	)

export const annéeDesRevenus = (
	annéeDeCotisation: AnnéeDeCotisation
): AnnéeDeRevenus =>
	(annéeDeCotisation - ÉCART_ENTRE_REVENUS_ET_COTISATION) as AnnéeDeRevenus
