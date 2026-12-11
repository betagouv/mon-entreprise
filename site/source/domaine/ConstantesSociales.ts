import { ValeurAnnuelle } from './ValeurAnnuelle'

/**
 * @mise-à-jour-annuelle
 * Plafond Annuel de la Sécurité Sociale (PASS)
 * Source : https://www.urssaf.fr/accueil/outils-documentation/taux-baremes/plafonds-securite-sociale.html
 */
export const PLAFOND_ANNUEL_SECURITE_SOCIALE: ValeurAnnuelle<number> = {
	2018: 39_732,
	2023: 43_992,
	2024: 46_368,
	2025: 47_100,
	2026: 48_060,
	2027: 48_900,
} as const
