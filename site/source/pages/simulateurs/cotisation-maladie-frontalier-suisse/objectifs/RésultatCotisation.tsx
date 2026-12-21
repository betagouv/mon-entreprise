import { Option } from 'effect'
import { useTranslation } from 'react-i18next'

import { ObjectifDeSimulation } from '@/components/Simulation/ObjectifDeSimulation'
import {
	décomposeCotisationMaladie,
	PériodeAffiliée,
	SituationFrontalierSuisseValide,
} from '@/contextes/frontalier-suisse'
import {
	CircledInfoIcon,
	Link,
	Message,
	useFormatDeDate,
} from '@/design-system'
import { useSitePaths } from '@/hooks/useSitePaths'

export const RésultatCotisation = ({
	situation,
}: {
	situation: SituationFrontalierSuisseValide
}) => {
	const { t } = useTranslation()
	const { absoluteSitePaths } = useSitePaths()

	const cotisation = décomposeCotisationMaladie(situation)
	const { annéeCotisation, annéeRevenus } = cotisation

	const documentationUrl =
		absoluteSitePaths.simulateurs['cotisation-maladie-frontalier-suisse'] +
		'/documentation'
	const lienVersLaDocumentation = (libellé: string) => (
		<Link to={documentationUrl}>{libellé}</Link>
	)
	const annéePartielle = Option.isSome(cotisation.prorataAnnéePartielle)

	return (
		<>
			<Message type="primary" icon={<CircledInfoIcon />} mini>
				{t(
					'pages.simulateurs.cotisation-maladie-frontalier-suisse.résultat.estimation',
					'Estimation d’après vos revenus {{annéeRevenus}}, applicable à votre cotisation maladie {{annéeCotisation}}.',
					{ annéeRevenus, annéeCotisation }
				)}
			</Message>
			{Option.match(cotisation.prorataAnnéePartielle, {
				onNone: () => (
					<ObjectifDeSimulation
						id="frontalier-suisse-cotisation-annuelle"
						titre={lienVersLaDocumentation(
							t(
								'pages.simulateurs.cotisation-maladie-frontalier-suisse.résultat.annuel',
								'Cotisation annuelle'
							)
						)}
						valeur={Option.some(cotisation.parAn)}
					/>
				),
				onSome: (cotisationDeLAnnée) => (
					<>
						<ObjectifDeSimulation
							id="frontalier-suisse-cotisation-annee-partielle"
							titre={lienVersLaDocumentation(
								t(
									'pages.simulateurs.cotisation-maladie-frontalier-suisse.résultat.année-partielle',
									'Cotisation {{année}}',
									{ année: annéeCotisation }
								)
							)}
							sousTitre={
								<DescriptionPériode
									période={cotisation.périodeAffiliée}
									année={annéeCotisation}
								/>
							}
							valeur={Option.some(cotisationDeLAnnée)}
						/>
						<ObjectifDeSimulation
							id="frontalier-suisse-cotisation-annee-pleine"
							titre={lienVersLaDocumentation(
								t(
									'pages.simulateurs.cotisation-maladie-frontalier-suisse.résultat.année-pleine',
									'Cotisation en année pleine'
								)
							)}
							valeur={Option.some(cotisation.parAn)}
							small
						/>
					</>
				),
			})}
			<ObjectifDeSimulation
				id="frontalier-suisse-cotisation-mensuelle"
				titre={lienVersLaDocumentation(
					t(
						'pages.simulateurs.cotisation-maladie-frontalier-suisse.résultat.mensuel',
						'Cotisation mensuelle'
					)
				)}
				valeur={Option.some(cotisation.parMois)}
				small={annéePartielle}
			/>
		</>
	)
}

const DescriptionPériode = ({
	période,
	année,
}: {
	période: PériodeAffiliée
	année: number
}) => {
	const { t } = useTranslation()
	const formatDeDate = useFormatDeDate()

	switch (période._tag) {
		case 'Entre':
			return t(
				'pages.simulateurs.cotisation-maladie-frontalier-suisse.résultat.prorata.période',
				'du {{début}} au {{fin}}',
				{
					début: formatDeDate(période.début),
					fin: formatDeDate(période.fin),
					interpolation: { escapeValue: false },
				}
			)
		case 'JusquAu':
			return t(
				'pages.simulateurs.cotisation-maladie-frontalier-suisse.résultat.prorata.jusquà',
				'jusqu’au {{date}}',
				{
					date: formatDeDate(période.fin),
					interpolation: { escapeValue: false },
				}
			)
		case 'Depuis':
			return t(
				'pages.simulateurs.cotisation-maladie-frontalier-suisse.résultat.prorata.depuis',
				'à partir du {{date}}',
				{
					date: formatDeDate(période.début),
					interpolation: { escapeValue: false },
				}
			)
		case 'Aucune':
			return t(
				'pages.simulateurs.cotisation-maladie-frontalier-suisse.résultat.prorata.aucun-jour',
				'aucun jour d’affiliation en {{année}}',
				{ année }
			)
		case 'AnnéeComplète':
			return null
	}
}
