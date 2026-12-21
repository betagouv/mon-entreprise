const MILLISECONDES_PAR_JOUR = 1000 * 60 * 60 * 24

const enUTC = (date: Date): number =>
	Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())

export const joursDansAnnée = (année: number): number =>
	(Date.UTC(année + 1, 0, 1) - Date.UTC(année, 0, 1)) / MILLISECONDES_PAR_JOUR

export const joursAffiliésDansAnnée = (
	année: number,
	dateAffiliation?: Date,
	dateFinAffiliation?: Date
): number => {
	const débutAnnée = Date.UTC(année, 0, 1)
	const finAnnée = Date.UTC(année, 11, 31)

	const début = Math.max(
		dateAffiliation ? enUTC(dateAffiliation) : débutAnnée,
		débutAnnée
	)
	const fin = Math.min(
		dateFinAffiliation ? enUTC(dateFinAffiliation) : finAnnée,
		finAnnée
	)

	return Math.max(0, Math.round((fin - début) / MILLISECONDES_PAR_JOUR) + 1)
}

export type PériodeAffiliée =
	| { _tag: 'AnnéeComplète' }
	| { _tag: 'Depuis'; début: Date }
	| { _tag: 'JusquAu'; fin: Date }
	| { _tag: 'Entre'; début: Date; fin: Date }
	| { _tag: 'TerminéeAvant'; fin: Date }
	| { _tag: 'CommenceAprès'; début: Date }

export type HorsDeLAnnée = Extract<
	PériodeAffiliée,
	{ _tag: 'TerminéeAvant' | 'CommenceAprès' }
>

export const estHorsDeLAnnée = (
	période: PériodeAffiliée
): période is HorsDeLAnnée =>
	période._tag === 'TerminéeAvant' || période._tag === 'CommenceAprès'

export const périodeAffiliéeDansAnnée = (
	année: number,
	dateAffiliation?: Date,
	dateFinAffiliation?: Date
): PériodeAffiliée => {
	if (dateFinAffiliation && dateFinAffiliation.getFullYear() < année) {
		return { _tag: 'TerminéeAvant', fin: dateFinAffiliation }
	}
	if (dateAffiliation && dateAffiliation.getFullYear() > année) {
		return { _tag: 'CommenceAprès', début: dateAffiliation }
	}

	const début =
		dateAffiliation && dateAffiliation > new Date(année, 0, 1)
			? dateAffiliation
			: undefined
	const fin =
		dateFinAffiliation && dateFinAffiliation < new Date(année, 11, 31)
			? dateFinAffiliation
			: undefined

	if (début && fin) {
		return { _tag: 'Entre', début, fin }
	}
	if (début) {
		return { _tag: 'Depuis', début }
	}
	if (fin) {
		return { _tag: 'JusquAu', fin }
	}

	return { _tag: 'AnnéeComplète' }
}
