import { Option } from 'effect'
import { useTranslation } from 'react-i18next'

import { ObjectifDeSimulation } from '@/components/Simulation/ObjectifDeSimulation'
import {
	décomposeCotisationMaladie,
	PériodeAffiliée,
	SituationFrontalierSuisseValide,
} from '@/contextes/frontalier-suisse'
import { Link } from '@/design-system'
import { useSitePaths } from '@/hooks/useSitePaths'
import { LOCALE_PAR_LANGUE, parseLangue } from '@/locales/langue'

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

	return (
		<>
			<ObjectifDeSimulation
				id="frontalier-suisse-cotisation-annuelle"
				titre={
					<Link to={documentationUrl}>
						{t(
							'pages.simulateurs.cotisation-maladie-frontalier-suisse.résultat.annuel',
							'Cotisation maladie annuelle'
						)}
					</Link>
				}
				sousTitre={t(
					'pages.simulateurs.cotisation-maladie-frontalier-suisse.résultat.estimation',
					'Estimation d’après vos revenus {{annéeRevenus}},\napplicable à votre cotisation {{annéeCotisation}}.',
					{ annéeRevenus, annéeCotisation }
				)}
				valeur={Option.some(cotisation.annuel)}
			/>
			<ObjectifDeSimulation
				id="frontalier-suisse-cotisation-mensuelle"
				titre={
					<Link to={documentationUrl}>
						{t(
							'pages.simulateurs.cotisation-maladie-frontalier-suisse.résultat.mensuel',
							'Cotisation maladie mensuelle'
						)}
					</Link>
				}
				valeur={Option.some(cotisation.mensuel)}
			/>
			{Option.isSome(cotisation.prorataAnnéePartielle) && (
				<ObjectifDeSimulation
					id="frontalier-suisse-cotisation-prorata"
					titre={
						<Link to={documentationUrl}>
							{t(
								'pages.simulateurs.cotisation-maladie-frontalier-suisse.résultat.prorata.titre',
								'Cotisation {{année}} au prorata',
								{ année: annéeCotisation }
							)}
						</Link>
					}
					valeur={Option.some(cotisation.prorataAnnéePartielle.value)}
					sousTitre={
						<DescriptionPériode
							période={cotisation.périodeAffiliée}
							année={annéeCotisation}
						/>
					}
					small
				/>
			)}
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
	const { t, i18n } = useTranslation()

	const formatDate = (date: Date) =>
		date.toLocaleDateString(LOCALE_PAR_LANGUE[parseLangue(i18n.language)])

	switch (période._tag) {
		case 'Entre':
			return t(
				'pages.simulateurs.cotisation-maladie-frontalier-suisse.résultat.prorata.période',
				'du {{début}} au {{fin}}',
				{
					début: formatDate(période.début),
					fin: formatDate(période.fin),
					interpolation: { escapeValue: false },
				}
			)
		case 'JusquAu':
			return t(
				'pages.simulateurs.cotisation-maladie-frontalier-suisse.résultat.prorata.jusquà',
				'jusqu’au {{date}}',
				{
					date: formatDate(période.fin),
					interpolation: { escapeValue: false },
				}
			)
		case 'Depuis':
			return t(
				'pages.simulateurs.cotisation-maladie-frontalier-suisse.résultat.prorata.depuis',
				'à partir du {{date}}',
				{
					date: formatDate(période.début),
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
