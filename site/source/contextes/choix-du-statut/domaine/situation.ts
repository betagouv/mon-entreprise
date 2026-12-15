import * as O from 'effect/Option'

import { OuiNon } from '@/domaine/OuiNon'
import { Situation } from '@/domaine/Situation'

export type NatureActivité = 'artisanale' | 'commerciale' | 'libérale'

export type TypeActivité = 'vente' | 'service'

export interface SituationChoixDuStatut extends Situation {
	_type: 'choix-du-statut'
	natureActivité: O.Option<NatureActivité>
	typeActivité: O.Option<TypeActivité>
	activitéRéglementée: O.Option<OuiNon>
}

export const estActivitéComplétée = (
	situation: SituationChoixDuStatut
): boolean => {
	if (O.isNone(situation.natureActivité)) {
		return false
	}

	if (
		situation.natureActivité.value === 'artisanale' ||
		situation.natureActivité.value === 'commerciale'
	) {
		return O.isSome(situation.typeActivité)
	}

	if (situation.natureActivité.value === 'libérale') {
		return O.isSome(situation.activitéRéglementée)
	}

	return false
}
