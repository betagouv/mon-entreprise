const ÉCART_ENTRE_REVENUS_ET_COTISATION = 2

export const annéeDeSimulation = (): number => new Date().getFullYear()

export const annéeDeCotisation = (
	dateAffiliation: Date,
	dateFinAffiliation?: Date
): number => {
	const minimum = dateAffiliation.getFullYear()
	const maximum = dateFinAffiliation?.getFullYear() ?? Infinity

	return Math.min(Math.max(annéeDeSimulation(), minimum), maximum)
}

export const annéeDesRevenus = (annéeDeCotisation: number): number =>
	annéeDeCotisation - ÉCART_ENTRE_REVENUS_ET_COTISATION
