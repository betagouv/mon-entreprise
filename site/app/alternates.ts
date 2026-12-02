import type { Metadata } from 'next'

import { language } from '@/locales/i18n-server'
import { environnement } from '@/services/environnement'
import { absoluteSitePaths, type AbsoluteSitePaths } from '@/sitePaths'

export const buildAlternates = (
	selectPath: (sitePaths: AbsoluteSitePaths) => string
): Metadata['alternates'] => {
	const paths = {
		fr: selectPath(absoluteSitePaths.fr),
		en: selectPath(absoluteSitePaths.en),
	}

	return {
		canonical: paths[language],
		languages: {
			fr: `${environnement.urls.fr}${paths.fr}`,
			en: `${environnement.urls.en}${paths.en}`,
		},
	}
}
