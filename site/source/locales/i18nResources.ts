import type { AvailableLang } from './langue'
import { unitsResources } from './units'

export type TranslationCatalog = Record<string, string>

export const baseI18nConfig = (
	language: AvailableLang,
	englishCatalog?: TranslationCatalog
) => {
	const units = unitsResources()

	return {
		lng: language,
		fallbackLng: 'fr' as const,
		returnNull: false as const,
		resources: {
			fr: units.fr,
			en: englishCatalog
				? { ...units.en, translation: englishCatalog }
				: units.en,
		},
	}
}
