import { Option } from 'effect'
import { Key, useCallback } from 'react'
import { styled } from 'styled-components'

import { ComposantQuestionFournie } from '@/components/Simulateur/Questions/ComposantQuestionFournie'
import {
	annéeDeCotisationProposée,
	annéesDeCotisationProposées,
	SituationFrontalierSuisse,
	useFrontalierSuisse,
} from '@/contextes/frontalier-suisse'
import { SelectChoiceGroup } from '@/design-system'

export const AnnéeCotisationQuestion: ComposantQuestionFournie<
	SituationFrontalierSuisse
> = ({ labelId }: { labelId?: string }) => {
	const { situation, set } = useFrontalierSuisse()

	const handleChange = useCallback(
		(année: Key) =>
			Option.map(annéeDeCotisationProposée(Number(année)), set.annéeCotisation),
		[set]
	)

	const options = annéesDeCotisationProposées().map((année) => ({
		key: String(année),
		value: String(année),
		label: String(année),
	}))

	return (
		<ChampAjustéAuContenu>
			<SelectChoiceGroup
				id="annee-cotisation"
				aria={{ labelledby: labelId }}
				value={String(situation.annéeCotisation)}
				onChange={handleChange}
				options={options}
			/>
		</ChampAjustéAuContenu>
	)
}

const ChampAjustéAuContenu = styled.div`
	width: fit-content;
`

const ValeurAnnéeCotisation = () => {
	const { situation } = useFrontalierSuisse()

	return situation.annéeCotisation
}

AnnéeCotisationQuestion._tag = 'QuestionFournie'
AnnéeCotisationQuestion.id = 'annee-cotisation'
AnnéeCotisationQuestion.libellé = (t) =>
	t(
		'pages.simulateurs.cotisation-maladie-frontalier-suisse.questions.année-cotisation.libellé',
		'Année de cotisation'
	)
AnnéeCotisationQuestion.typeRadioGroup = false
AnnéeCotisationQuestion.applicable = () => true
AnnéeCotisationQuestion.Valeur = ValeurAnnéeCotisation
