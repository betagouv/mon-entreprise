import { DocumentationDuModèle } from '@/components/documentation'

import { règleMetadataSous } from '../../metadata'

export const generateMetadata = règleMetadataSous('/modele-ti')

export default function Page() {
	return <DocumentationDuModèle nomModèle="modele-ti" />
}
