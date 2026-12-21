import { useTranslation } from 'react-i18next'

import { AnnéeDeCotisation, HorsDeLAnnée } from '@/contextes/frontalier-suisse'
import {
	Body,
	CircledInfoIcon,
	Message,
	Strong,
	useFormatDeDate,
} from '@/design-system'

export const AucuneCotisation = ({
	période,
	année,
}: {
	période: HorsDeLAnnée
	année: AnnéeDeCotisation
}) => {
	const { t } = useTranslation()

	return (
		<Message type="primary" icon={<CircledInfoIcon />}>
			<Body>
				<Strong>
					{t(
						'pages.simulateurs.cotisation-maladie-frontalier-suisse.aucune-cotisation.titre',
						'Aucune cotisation maladie pour {{année}}.',
						{ année }
					)}
				</Strong>
			</Body>
			<Body>
				<RaisonHorsDeLAnnée période={période} />{' '}
				{t(
					'pages.simulateurs.cotisation-maladie-frontalier-suisse.aucune-cotisation.autre-année',
					'Pour estimer une autre année, changez l’année de cotisation.'
				)}
			</Body>
		</Message>
	)
}

const RaisonHorsDeLAnnée = ({ période }: { période: HorsDeLAnnée }) => {
	const { t } = useTranslation()
	const formatDeDate = useFormatDeDate()

	switch (période._tag) {
		case 'TerminéeAvant':
			return t(
				'pages.simulateurs.cotisation-maladie-frontalier-suisse.aucune-cotisation.terminée',
				'Votre affiliation s’est terminée le {{date}}.',
				{
					date: formatDeDate(période.fin),
					interpolation: { escapeValue: false },
				}
			)
		case 'CommenceAprès':
			return t(
				'pages.simulateurs.cotisation-maladie-frontalier-suisse.aucune-cotisation.à-venir',
				'Votre affiliation commence le {{date}}.',
				{
					date: formatDeDate(période.début),
					interpolation: { escapeValue: false },
				}
			)
	}
}
