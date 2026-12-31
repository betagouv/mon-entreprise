import { Rules } from '@/domaine/publicodes/Rules'
import { NomModèle } from '@/domaine/PublicodesSimulationConfig'

export const chargeModèle = (
	nomModèle: NomModèle
): Promise<{ default: Rules }> => {
	switch (nomModèle) {
		case 'modele-as':
			return chargeModèleAssimiléSalarié()
		case 'modele-ti':
			return chargeModèleTravailleurIndépendant()
		default:
			return chargeModèleSocial()
	}
}

// NB: import ne fonctionne pas avec des variables
const chargeModèleSocial = () => import('modele-social')
const chargeModèleAssimiléSalarié = () => import('modele-as')
const chargeModèleTravailleurIndépendant = () => import('modele-ti')

/**
 * Télécharge les modèles une fois la page affichée, pour que les simulateurs
 * s’ouvrent sans attente et restent disponibles hors connexion.
 */
export const préchargeLesModèles = () => {
	const auReposDuNavigateur =
		window.requestIdleCallback ??
		((tâche: () => void) => window.setTimeout(tâche, 1000))

	auReposDuNavigateur(() => {
		Promise.all([
			chargeModèleSocial(),
			chargeModèleAssimiléSalarié(),
			chargeModèleTravailleurIndépendant(),
		]).catch(() => {
			// Le modèle sera redemandé par la page qui en a besoin.
		})
	})
}
