import { DocumentationDuModèle } from '@/components/documentation'

import { règleMetadataSous } from '../../metadata'

export const generateMetadata = règleMetadataSous('/modele-as')

export default function Page() {
	return <DocumentationDuModèle nomModèle="modele-as" />
}
