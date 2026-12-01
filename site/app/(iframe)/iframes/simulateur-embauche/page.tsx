import type { Metadata } from 'next'

import { ChromeIframe } from '@/components/layout/ChromeIframe'
import i18next, { langue } from '@/locales/i18n-server'
import { Salarié } from '@/simulateurs/salarié'
import { salariéMetadata } from '@/simulateurs/salarié/metadata'
import { absoluteSitePaths } from '@/sitePaths'

const simulatorMetadata = salariéMetadata({
	t: i18next.t,
	sitePaths: absoluteSitePaths[langue],
	language: langue,
})

export const metadata: Metadata = {
	title: simulatorMetadata.meta.title,
	description: simulatorMetadata.meta.description,
	alternates: { canonical: simulatorMetadata.path },
}

export default function Page() {
	return (
		<ChromeIframe avecAvis>
			<Salarié />
		</ChromeIframe>
	)
}
