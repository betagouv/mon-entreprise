import { useTranslation } from 'react-i18next'

import {
	lienVersLAutreLangue,
	lienVersLAutreLangueEnIframe,
} from '@/components/layout/Footer/lienVersLAutreLangue'
import { useIsEmbedded } from '@/hooks/useIsEmbedded'
import { useNavigation } from '@/lib/navigation'
import { parseLangue } from '@/locales/langue'
import { environnement } from '@/services/environnement'

export function useLienVersLAutreLangue() {
	const { i18n } = useTranslation()
	const { currentPath, searchParams, matchPath, generatePath } = useNavigation()
	const estEnIframe = useIsEmbedded()

	const langue = parseLangue(i18n.language)
	const autreLangue = langue === 'en' ? 'fr' : 'en'
	const chemin = decodeURIComponent(
		currentPath.replace(/^\/(mon-entreprise|infrance)/, '')
	)
	const urlDeLAutreLangue = environnement.urls[autreLangue]

	const lien = estEnIframe
		? lienVersLAutreLangueEnIframe({
				urlDeLAutreLangue,
				autreLangue,
				chemin,
				paramètres: searchParams,
			})
		: lienVersLAutreLangue({
				urlDeLAutreLangue,
				langue,
				chemin,
				matchPath,
				generatePath,
			})

	return { langue, lien }
}
