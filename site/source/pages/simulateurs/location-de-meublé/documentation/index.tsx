import { MDXDoc } from '@/components/documentation'
import { useSitePaths } from '@/hooks/useSitePaths'

const mdxModules = import.meta.glob('./*.mdx', { eager: true })

export const DocumentationHub = () => {
	const { absoluteSitePaths } = useSitePaths()

	return (
		<MDXDoc.DocumentationHub
			mdxModules={mdxModules}
			baseUrl={absoluteSitePaths.simulateurs['location-de-logement-meublé']}
			trackingPageName="Documentation location meublée"
		/>
	)
}
