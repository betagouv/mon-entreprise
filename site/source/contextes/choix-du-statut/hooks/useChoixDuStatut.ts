import * as O from 'effect/Option'
import { RègleModèleSocial } from 'modele-social'
import { useDispatch } from 'react-redux'

import { OuiNon } from '@/domaine/OuiNon'
import { usePublicodes } from '@/hooks/usePublicodes'
import { enregistreLaRéponseÀLaQuestion } from '@/store/actions/actions'

import {
	NatureActivité,
	SituationChoixDuStatut,
	TypeActivité,
} from '../domaine/situation'

const NATURE_ACTIVITÉ = 'entreprise . activité . nature'
const TYPE_ACTIVITÉ = 'entreprise . activités . service ou vente'
const ACTIVITÉ_RÉGLEMENTÉE =
	'entreprise . activité . nature . libérale . réglementée'

export const useChoixDuStatut = () => {
	const dispatch = useDispatch()
	const { évalue } = usePublicodes()

	const valeurRenseignée = <T>(règle: RègleModèleSocial): O.Option<T> => {
		const { valeur, parDéfaut } = évalue(règle)

		return parDéfaut ? O.none() : (valeur as O.Option<T>)
	}

	const situation = {
		_tag: 'Situation',
		_type: 'choix-du-statut',
		natureActivité: valeurRenseignée<NatureActivité>(NATURE_ACTIVITÉ),
		typeActivité: valeurRenseignée<TypeActivité>(TYPE_ACTIVITÉ),
		activitéRéglementée: valeurRenseignée<OuiNon>(ACTIVITÉ_RÉGLEMENTÉE),
	} satisfies SituationChoixDuStatut

	const set = {
		natureActivité: (nature: NatureActivité) =>
			dispatch(enregistreLaRéponseÀLaQuestion(NATURE_ACTIVITÉ, nature)),
		typeActivité: (type: TypeActivité) =>
			dispatch(enregistreLaRéponseÀLaQuestion(TYPE_ACTIVITÉ, type)),
		activitéRéglementée: (activitéRéglementée: OuiNon) =>
			dispatch(
				enregistreLaRéponseÀLaQuestion(
					ACTIVITÉ_RÉGLEMENTÉE,
					activitéRéglementée
				)
			),
	}

	return {
		situation,
		set,
	}
}
