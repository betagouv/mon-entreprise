import { Trans, useTranslation } from 'react-i18next'

import { ACCUEIL, TrackPage } from '@/components/PianoAnalytics'
import { Body, Link, Message } from '@/design-system'
import { usePageMetadata } from '@/hooks/usePageMetadata'
import { SimulateurPageLayout } from '@/simulateurs'

import { rechercheCodeApeMetadata } from './metadata'

export default function SearchCodeApePage() {
	const metadata = usePageMetadata(rechercheCodeApeMetadata)
	const { t } = useTranslation()

	return (
		<>
			<TrackPage name={ACCUEIL} />

			<SimulateurPageLayout metadata={metadata} showDate={false}>
				<Message type="info" icon>
					<Trans i18nKey="pages.assistants.recherche-code-ape.indisponible">
						<Body>Cet assistant n'est plus disponible.</Body>
						<Body>
							Retrouvez plus d'informations sur le code APE sur{' '}
							<Link
								aria-label={t(
									'aria-label.entreprendre-service-public',
									'entreprendre.service-public.fr, nouvelle fenêtre'
								)}
								href="https://entreprendre.service-public.fr/vosdroits/F33050"
							>
								entreprendre.service-public.fr
							</Link>{' '}
							et{' '}
							<Link
								aria-label={t(
									'aria-label.economie-gouv',
									'economie.gouv.fr, nouvelle fenêtre'
								)}
								href="https://www.economie.gouv.fr/entreprises/activite-entreprise-code-ape-code-naf"
							>
								economie.gouv.fr
							</Link>
							.
						</Body>
					</Trans>
				</Message>
			</SimulateurPageLayout>
		</>
	)
}
