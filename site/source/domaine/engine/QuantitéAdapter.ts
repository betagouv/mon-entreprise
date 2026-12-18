import { pipe } from 'effect'
import { join, map } from 'effect/Array'
import * as O from 'effect/Option'
import { split } from 'effect/String'
import {
	Evaluation,
	PublicodesExpression,
	serializeUnit,
	Unit,
} from 'publicodes'

import { quantité, Quantité } from '@/domaine/Quantite'

export const QuantitéAdapter = {
	decode: (value: Evaluation, unit?: Unit): O.Option<Quantité> => {
		if (value === null || value === undefined || typeof value === 'boolean') {
			return O.none()
		}

		const numberValue = typeof value === 'string' ? parseFloat(value) : value

		if (isNaN(numberValue)) return O.none()

		const formattedUnit = unit && serializeUnit(unit, 2, unitFormatter)

		if (!formattedUnit) {
			return O.none()
		}

		return O.some(quantité(numberValue, formattedUnit))
	},
	encode: (valeur: O.Option<Quantité>) =>
		pipe(
			valeur,
			O.map((q) =>
				q.unité === '%' ? `${q.valeur}${q.unité}` : `${q.valeur} ${q.unité}`
			),
			O.getOrUndefined
		) satisfies PublicodesExpression | undefined,
}

const unitFormatter = (unit: string, count: number): string => {
	const unitToPluralize = [
		'heure',
		'jour',
		'jour ouvré',
		'trimestre civil',
		'année civile',
		'employé',
	]
	if (unitToPluralize.includes(unit) && count > 1) {
		return pipe(
			unit,
			split(' '),
			map((word) => `${word}s`),
			join(' ')
		)
	}

	return unit
}
