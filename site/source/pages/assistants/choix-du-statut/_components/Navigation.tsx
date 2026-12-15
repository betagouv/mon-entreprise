import { Trans } from 'react-i18next'
import { styled } from 'styled-components'

import { TrackPage } from '@/components/PianoAnalytics'
import { Button, Grid, Spacing } from '@/design-system'

import {
	useCurrentStep,
	useNextStep,
	usePreviousStep,
	useStepPaths,
	type Statuts,
} from './useSteps'

export default function Navigation({
	currentStepIsComplete,
	onPreviousStep, // TODO : prefer resetOnLeave
	assistantIsCompleted = false,
}: {
	currentStepIsComplete: boolean
	onPreviousStep?: () => void
	assistantIsCompleted?: false | Statuts
}) {
	const nextStep = useNextStep()
	const currentStep = useCurrentStep()
	const previousStep = usePreviousStep()
	const { toStep, toResult } = useStepPaths()

	return (
		<>
			<TrackPage chapter3="pas_a_pas" name={currentStep} />
			<Spacing xs />
			<StyledNavigation>
				<Grid
					container
					spacing={2}
					style={{
						flexWrap: 'wrap-reverse',
					}}
				>
					<Grid item xs={12} sm="auto">
						<Button
							light
							size="MD"
							color={'secondary'}
							to={toStep(previousStep)}
							onPress={onPreviousStep}
						>
							<span aria-hidden>←</span> <Trans>Précédent</Trans>
						</Button>
					</Grid>
					{nextStep && !assistantIsCompleted && (
						<Grid item xs={12} sm="auto">
							<Button
								size="MD"
								to={toStep(nextStep)}
								isDisabled={!currentStepIsComplete}
							>
								<Trans>Enregistrer et continuer</Trans>{' '}
								<span aria-hidden>→</span>
							</Button>
						</Grid>
					)}
					{assistantIsCompleted && (
						<Grid item xs={12} sm="auto">
							<Button to={toResult(assistantIsCompleted)}>
								<Trans>Enregistrer et voir le résultat</Trans>{' '}
								<span aria-hidden>→</span>
							</Button>
						</Grid>
					)}
				</Grid>
			</StyledNavigation>
			<Shadow />
		</>
	)
}

const StyledNavigation = styled.div`
	display: flex;
	align-items: center;
	height: fit-content;
	position: sticky;
	padding: ${({ theme }) => theme.spacings.lg} 1rem;
	margin: 0 -1rem;
	bottom: 0;
	background: ${({ theme }) =>
		theme.darkMode
			? theme.colors.extended.dark[800]
			: theme.colors.extended.grey[100]};
	z-index: 2;
`

const Shadow = styled.div`
	z-index: 1;
	position: sticky;
	bottom: 30px;
	transform: translateY(-200%);
	clip-path: inset(-5px 0px -5px -5px);
	height: 25px;
	padding: 0;
	margin: 0;
	background: transparent;
	box-shadow: ${({ theme }) =>
		theme.darkMode ? theme.elevationsDarkMode[6] : theme.elevations[6]};
`
