import type { Metadata } from 'next'

import { buildAlternates } from '../alternates'
import { Accueil } from './Accueil'

export const metadata: Metadata = {
	alternates: buildAlternates((sitePaths) => sitePaths.index),
}

export default function Page() {
	return <Accueil />
}
