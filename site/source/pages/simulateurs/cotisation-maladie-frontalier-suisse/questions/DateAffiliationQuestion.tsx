import * as O from 'effect/Option'
import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'

import { ComposantQuestionFournie } from '@/components/Simulateur/Questions/ComposantQuestionFournie'
import {
	dateAffiliationAdmise,
	datesAffiliationCohérentes,
	PREMIÈRE_DATE_AFFILIATION_ADMISE,
	SituationFrontalierSuisse,
	useFrontalierSuisse,
} from '@/contextes/frontalier-suisse'
import { DateField, ValeurDate } from '@/design-system'
import { LOCALE_PAR_LANGUE, parseLangue } from '@/locales/langue'

export const DateAffiliationQuestion: ComposantQuestionFournie<
	SituationFrontalierSuisse
> = ({ labelId }: { labelId?: string }) => {
	const { situation, set } = useFrontalierSuisse()
	const { t, i18n } = useTranslation()

	const validationDateAffiliation = (date: Date): O.Option<string> => {
		if (!dateAffiliationAdmise(date)) {
			return O.some(
				t(
					'pages.simulateurs.cotisation-maladie-frontalier-suisse.questions.date-affiliation.erreur-trop-ancienne',
					'La date de début d’affiliation ne peut pas être antérieure au {{date}}.',
					{
						date: PREMIÈRE_DATE_AFFILIATION_ADMISE.toLocaleDateString(
							LOCALE_PAR_LANGUE[parseLangue(i18n.language)]
						),
						interpolation: { escapeValue: false },
					}
				)
			)
		}

		return datesAffiliationCohérentes({
			...situation,
			dateAffiliation: O.some(date),
		})
			? O.none()
			: O.some(
					t(
						'pages.simulateurs.cotisation-maladie-frontalier-suisse.questions.date-affiliation.erreur',
						'La date de début d’affiliation doit être antérieure à la date de fin.'
					)
				)
	}

	const handleChange = useCallback(
		(date: Date | undefined) => set.dateAffiliation(O.fromNullable(date)),
		[set]
	)

	return (
		<DateField
			id="date-affiliation"
			aria-labelledby={labelId}
			defaultSelected={O.getOrUndefined(situation.dateAffiliation)}
			onChange={handleChange}
			validation={validationDateAffiliation}
		/>
	)
}

DateAffiliationQuestion._tag = 'QuestionFournie'
DateAffiliationQuestion.id = 'date-affiliation'
DateAffiliationQuestion.libellé = (t) =>
	t(
		'pages.simulateurs.cotisation-maladie-frontalier-suisse.questions.date-affiliation.libellé',
		'Date de début d’affiliation'
	)
DateAffiliationQuestion.typeRadioGroup = false
const ValeurDateAffiliation = () => {
	const { situation } = useFrontalierSuisse()

	return <ValeurDate date={O.getOrUndefined(situation.dateAffiliation)} />
}

DateAffiliationQuestion.applicable = () => true
DateAffiliationQuestion.Valeur = ValeurDateAffiliation
