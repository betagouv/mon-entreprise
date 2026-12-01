import type { Metadata } from 'next'

import i18next, { langue } from '@/locales/i18n-server'
import { Salarié } from '@/simulateurs/salarié'
import { salariéMetadata } from '@/simulateurs/salarié/metadata'
import { salariéOpenGraph } from '@/simulateurs/salarié/opengraph'
import { absoluteSitePaths } from '@/sitePaths'

import { buildAlternates } from '../../../alternates'

const simulatorMetadata = salariéMetadata({
	t: i18next.t,
	sitePaths: absoluteSitePaths[langue],
	language: langue,
})

const openGraph = salariéOpenGraph(i18next.t, langue)

export const metadata: Metadata = {
	title: simulatorMetadata.meta.title,
	description: simulatorMetadata.meta.description,
	alternates: buildAlternates((sitePaths) => sitePaths.simulateurs.salarié),
	openGraph: {
		title: openGraph.title,
		description: openGraph.description,
		images: openGraph.image,
	},
}

export default function Page() {
	return <Salarié />
}
