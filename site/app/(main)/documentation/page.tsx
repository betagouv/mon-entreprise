import { AccueilDeLaDocumentation } from '@/components/documentation'

import { documentationMetadata } from './metadata'

export const metadata = documentationMetadata()

export default function Page() {
	return <AccueilDeLaDocumentation />
}
