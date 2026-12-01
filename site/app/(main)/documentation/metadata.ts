import type { Metadata } from 'next'

import i18next from '@/locales/i18n-server'

import { buildAlternates } from '../../alternates'

const title = i18next.t('pages.documentation.meta.title', 'Documentation')

const alternatesDuChemin = (cheminRelatif: string) =>
	buildAlternates(
		(sitePaths) => `${sitePaths.documentation.index}${cheminRelatif}`
	)

export const documentationMetadata = (cheminRelatif = ''): Metadata => ({
	title,
	description: i18next.t(
		'pages.documentation.meta.descriptionBis',
		'Explorez toutes les règles de la documentation'
	),
	alternates: alternatesDuChemin(cheminRelatif),
})

export const règleMetadataSous =
	(cheminDuModèle = '') =>
	async ({
		params,
	}: {
		params: Promise<{ slug: string[] }>
	}): Promise<Metadata> => {
		const { slug } = await params

		return {
			title,
			description: i18next.t(
				'pages.documentation.meta.description',
				'Documentation des règles de calcul de nos simulateurs et assistants'
			),
			alternates: alternatesDuChemin(
				`${cheminDuModèle}/${encodeURI(slug.join('/'))}`
			),
		}
	}
