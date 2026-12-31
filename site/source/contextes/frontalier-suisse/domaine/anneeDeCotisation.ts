import * as O from 'effect/Option'

import { Brand } from '@/domaine/Brand'
import { PLAFOND_ANNUEL_SECURITE_SOCIALE } from '@/domaine/ConstantesSociales'

export type AnnéeDeCotisation = Brand<number, 'AnnéeDeCotisation'>
export type AnnéeDeRevenus = Brand<number, 'AnnéeDeRevenus'>

const ÉCART_ENTRE_REVENUS_ET_COTISATION = 2

const annéeEnCours = (): number => new Date().getFullYear()

const plafondConnu = (année: number): boolean =>
	Object.hasOwn(PLAFOND_ANNUEL_SECURITE_SOCIALE, année)

const dernièreAnnéeAuPlafondConnu = (): number =>
	Math.max(...Object.keys(PLAFOND_ANNUEL_SECURITE_SOCIALE).map(Number))

export const annéeDeCotisationParDéfaut = (): AnnéeDeCotisation =>
	Math.min(annéeEnCours(), dernièreAnnéeAuPlafondConnu()) as AnnéeDeCotisation

export const annéesDeCotisationProposées = (): AnnéeDeCotisation[] => {
	const année = annéeEnCours()

	return [année + 1, année, année - 1].filter(
		plafondConnu
	) as AnnéeDeCotisation[]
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
