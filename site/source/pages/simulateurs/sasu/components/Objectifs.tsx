import { styled } from 'styled-components'

import { Condition } from '@/components/EngineValue/Condition'
import PeriodSwitch from '@/components/PeriodSwitch'
import { SimulationGoal, SimulationGoals } from '@/components/Simulation'
import { Grid } from '@/design-system'

export const Objectifs = () => {
	const conditionAffichageSalaireNetEtDividendesNet = {
		'toutes ces conditions': [
			'assimilé salarié . rémunération . nette . à payer avant impôt > 0',
			'assimilé salarié . dividendes . nets > 0',
		],
	}

	return (
		<SimulationGoals>
			<PeriodSwitch />

			<GridContainer container>
				<GridItem item xs={12} xl={6}>
					<SimulationGoal dottedName="assimilé salarié . rémunération . totale" />
					<SimulationGoal
						editable={false}
						small
						dottedName="assimilé salarié . cotisations"
					/>
					<Condition expression={conditionAffichageSalaireNetEtDividendesNet}>
						<SimulationGoal
							dottedName="assimilé salarié . rémunération . nette . à payer avant impôt"
							editable={false}
						/>
					</Condition>
				</GridItem>

				<DividendesGridItem item xs={12} xl={6}>
					<SimulationGoal dottedName="assimilé salarié . dividendes" />
					<SimulationGoal
						editable={false}
						small
						dottedName="assimilé salarié . dividendes . prélèvements sociaux"
					/>
					<Condition expression={conditionAffichageSalaireNetEtDividendesNet}>
						<SimulationGoal
							dottedName="assimilé salarié . dividendes . nets"
							editable={false}
						/>
					</Condition>
				</DividendesGridItem>
			</GridContainer>

			<SimulationGoal dottedName="assimilé salarié . rémunération . nette . avec dividendes" />
			<SimulationGoal
				small
				editable={false}
				dottedName="assimilé salarié . rémunération . impôt . avec dividendes"
			/>
			<SimulationGoal dottedName="assimilé salarié . rémunération . nette . après impôt . avec dividendes" />
		</SimulationGoals>
	)
}

const GridContainer = styled(Grid)`
	@media (min-width: ${({ theme }) => theme.breakpointsWidth.xl}) {
		/* Supprime la largeur maximale imposée par SimulationGoals */
		&& {
			max-width: unset;
		}
	}
`

const GridItem = styled(Grid)`
	display: flex;
	flex-direction: column;
	justify-content: space-between;
`

const DividendesGridItem = styled(GridItem)`
	@media (max-width: ${({ theme }) => theme.breakpointsWidth.xl}) {
		border-top: solid 1px ${({ theme }) => theme.colors.extended.grey[300]};
		border-bottom: solid 1px ${({ theme }) => theme.colors.extended.grey[300]};
		padding-top: ${({ theme }) => theme.spacings.lg};
	}
`
