import { Option } from 'effect'
import { TFunction } from 'i18next'
import { Key } from 'react'
import { useTranslation } from 'react-i18next'

import { MDXDoc } from '@/components/documentation'
import { ComposantQuestionFournie } from '@/components/Simulateur/Questions/ComposantQuestionFournie'
import {
	NatureActivité,
	SituationChoixDuStatut,
	useChoixDuStatut,
} from '@/contextes/choix-du-statut'
import { RadioChoiceGroup } from '@/design-system'

export const NatureActivitéQuestion: ComposantQuestionFournie<
	SituationChoixDuStatut
> = () => {
	const { t } = useTranslation()
	const { situation, set } = useChoixDuStatut()

	const valeur = Option.getOrUndefined(situation.natureActivité)

	const onChange = (newValue: Key) =>
		set.natureActivité(newValue as NatureActivité)

	const options = [
		{
			key: 'artisanale',
			value: 'artisanale',
			label: t(
				'pages.assistants.choix-statut.questions.activité-nature.artisanale.label',
				'Artisanale'
			),
		},
		{
			key: 'commerciale',
			value: 'commerciale',
			label: t(
				'pages.assistants.choix-statut.questions.activité-nature.commerciale.label',
				'Commerciale'
			),
		},
		{
			key: 'libérale',
			value: 'libérale',
			label: t(
				'pages.assistants.choix-statut.questions.activité-nature.libérale.label',
				'Libérale'
			),
		},
	]

	return (
		<RadioChoiceGroup value={valeur} onChange={onChange} options={options} />
	)
}

NatureActivitéQuestion._tag = 'QuestionFournie'
NatureActivitéQuestion.id = 'activité-nature'
NatureActivitéQuestion.libellé = (t: TFunction) =>
	t(
		'pages.assistants.choix-statut.questions.activité-nature.libellé',
		'Activité principale'
	)
NatureActivitéQuestion.typeRadioGroup = true
NatureActivitéQuestion.applicable = () => true
NatureActivitéQuestion.documentation = {
	Documentation: MDXDoc.documentation(
		(langue) => import(`./NatureActiviteDocumentation.${langue}.mdx`)
	),
	références: {
		'Création d’entreprise : déterminer la nature de l’activité d’une entreprise':
			'https://entreprendre.service-public.gouv.fr/vosdroits/F32887',
	},
}
// Champ requis mais non utilisé
const NatureActivitéValeur = () => null
NatureActivitéQuestion.Valeur = NatureActivitéValeur
