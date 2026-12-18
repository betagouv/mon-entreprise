import { pipe } from 'effect'
import * as O from 'effect/Option'
import {
	Evaluation,
	PublicodesExpression,
	serializeUnit,
	Unit,
} from 'publicodes'

import { Montant } from '@/domaine/Montant'
import { euros, eurosParTitreRestaurant } from '@/domaine/MontantPonctuel'
import {
	eurosParAn,
	eurosParHeure,
	eurosParJour,
	eurosParMois,
} from '@/domaine/MontantRecurrent'

export const MontantAdapter = {
	decode: (value: Evaluation, unit?: Unit): O.Option<Montant> => {
		if (value === null || value === undefined || typeof value === 'boolean') {
			return O.none()
		}

		const numberValue = typeof value === 'string' ? parseFloat(value) : value

		if (isNaN(numberValue)) return O.none()

		if (!unit) return O.some(euros(numberValue))

		const formattedUnit = serializeUnit(unit)

		switch (formattedUnit) {
			case '€':
				return O.some(euros(numberValue))
			case '€/an':
				return O.some(eurosParAn(numberValue))
			case '€/mois':
				return O.some(eurosParMois(numberValue))
			case '€/jour':
				return O.some(eurosParJour(numberValue))
			case '€/heure':
				return O.some(eurosParHeure(numberValue))
			case '€/titre-restaurant':
				return O.some(eurosParTitreRestaurant(numberValue))
			default:
				// eslint-disable-next-line no-console
				console.warn(
					`Le montant ${numberValue} est en ${formattedUnit}, ce n’est pas pris en charge.`
				)

				return O.none()
		}
	},
	encode: (valeur: O.Option<Montant>) =>
		pipe(
			valeur,
			O.map((m) => `${m.valeur} ${m.unité}`),
			O.getOrUndefined
		) satisfies PublicodesExpression | undefined,
}
