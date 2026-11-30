import { PublicodesExpression } from 'publicodes'
import { ReactNode, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { styled } from 'styled-components'

import { ForceThemeProvider } from '@/components/utils/DarkModeContext'
import { normalizeRuleName } from '@/components/utils/normalizeRuleName'
import { Lodeom } from '@/contextes/salarié'
import {
	Body,
	BodyWithoutTopMargin,
	Button,
	Grid,
	RotatingChevronIcon,
	Spacing,
	Strong,
} from '@/design-system'
import Montant from '@/pages/simulateurs/lodeom/components/Montant'
import MonthOptions from '@/pages/simulateurs/lodeom/components/MonthOptions'

import { MobileContainer } from './MobileContainer'
import RémunérationInput from './RémunérationInput'

const idPrefix = normalizeRuleName(Lodeom.lodeomDottedName)

type Props = {
	monthName: string
	data: Lodeom.MonthState
	index: number
	onRémunérationChange: (monthIndex: number, rémunérationBrute: number) => void
	onOptionsChange: (monthIndex: number, options: Lodeom.Options) => void
	warningCondition: PublicodesExpression
	warningTooltip: ReactNode
	withRépartitionAndRégularisation?: boolean
	mobileVersion?: boolean
}

export default function RéductionMois({
	monthName,
	data,
	index,
	onRémunérationChange,
	onOptionsChange,
	warningCondition,
	warningTooltip,
	withRépartitionAndRégularisation = true,
	mobileVersion = false,
}: Props) {
	const { t, i18n } = useTranslation()
	const language = i18n.language
	const displayedUnit = '€'
	const [isOptionVisible, setOptionVisible] = useState(false)

	const OptionsButton = () => {
		return (
			<StyledButton
				size="XXS"
				light
				onPress={() => setOptionVisible(!isOptionVisible)}
				aria-describedby="options-description"
				aria-expanded={isOptionVisible}
				aria-controls={`options-${monthName}`}
				aria-label={t(
					'pages.simulateurs.lodeom.options.aria-label',
					'Options pour {{ mois }}',
					{ mois: monthName }
				)}
			>
				{t('Options')}&nbsp;
				<RotatingChevronIcon aria-hidden isOpen={isOptionVisible} />
			</StyledButton>
		)
	}

	const MontantRéduction = () => {
		return (
			<Montant
				id={`${idPrefix}-${monthName}`}
				rémunérationBrute={data.rémunérationBrute}
				réduction={data.réduction.value}
				répartition={data.réduction.répartition}
				displayedUnit={displayedUnit}
				language={language}
				warningCondition={warningCondition}
				warningTooltip={warningTooltip}
				withRépartition={withRépartitionAndRégularisation}
			/>
		)
	}

	const MontantRégularisation = () => {
		return (
			<Montant
				id={`${idPrefix}__régularisation-${monthName}`}
				rémunérationBrute={data.rémunérationBrute}
				réduction={data.régularisation.value}
				répartition={data.régularisation.répartition}
				displayedUnit={displayedUnit}
				language={language}
				withRépartition={withRépartitionAndRégularisation}
			/>
		)
	}

	return mobileVersion ? (
		<MobileContainer>
			<StyledMonth>{monthName}</StyledMonth>
			<GridContainer container spacing={2}>
				<Grid item xs={7} sm={4}>
					<BodyWithoutTopMargin>
						<Strong>
							{t(
								'pages.simulateurs.lodeom.en-tête.rémunération',
								'Rémunération brute'
							)}
						</Strong>
					</BodyWithoutTopMargin>
				</Grid>
				<Grid item xs={5} sm={5}>
					<RémunérationInput
						index={index}
						monthName={monthName}
						rémunérationBrute={data.rémunérationBrute}
						onRémunérationChange={onRémunérationChange}
					/>
				</Grid>
			</GridContainer>

			<Spacing xs />

			<GridContainer container spacing={2}>
				<Grid item>
					<BodyWithoutTopMargin>
						<Strong>
							{t(
								'pages.simulateurs.lodeom.en-tête.exonération',
								'Montant de l’exonération'
							)}
						</Strong>
					</BodyWithoutTopMargin>
				</Grid>
				<Grid item>
					<BodyWithoutTopMargin>
						<MontantRéduction />
					</BodyWithoutTopMargin>
				</Grid>
			</GridContainer>

			{withRépartitionAndRégularisation && (
				<GridContainer container spacing={2}>
					<Grid item>
						<BodyWithoutTopMargin>
							<Strong>
								{t(
									'pages.simulateurs.lodeom.en-tête.régularisation',
									'Régularisation'
								)}
							</Strong>
						</BodyWithoutTopMargin>
					</Grid>
					<Grid item>
						<BodyWithoutTopMargin>
							<MontantRégularisation />
						</BodyWithoutTopMargin>
					</Grid>
				</GridContainer>
			)}

			<GridContainer container>
				<Grid item>
					<OptionsButton />
				</Grid>
			</GridContainer>

			{isOptionVisible && (
				<ForceThemeProvider forceTheme="default">
					<OptionsContainer id={`options-${monthName}`}>
						<MonthOptions
							month={monthName}
							index={index}
							options={data.options}
							onOptionsChange={onOptionsChange}
						/>
					</OptionsContainer>
				</ForceThemeProvider>
			)}
		</MobileContainer>
	) : (
		<>
			<tr>
				<th scope="row">{monthName}</th>
				<td>
					<RémunérationInput
						index={index}
						monthName={monthName}
						rémunérationBrute={data.rémunérationBrute}
						onRémunérationChange={onRémunérationChange}
					/>
				</td>
				<td>
					<MontantRéduction />
				</td>
				{withRépartitionAndRégularisation && (
					<td>
						<MontantRégularisation />
					</td>
				)}
				<td>
					<OptionsButton />
				</td>
			</tr>
			{isOptionVisible && (
				<ForceThemeProvider forceTheme="default">
					<StyledTableRow id={`options-${monthName}`}>
						<td />
						<td colSpan={withRépartitionAndRégularisation ? 4 : 3}>
							<MonthOptions
								month={monthName}
								index={index}
								options={data.options}
								onOptionsChange={onOptionsChange}
							/>
						</td>
					</StyledTableRow>
				</ForceThemeProvider>
			)}
		</>
	)
}

const StyledMonth = styled(Body)`
	font-weight: bold;
	text-transform: capitalize;
	border-bottom: solid 1px ${({ theme }) => theme.colors.bases.primary[100]};
`
const GridContainer = styled(Grid)`
	align-items: baseline;
	justify-content: space-between;
`
const StyledButton = styled(Button)`
	white-space: nowrap;
`
const OptionsContainer = styled.div`
	margin-top: ${({ theme }) => theme.spacings.xs};
	background-color: ${({ theme }) =>
		theme.darkMode
			? theme.colors.extended.dark[600]
			: theme.colors.bases.primary[200]};
	padding: ${({ theme }) => theme.spacings.sm};
`

const StyledTableRow = styled.tr`
	background-color: ${({ theme }) =>
		theme.darkMode
			? theme.colors.extended.dark[600]
			: theme.colors.bases.primary[200]};
	td {
		padding-top: ${({ theme }) => theme.spacings.sm};
		padding-bottom: ${({ theme }) => theme.spacings.sm};
	}
`
