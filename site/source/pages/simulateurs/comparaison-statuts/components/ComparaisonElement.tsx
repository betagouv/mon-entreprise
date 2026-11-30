import { ReactNode } from 'react'
import { styled } from 'styled-components'

import { DocumentationLink } from '@/components/documentation'
import { StatutTag, StatutType } from '@/components/StatutTag'
import { MontantDocumenté, QuantitéDocumentée } from '@/contextes/comparateur'
import { Grid, InfoIcon, StatusCard, Ul } from '@/design-system'
import { arrondirÀLEuro, isMontant, montantToString } from '@/domaine/Montant'
import {
	isMontantRécurrent,
	MontantRécurrent,
} from '@/domaine/MontantRecurrent'
import { arrondirÀLUnité, quantitéToString } from '@/domaine/Quantite'

import WarningTooltip from './WarningTooltip'

type Props = {
	comparaison: Array<{
		statut: StatutType
		valeur?: MontantDocumenté | QuantitéDocumentée
		valeurSecondaire?: MontantDocumenté | QuantitéDocumentée
		footer?: ReactNode
	}>
	convertisseur?: (m: MontantRécurrent) => MontantRécurrent
	displayedUnit?: string
	libellé?: ReactNode | string
	libelléSecondaire?: ReactNode | string
}

export const ComparaisonÉlément = ({
	comparaison,
	convertisseur = (x) => x,
	displayedUnit,
	libellé,
	libelléSecondaire,
}: Props) => {
	const formattedValue = (
		valeur: MontantDocumenté | QuantitéDocumentée
	): string => {
		if (isMontant(valeur)) {
			const valeurConvertie = isMontantRécurrent(valeur)
				? convertisseur(valeur)
				: valeur

			return montantToString(arrondirÀLEuro(valeurConvertie), displayedUnit)
		}

		return quantitéToString(arrondirÀLUnité(valeur), displayedUnit)
	}

	return (
		<Grid container spacing={4} as={Ul}>
			{comparaison.map(
				({ statut, valeur, valeurSecondaire, footer }, index) => {
					const isApplicable = !!valeur

					return (
						<Grid key={index} item as="li" xs={12} lg={12 / comparaison.length}>
							<StatusCard>
								<StatusCard.Étiquette>
									<StatutTag statut={statut} />
								</StatusCard.Étiquette>
								<StatusCard.Titre>
									{!isApplicable && (
										<StyledDiv>
											{/* TODO: traduction */}
											<DisabledLabel>Ne s'applique pas</DisabledLabel>
										</StyledDiv>
									)}
									{isApplicable && (
										<StyledDiv>
											<span>
												{formattedValue(valeur)}
												{libellé && ' '}
												{libellé}
											</span>
											<DocumentationLinkContainer>
												<DocumentationLink vers={valeur.documentation}>
													<InfoIcon />
												</DocumentationLink>
											</DocumentationLinkContainer>
											{valeur.warning && (
												<WarningTooltip tooltip={valeur.warning} />
											)}
										</StyledDiv>
									)}
								</StatusCard.Titre>
								{isApplicable && valeurSecondaire && (
									<StatusCard.ValeurSecondaire>
										{formattedValue(valeurSecondaire)}
										{libelléSecondaire && ' '}
										{libelléSecondaire}
									</StatusCard.ValeurSecondaire>
								)}
								{footer && <StatusCard.Action>{footer}</StatusCard.Action>}
							</StatusCard>
						</Grid>
					)
				}
			)}
		</Grid>
	)
}

const DocumentationLinkContainer = styled.div`
	display: inline-flex;
	align-items: center;
	a {
		display: inline-flex;
		align-items: center;
	}
	&:hover {
		opacity: 0.8;
	}
`

const DisabledLabel = styled.span`
	color: ${({ theme }) => theme.colors.extended.grey[800]}!important;
	font-size: ${({ theme }) => theme.fontSizes.xl};
	font-weight: 700;
	font-style: italic;
	margin: 0 !important;
`

const StyledDiv = styled.div`
	width: 100%;
	display: flex;
	align-items: center;
	column-gap: ${({ theme }) => theme.spacings.xs};
`
