import * as O from 'effect/Option'

import { Zone } from '@/domaine/publicodes/Zone'

import { usePublicodes } from './usePublicodes'

export const useZoneÉtablissement = (): Zone | undefined => {
	const { contientLaRègle, évalue } = usePublicodes()

	if (!contientLaRègle('établissement . zone')) {
		return undefined
	}

	const { valeur } = évalue<Zone>('établissement . zone')

	return O.getOrUndefined(valeur)
}
