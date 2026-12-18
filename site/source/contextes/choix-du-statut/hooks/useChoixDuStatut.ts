import * as O from 'effect/Option'
import { RègleModèleSocial } from 'modele-social'
import { Evaluation } from 'publicodes'
import { useDispatch, useSelector } from 'react-redux'

import { decodeValue } from '@/domaine/engine/PublicodesAdapter'
import { OuiNon } from '@/domaine/OuiNon'
import { enregistreLaRéponseÀLaQuestion } from '@/store/actions/actions'
import { situationSelector } from '@/store/selectors/simulation/situation/situation.selector'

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
	const situationRenseignée = useSelector(situationSelector)

	const valeurRenseignée = <T>(règle: RègleModèleSocial): O.Option<T> =>
		decodeValue(situationRenseignée[règle] as Evaluation) as O.Option<T>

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
