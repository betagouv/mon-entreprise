import { pipe } from 'effect'
import { isNumber } from 'effect/Number'
import * as O from 'effect/Option'
import { isBoolean } from 'effect/Predicate'
import * as R from 'effect/Record'
import Engine, {
	ASTNode,
	EvaluatedNode,
	Evaluation,
	PublicodesExpression,
} from 'publicodes'

import {
	isIsoDate,
	isoDateToPublicodesDate,
	isPublicodesStandardDate,
	publicodesDateToIsoDate,
} from '@/domaine/Date'
import { MontantAdapter } from '@/domaine/engine/MontantAdapter'
import { OuiNonAdapter } from '@/domaine/engine/OuiNonAdapter'
import { isMontant, Montant } from '@/domaine/Montant'
import { isOuiNon } from '@/domaine/OuiNon'
import { isQuantité, Quantité } from '@/domaine/Quantite'

import { QuantitéAdapter } from './QuantitéAdapter'

export type ValeurPublicodes = string | Montant | Quantité | number

const decode = (node: EvaluatedNode): O.Option<ValeurPublicodes> =>
	decodeValue(node.nodeValue, node.unit)

export const decodeValue = (
	value: Evaluation,
	unit?: EvaluatedNode['unit']
): O.Option<ValeurPublicodes> => {
	if (value === null || value === undefined) {
		return O.none()
	}

	if (isBoolean(value)) {
		return OuiNonAdapter.decode(value)
	}

	if (typeof value === 'string') {
		if (isPublicodesStandardDate(value)) {
			return O.some(publicodesDateToIsoDate(value))
		}

		const match = value.match(/^'(.*)'$/)
		if (match) {
			return O.some(match[1])
		}

		return O.some(value)
	}

	if (typeof value === 'number') {
		if (unit?.numerators.includes('€')) {
			return MontantAdapter.decode(value, unit)
		}

		if (unit?.denominators.length || unit?.numerators.length) {
			return QuantitéAdapter.decode(value, unit)
		}

		return O.some(value)
	}

	// eslint-disable-next-line no-console
	console.warn('Incapable de décoder', value)

	return O.none()
}

const encode = (
	optionalValeur: O.Option<ValeurPublicodes>
): PublicodesExpression | undefined => {
	if (O.isNone(optionalValeur)) {
		return undefined
	}

	const valeur = O.getOrUndefined(optionalValeur) as ValeurPublicodes

	if (isOuiNon(valeur)) {
		return valeur
	}

	if (isMontant(valeur)) {
		return MontantAdapter.encode(optionalValeur as O.Some<Montant>)
	}

	if (isQuantité(valeur)) {
		return QuantitéAdapter.encode(optionalValeur as O.Some<Quantité>)
	}

	if (isNumber(valeur)) return valeur

	if (isIsoDate(valeur)) {
		return isoDateToPublicodesDate(valeur)
	}

	return `'${valeur}'`
}

export const PublicodesAdapter = { decode, encode }

export const decodeSuggestions = <T extends ValeurPublicodes>(
	suggestions: Record<string, ASTNode>,
	engine: Engine
): Record<string, T> =>
	pipe(
		suggestions,
		R.map((node) => pipe(engine.evaluate(node), PublicodesAdapter.decode)),
		R.filter(O.isSome),
		R.map(O.getOrThrow)
	) as Record<string, T>

/**
 * Décode l'attribut Publicodes "arrondi" qui peut :
 * - être absent
 * - valoir "oui"
 * - valoir "1 décimale"
 * - valoir "X décimales" avec X un nombre > 1
 */
export const decodeArrondi = (
	arrondiPublicodes?: string
): number | undefined => {
	if (arrondiPublicodes === 'oui') {
		return 0
	}

	const regExpMatch = arrondiPublicodes?.match(/^(\d+) décimales?$/)
	if (regExpMatch) {
		return +regExpMatch[1]
	}
}
