import { PLAFOND_ANNUEL_SECURITE_SOCIALE } from '@/domaine/ConstantesSociales'

const ÉCART_ENTRE_REVENUS_ET_COTISATION = 2

export const annéeDeSimulation = (): number => new Date().getFullYear()

const plafondConnu = (année: number): boolean =>
	Object.hasOwn(PLAFOND_ANNUEL_SECURITE_SOCIALE, année)

export const annéesDeCotisationProposées = (): number[] => {
	const annéeEnCours = annéeDeSimulation()
	const annéeSuivante = annéeEnCours + 1
	const annéesEnCoursEtPrécédente = [annéeEnCours, annéeEnCours - 1]

	return plafondConnu(annéeSuivante)
		? [annéeSuivante, ...annéesEnCoursEtPrécédente]
		: annéesEnCoursEtPrécédente
}

export const annéeDesRevenus = (annéeDeCotisation: number): number =>
	annéeDeCotisation - ÉCART_ENTRE_REVENUS_ET_COTISATION
