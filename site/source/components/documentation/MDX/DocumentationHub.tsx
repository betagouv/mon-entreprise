import { useTranslation } from 'react-i18next'

import { useNavigation } from '@/lib/navigation'
import { parseLangue } from '@/locales/langue'

import { createDocumentationFromGlob } from './createDocumentation'
import { DocumentationIndex } from './DocumentationIndex'
import { DocumentationRouter } from './DocumentationRouter'

type Props = {
	mdxModules: Record<string, unknown>
	baseUrl: string
	trackingPageName: string
}

export const DocumentationHub = ({
	mdxModules,
	baseUrl,
	trackingPageName,
}: Props) => {
	const { i18n } = useTranslation()
	const { currentPath } = useNavigation()
	const docUrl = baseUrl + '/documentation'

	const { documentations, accueil } = createDocumentationFromGlob(
		mdxModules,
		parseLangue(i18n.language)
	)

	if (!currentPath.endsWith('/documentation')) {
		return (
			<DocumentationRouter
				documentations={documentations}
				baseUrl={baseUrl}
				docUrl={docUrl}
			/>
		)
	}

	return (
		<DocumentationIndex
			documentations={documentations}
			baseUrl={baseUrl}
			docUrl={docUrl}
			title={accueil.métadonnées.title}
			trackingPageName={trackingPageName}
			metaTitle={accueil.métadonnées.metaTitle}
			metaDescription={accueil.métadonnées.description}
			indexComponent={accueil.component}
		/>
	)
}
