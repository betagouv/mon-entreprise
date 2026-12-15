import { Option } from 'effect'
import { Key } from 'react'
import { useTranslation } from 'react-i18next'

import { MDXDoc } from '@/components/documentation'
import { ComposantQuestionFournie } from '@/components/Simulateur/Questions/ComposantQuestionFournie'
import {
	SituationChoixDuStatut,
	TypeActivité,
	useChoixDuStatut,
} from '@/contextes/choix-du-statut'
import { RadioChoiceGroup } from '@/design-system'

export const TypeActivitéQuestion: ComposantQuestionFournie<
	SituationChoixDuStatut
> = () => {
	const { t } = useTranslation()
	const { situation, set } = useChoixDuStatut()

	const valeur = Option.getOrUndefined(situation.typeActivité)

	const onChange = (newValue: Key) => set.typeActivité(newValue as TypeActivité)

	const options = [
		{
			key: 'vente',
			value: 'vente',
			label: t(
				'pages.assistants.choix-statut.questions.activité-type.vente.label',
				'Vente de biens, restauration ou hébergement (BIC ventes)'
			),
		},
		{
			key: 'service',
			value: 'service',
			label: t(
				'pages.assistants.choix-statut.questions.activité-type.service.label',
				'Prestation de service (BIC prestations)'
			),
		},
	]

	return (
		<RadioChoiceGroup value={valeur} onChange={onChange} options={options} />
	)
}

TypeActivitéQuestion._tag = 'QuestionFournie'
TypeActivitéQuestion.id = 'activité-type'
TypeActivitéQuestion.libellé = (t) =>
	t(
		'pages.assistants.choix-statut.questions.activité-type.libellé',
		'Type d’activité'
	)
TypeActivitéQuestion.typeRadioGroup = true
TypeActivitéQuestion.applicable = (
	situation: SituationChoixDuStatut | undefined
) =>
	!!situation &&
	Option.isSome(situation.natureActivité) &&
	(situation.natureActivité.value === 'artisanale' ||
		situation.natureActivité.value === 'commerciale')
TypeActivitéQuestion.documentation = {
	Documentation: MDXDoc.documentation(
		(langue) => import(`./TypeActiviteDocumentation.${langue}.mdx`)
	),
	références: {
		'Achat/vente de biens':
			'https://www.impots.gouv.fr/professionnel/achatvente-de-biens',
		'Prestations entre assujettis':
			'https://www.impots.gouv.fr/professionnel/prestations-entre-assujettis',
	},
}
// Champ requis mais non utilisé
const TypeActivitéValeur = () => null
TypeActivitéQuestion.Valeur = TypeActivitéValeur
