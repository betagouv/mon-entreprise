import { QuestionFournie } from '@/components/Simulateur/Questions/QuestionFournie'
import {
	estActivitéComplétée,
	useChoixDuStatut,
} from '@/contextes/choix-du-statut'

import Layout from './_components/Layout'
import Navigation from './_components/Navigation'
import { ActivitéRéglementéeQuestion } from './_components/questions/ActiviteReglementeeQuestion'
import { NatureActivitéQuestion } from './_components/questions/NatureActiviteQuestion'
import { TypeActivitéQuestion } from './_components/questions/TypeActiviteQuestion'

export const Activité = () => {
	const { situation } = useChoixDuStatut()

	const isComplete = estActivitéComplétée(situation)

	return (
		<Layout>
			<QuestionFournie Question={NatureActivitéQuestion} />

			{TypeActivitéQuestion.applicable(situation) && (
				<QuestionFournie Question={TypeActivitéQuestion} />
			)}

			{ActivitéRéglementéeQuestion.applicable(situation) && (
				<QuestionFournie Question={ActivitéRéglementéeQuestion} />
			)}

			<Navigation currentStepIsComplete={isComplete} />
		</Layout>
	)
}
