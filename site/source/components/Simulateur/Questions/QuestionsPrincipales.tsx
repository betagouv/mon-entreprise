import { useTranslation } from 'react-i18next'
import { styled } from 'styled-components'

import { ArrowRightIcon, Body, Button } from '@/design-system'
import { Situation } from '@/domaine/Situation'
import { Question } from '@/hooks/useQuestionsEditorialisees'

import { BoutonReset } from '../Boutons/BoutonReset'
import { QuestionCourante } from './QuestionCourante'

type Props<S extends Situation> = {
	questions: Question<S>[]
	onPréciser?: () => void
	onReset: () => void
}

export const QuestionsPrincipales = <S extends Situation = Situation>({
	questions,
	onPréciser,
	onReset,
}: Props<S>) => {
	const { t } = useTranslation()

	return (
		<Container>
			<QuestionCourante questions={questions} />

			{onPréciser ? (
				<StyledDiv>
					<Body>
						{t(
							'components.simulateur.zone-de-saisie.situation.questions-principales.texte',
							'Pour une meilleure simulation, vous pouvez préciser votre situation.'
						)}
					</Body>
					<Button size="XS" color="secondary" onPress={onPréciser}>
						{t(
							'components.simulateur.zone-de-saisie.situation.questions-principales.bouton',
							'Préciser votre situation'
						)}
						<ArrowRightIcon />
					</Button>
				</StyledDiv>
			) : (
				<StyledDiv>
					<BoutonReset onReset={onReset} />
				</StyledDiv>
			)}
		</Container>
	)
}

const Container = styled.div`
	height: calc(100% - 4rem);
	display: flex;
	flex-direction: column;
	justify-content: space-between;
`

const StyledDiv = styled.div`
	border-top: solid 1px ${({ theme }) => theme.colors.extended.grey[300]};
	margin-top: ${({ theme }) => theme.spacings.lg};
`
