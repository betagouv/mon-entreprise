import { Option } from 'effect'

import { OuiNonInput } from '@/components/conversation/OuiNonInput'
import { MDXDoc } from '@/components/documentation'
import { ComposantQuestionFournie } from '@/components/Simulateur/Questions/ComposantQuestionFournie'
import {
	SituationChoixDuStatut,
	useChoixDuStatut,
} from '@/contextes/choix-du-statut'
import { OuiNon } from '@/domaine/OuiNon'

export const ActivitéRéglementéeQuestion: ComposantQuestionFournie<
	SituationChoixDuStatut
> = () => {
	const { situation, set } = useChoixDuStatut()

	const valeur = Option.getOrUndefined(situation.activitéRéglementée)

	const onChange = (newValue: OuiNon | undefined) =>
		set.activitéRéglementée(newValue as OuiNon)

	return (
		<OuiNonInput id="activité-réglementée" value={valeur} onChange={onChange} />
	)
}

ActivitéRéglementéeQuestion._tag = 'QuestionFournie'
ActivitéRéglementéeQuestion.id = 'activité-réglementée'
ActivitéRéglementéeQuestion.libellé = (t) =>
	t(
		'pages.assistants.choix-statut.questions.activité-réglementée.libellé',
		'Activité réglementée'
	)
ActivitéRéglementéeQuestion.typeRadioGroup = true
ActivitéRéglementéeQuestion.applicable = (
	situation: SituationChoixDuStatut | undefined
) =>
	!!situation &&
	Option.isSome(situation.natureActivité) &&
	situation.natureActivité.value === 'libérale'
ActivitéRéglementéeQuestion.documentation = {
	Documentation: MDXDoc.documentation(
		(langue) => import(`./ActiviteReglementeeDocumentation.${langue}.mdx`)
	),
	références: {
		'Professions libérales réglementées et non réglementées':
			'https://entreprendre.service-public.gouv.fr/vosdroits/F23458',
		'Liste des professions libérales réglementées':
			'https://bpifrance-creation.fr/encyclopedie/trouver-proteger-tester-son-idee/definir-nature-son-activite/liste-professions',
	},
}
// Champ requis mais non utilisé
const ActivitéRéglementéeValeur = () => null
ActivitéRéglementéeQuestion.Valeur = ActivitéRéglementéeValeur
