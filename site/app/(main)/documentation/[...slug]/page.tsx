import { DocumentationDuModèle } from '@/components/documentation'

import { règleMetadataSous } from '../metadata'

export const generateMetadata = règleMetadataSous()

export default function Page() {
	return <DocumentationDuModèle nomModèle="modele-social" />
}
