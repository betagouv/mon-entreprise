import { Predicate } from 'effect/Predicate'
import { TFunction } from 'i18next'

import { DocumentationDeQuestion } from '@/components/documentation'
import { Situation } from '@/domaine/Situation'

export type ComposantQuestionFournie<S extends Situation> =
	React.FunctionComponent<{ labelId?: string }> & {
		_tag: 'QuestionFournie'
		id: string
		libellé: (t: TFunction) => string
		typeRadioGroup: boolean
		applicable: Predicate<S | undefined>
		documentation?: DocumentationDeQuestion
	}

export type QuestionFournieDePrécision<S extends Situation> =
	ComposantQuestionFournie<S> & {
		Valeur: React.FunctionComponent
	}

export type GroupeDeQuestionsFournies<S extends Situation> = {
	titre: (t: TFunction) => string
	Réponse?: React.FunctionComponent
	liste: QuestionFournieDePrécision<S>[]
}
